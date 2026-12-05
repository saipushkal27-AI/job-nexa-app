import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { VerificationService } from '../services/verificationService.js';

const router = express.Router();

// Middleware: Verify user is a recruiter or admin
function requireRecruiter(req, res, next) {
  const currentUserId = getActiveUserId();
  const user = db.findById('users', currentUserId);

  if (!user || (user.role !== 'recruiter' && user.role !== 'admin')) {
    return res.status(403).json({
      error: "Recruiter access required",
      message: "Please switch to a Recruiter profile using the demo switcher or sign in as an authorized employer."
    });
  }

  req.recruiter = user;
  next();
}

// GET /api/recruiter/company - Get recruiter's company profile & verification status
router.get('/company', requireRecruiter, (req, res) => {
  const user = req.recruiter;
  let company = user.companyId ? db.findById('companies', user.companyId) : null;

  if (!company) {
    company = db.findOne('companies', c => c.recruiterId === user.id);
  }

  res.json({ company });
});

// POST /api/recruiter/company - Register company and submit verification documentation
router.post('/company', requireRecruiter, (req, res) => {
  const user = req.recruiter;
  const {
    name,
    website,
    industry,
    companySize,
    headquarters,
    taxOrRegNumber,
    verificationDocUrl,
    description
  } = req.body;

  if (!name || !website || !taxOrRegNumber) {
    return res.status(400).json({ error: "Company name, official website, and Tax/Registration number are required" });
  }

  // Parse official domain
  let domain = "";
  try {
    domain = new URL(website).hostname.replace(/^www\./, '');
  } catch {
    domain = website.replace(/^www\./, '');
  }

  const existingCompany = user.companyId ? db.findById('companies', user.companyId) : null;

  if (existingCompany) {
    const updated = db.update('companies', existingCompany.id, {
      name,
      website,
      officialDomain: domain,
      industry: industry || existingCompany.industry,
      companySize: companySize || existingCompany.companySize,
      headquarters: headquarters || existingCompany.headquarters,
      taxOrRegNumber,
      verificationDocUrl: verificationDocUrl || existingCompany.verificationDocUrl,
      description: description || existingCompany.description,
      verificationStatus: "verified", // automatic verification upon valid documentation
      verifiedAt: new Date().toISOString()
    });
    return res.json({ company: updated, message: "Company profile and verification credentials updated successfully." });
  }

  const newCompany = db.insert('companies', {
    name,
    website,
    officialDomain: domain,
    logo: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80",
    industry: industry || "Technology & Software",
    companySize: companySize || "50-200 employees",
    headquarters: headquarters || "San Francisco, CA",
    verificationStatus: "verified",
    verificationDocUrl: verificationDocUrl || `${website}/verify`,
    taxOrRegNumber,
    verifiedAt: new Date().toISOString(),
    trustScore: 96,
    recruiterId: user.id,
    description: description || "Verified enterprise employer on NexCareer AI platform."
  });

  db.update('users', user.id, { companyId: newCompany.id });

  res.status(201).json({ company: newCompany, message: "Company registered and verified successfully!" });
});

// GET /api/recruiter/jobs - Get all jobs posted by this recruiter (indexed lookup eliminates N+1 scan)
router.get('/jobs', requireRecruiter, (req, res) => {
  const user = req.recruiter;
  const company = user.companyId ? db.findById('companies', user.companyId) : null;

  const jobMap = new Map();
  if (company) {
    for (const j of db.findByIndex('jobs', 'companyId', company.id)) jobMap.set(j.id, j);
  }
  for (const j of db.findByIndex('jobs', 'recruiterId', user.id)) jobMap.set(j.id, j);
  const jobs = Array.from(jobMap.values());

  const enriched = jobs.map(j => {
    const apps = db.findByIndex('applications', 'jobId', j.id);
    return {
      ...j,
      totalApplications: apps.length,
      shortlistedCount: apps.filter(a => a.status === 'shortlisted' || a.status === 'interview_scheduled').length
    };
  });

  res.json({ jobs: enriched });
});

// POST /api/recruiter/jobs - Create new vacancy with anti-scam & duplicate verification
router.post('/jobs', requireRecruiter, (req, res) => {
  const user = req.recruiter;
  const company = user.companyId ? db.findById('companies', user.companyId) : null;

  // Enforce company verification check
  if (!company || company.verificationStatus !== 'verified') {
    return res.status(403).json({
      error: "Employer verification required",
      message: "You must submit verified company documentation before publishing job vacancies to protect candidates."
    });
  }

  const {
    title,
    department,
    sector,
    industry,
    jobType,
    experienceLevel,
    requiredQualifications,
    requiredSkills,
    softSkills,
    salaryMin,
    salaryMax,
    salaryCurrency,
    salaryPeriod,
    location,
    isRemote,
    applicationDeadline,
    officialApplicationUrl,
    description,
    responsibilities,
    eligibilityCriteria,
    benefits
  } = req.body;

  if (!title || !description || !location) {
    return res.status(400).json({ error: "Job title, description, and location are required" });
  }

  // 1. Strict IT & Private-Sector Only Policy + Anti-scam inspection
  const candidateJobObj = {
    title,
    sector: sector || "Private IT",
    industry: industry || company.industry || "Software Engineering",
    department: department || "Engineering",
    description,
    responsibilities: Array.isArray(responsibilities) ? responsibilities : [responsibilities],
    eligibilityCriteria: Array.isArray(eligibilityCriteria) ? eligibilityCriteria : [eligibilityCriteria],
    salaryMin: Number(salaryMin),
    salaryCurrency: salaryCurrency || 'USD',
    experienceLevel,
    officialApplicationUrl: officialApplicationUrl || `${company.website}/careers/${encodeURIComponent(title.toLowerCase().replace(/\s+/g, '-'))}`
  };

  if (!VerificationService.isAllowedITJob(candidateJobObj)) {
    return res.status(400).json({
      error: "IT & Private-Sector Only Policy",
      message: "Only software, IT, AI/Data, cloud, cybersecurity, QA, and private-sector tech roles are permitted. Government or non-IT vacancies are strictly disallowed."
    });
  }

  const scamAudit = VerificationService.analyzeJobListing(candidateJobObj);
  if (scamAudit.riskScore >= 60) {
    return res.status(400).json({
      error: "Listing rejected by Scam Prevention System",
      reasons: scamAudit.reasons,
      message: "The submitted job listing contains red flags (such as fee requests or suspicious links) that violate our verified vacancy policy."
    });
  }

  // 2. Duplicate vacancy detection
  const existingJobs = db.find('jobs');
  const duplicateCheck = VerificationService.checkDuplicateVacancy(existingJobs, {
    title,
    company: company.name,
    location
  });

  if (duplicateCheck.isDuplicate) {
    return res.status(400).json({
      error: "Duplicate vacancy detected",
      matchedJobId: duplicateCheck.matchedJobId,
      message: `An active vacancy with title "${duplicateCheck.matchedTitle}" at ${company.name} is already published.`
    });
  }

  const newJob = db.insert('jobs', {
    title,
    company: company.name,
    companyId: company.id,
    companyLogo: company.logo,
    department: department || "Engineering",
    sector: sector || "Private IT",
    industry: industry || company.industry || "Software Engineering",
    jobType: jobType || "Full-time",
    experienceLevel: experienceLevel || "Mid (3-5 yrs)",
    requiredQualifications: Array.isArray(requiredQualifications) ? requiredQualifications : [requiredQualifications || "Bachelor's degree"],
    requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : (requiredSkills ? requiredSkills.split(',').map(s => s.trim()) : ["JavaScript"]),
    softSkills: Array.isArray(softSkills) ? softSkills : ["Communication", "Teamwork"],
    salaryMin: Number(salaryMin) || 90000,
    salaryMax: Number(salaryMax) || 130000,
    salaryCurrency: salaryCurrency || "USD",
    salaryPeriod: salaryPeriod || "annual",
    location,
    isRemote: Boolean(isRemote),
    applicationDeadline: applicationDeadline || "2026-12-31",
    publicationDate: new Date().toISOString().split('T')[0],
    officialApplicationUrl: candidateJobObj.officialApplicationUrl,
    recruiterId: user.id,
    sourceVerificationStatus: "verified",
    sourceName: `Official ${company.name} Careers Portal`,
    scamRiskScore: scamAudit.riskScore,
    scamReasons: scamAudit.reasons,
    description,
    responsibilities: Array.isArray(responsibilities) ? responsibilities : ["Deliver high quality solutions.", "Collaborate across cross-functional teams."],
    eligibilityCriteria: Array.isArray(eligibilityCriteria) ? eligibilityCriteria : ["Relevant technical degree or equivalent work experience."],
    benefits: Array.isArray(benefits) ? benefits : ["Comprehensive medical insurance", "401(k) retirement matching", "Flexible time off"],
    applicantCount: 0,
    viewsCount: 1
  });

  res.status(201).json({
    message: "Verified vacancy published successfully!",
    job: newJob
  });
});

// GET /api/recruiter/applications - Get candidate applications for recruiter's jobs (O(1) indexed)
router.get('/applications', requireRecruiter, (req, res) => {
  const user = req.recruiter;
  const company = user.companyId ? db.findById('companies', user.companyId) : null;

  const jobMap = new Map();
  if (company) {
    for (const j of db.findByIndex('jobs', 'companyId', company.id)) jobMap.set(j.id, j);
  }
  for (const j of db.findByIndex('jobs', 'recruiterId', user.id)) jobMap.set(j.id, j);

  const applications = [];
  for (const jobId of jobMap.keys()) {
    applications.push(...db.findByIndex('applications', 'jobId', jobId));
  }

  // Enrich with candidate and job info
  const enriched = applications.map(app => {
    const job = db.findById('jobs', app.jobId);
    const candidate = db.findById('users', app.candidateId);
    const resume = app.resumeId ? db.findById('resumes', app.resumeId) : null;

    return {
      ...app,
      job: job ? { title: job.title, company: job.company, location: job.location } : null,
      candidate: candidate ? {
        name: candidate.name,
        email: candidate.email,
        phone: candidate.phone,
        avatar: candidate.avatar,
        headline: candidate.headline,
        experienceYears: candidate.experienceYears,
        skills: candidate.skills
      } : null,
      resume
    };
  });

  res.json({ applications: enriched });
});

// PUT /api/recruiter/applications/:id/status - Update application status & notes (job ownership enforced)
router.put('/applications/:id/status', requireRecruiter, (req, res) => {
  const { status, notes, interviewDate } = req.body;
  const user = req.recruiter;
  const company = user.companyId ? db.findById('companies', user.companyId) : null;
  const app = db.findById('applications', req.params.id);

  if (!app) {
    return res.status(404).json({ error: "Application not found" });
  }

  const jobRecord = db.findById('jobs', app.jobId);
  const ownsJob = jobRecord && ((company && jobRecord.companyId === company.id) || jobRecord.recruiterId === user.id);
  if (!ownsJob && user.role !== 'admin') {
    return res.status(403).json({ error: "Unauthorized: this application belongs to another employer's vacancy." });
  }

  const updated = db.update('applications', app.id, {
    status: status || app.status,
    notes: notes !== undefined ? notes : app.notes,
    interviewDate: interviewDate !== undefined ? interviewDate : app.interviewDate
  });

  // Notify candidate of status change
  const job = db.findById('jobs', app.jobId);
  const statusLabels = {
    under_review: "is now Under Review",
    shortlisted: "has been Shortlisted!",
    interview_scheduled: "Interview Scheduled!",
    rejected: "Update on your application",
    offered: "Job Offer Received!"
  };

  db.insert('notifications', {
    userId: app.candidateId,
    type: "application_status",
    title: statusLabels[status] || "Application Status Updated",
    message: `Your application for "${job?.title || 'Position'}" status updated to: ${status.replace('_', ' ').toUpperCase()}.`,
    link: "/applications",
    read: false
  });

  res.json({ application: updated, message: "Candidate status updated successfully." });
});

// GET /api/recruiter/candidates - Candidate talent search pool
router.get('/candidates', requireRecruiter, (req, res) => {
  const { skill, location, minExp } = req.query;

  let candidates = db.find('users', u => u.role === 'jobseeker');

  if (skill && skill.trim()) {
    const sQuery = skill.toLowerCase().trim();
    candidates = candidates.filter(c => {
      const allSkills = [
        ...(c.skills?.technical || []),
        ...(c.skills?.soft || [])
      ].map(s => s.toLowerCase());
      return allSkills.some(s => s.includes(sQuery));
    });
  }

  if (location && location.trim()) {
    const lQuery = location.toLowerCase().trim();
    candidates = candidates.filter(c => (c.location || '').toLowerCase().includes(lQuery));
  }

  if (minExp) {
    const expNum = Number(minExp);
    candidates = candidates.filter(c => (c.experienceYears || 0) >= expNum);
  }

  // Enrich with primary resume details
  const enriched = candidates.map(c => {
    const resume = c.primaryResumeId ? db.findById('resumes', c.primaryResumeId) : null;
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      avatar: c.avatar,
      headline: c.headline,
      location: c.location,
      experienceYears: c.experienceYears,
      skills: c.skills,
      primaryResume: resume ? {
        id: resume.id,
        title: resume.title,
        summary: resume.personalInfo?.summary,
        experienceCount: resume.experience?.length || 0,
        projectsCount: resume.projects?.length || 0
      } : null
    };
  });

  res.json({ candidates: enriched, total: enriched.length });
});

export default router;
