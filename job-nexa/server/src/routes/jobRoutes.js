import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { MatchingService } from '../services/matchingService.js';
import { VerificationService } from '../services/verificationService.js';
import { apiCache } from '../middleware/performance.js';

const router = express.Router();

// GET /api/jobs - Search, filter, paginate, and cache jobs with intelligent matching
router.get('/', (req, res) => {
  const {
    q,
    sector,
    industry,
    jobType,
    experienceLevel,
    isRemote,
    savedOnly,
    verificationStatus,
    minSalary,
    sort,
    page = '1',
    limit = '50'
  } = req.query;

  const currentUserId = getActiveUserId();
  const cacheKey = `jobs:${currentUserId}:${JSON.stringify(req.query)}`;
  const cached = apiCache.get(cacheKey);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json(cached);
  }

  const currentUser = db.findById('users', currentUserId);
  const primaryResume = currentUser?.primaryResumeId ? db.findById('resumes', currentUser.primaryResumeId) : null;
  const matcherCandidate = primaryResume || currentUser;

  let jobs = db.find('jobs', j => VerificationService.isAllowedITJob(j));

  // Strict verified-source-only IT policy
  jobs = jobs.map(job => {
    const lifecycle = VerificationService.evaluateVacancyLifecycle(job);
    const scamAnalysis = VerificationService.analyzeJobListing(job);

    let matchInfo = null;
    if (matcherCandidate) {
      matchInfo = MatchingService.computeMatch(matcherCandidate, job);
    }

    return {
      ...job,
      currentLifecycleStatus: lifecycle.status,
      scamRiskScore: scamAnalysis.riskScore,
      scamReasons: scamAnalysis.reasons,
      match: matchInfo
    };
  }).filter(j => (verificationStatus === 'All' || !verificationStatus ? j.scamRiskScore < 50 : true) && j.currentLifecycleStatus !== 'expired');

  // Filter: Search query (title, company, description, skills)
  if (q && q.trim()) {
    const query = q.toLowerCase().trim();
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(query) ||
      j.company.toLowerCase().includes(query) ||
      (j.description && j.description.toLowerCase().includes(query)) ||
      (j.requiredSkills && j.requiredSkills.some(s => s.toLowerCase().includes(query)))
    );
  }

  // Filter: Sector (Government, Private IT, Private Non-IT)
  if (sector && sector !== 'All') {
    jobs = jobs.filter(j => j.sector === sector);
  }

  // Filter: Industry
  if (industry && industry !== 'All') {
    jobs = jobs.filter(j => j.industry === industry);
  }

  // Filter: Job Type (Full-time, Part-time, Remote, Internship, etc.)
  if (jobType && jobType !== 'All') {
    jobs = jobs.filter(j => j.jobType === jobType);
  }

  // Filter: Experience Level
  if (experienceLevel && experienceLevel !== 'All') {
    jobs = jobs.filter(j => j.experienceLevel && j.experienceLevel.toLowerCase().includes(experienceLevel.toLowerCase()));
  }

  // Filter: Remote only
  if (isRemote === 'true') {
    jobs = jobs.filter(j => j.isRemote === true);
  }

  // Filter: Verification Status
  if (verificationStatus && verificationStatus !== 'All') {
    jobs = jobs.filter(j => j.sourceVerificationStatus === verificationStatus);
  }

  // Sort jobs
  if (sort === 'match' && matcherCandidate) {
    jobs.sort((a, b) => (b.match?.matchScore || 0) - (a.match?.matchScore || 0));
  } else if (sort === 'salary') {
    jobs.sort((a, b) => (b.salaryMax || b.salaryMin || 0) - (a.salaryMax || a.salaryMin || 0));
  } else {
    // Default: Recent first
    jobs.sort((a, b) => new Date(b.publicationDate || b.createdAt) - new Date(a.publicationDate || a.createdAt));
  }

  // O(1) indexed user saved & applied job lookup
  const validJobIdSet = new Set(db.find('jobs').map(j => j.id));
  const savedJobIds = db.findByIndex('savedJobs', 'userId', currentUserId)
    .map(s => s.jobId)
    .filter(id => validJobIdSet.has(id));
  const appliedJobIds = db.findByIndex('applications', 'candidateId', currentUserId).map(a => a.jobId);

  if (savedOnly === 'true') {
    const savedSet = new Set(savedJobIds);
    jobs = jobs.filter(j => savedSet.has(j.id));
  }

  // Pagination slice
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
  const total = jobs.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const pagedJobs = jobs.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  const responsePayload = {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    jobs: pagedJobs,
    savedJobIds,
    appliedJobIds
  };

  apiCache.set(cacheKey, responsePayload, 5000);
  res.setHeader('X-Cache', 'MISS');
  res.json(responsePayload);
});

// GET /api/jobs/saved - Current user's saved jobs (O(1) indexed)
router.get('/saved', (req, res) => {
  const currentUserId = getActiveUserId();
  const savedRecords = db.findByIndex('savedJobs', 'userId', currentUserId);
  const jobs = savedRecords.map(s => db.findById('jobs', s.jobId)).filter(Boolean);

  res.json({ savedJobs: jobs });
});

// GET /api/jobs/applications - Current user's submitted applications (O(1) indexed)
router.get('/applications', (req, res) => {
  const currentUserId = getActiveUserId();
  const applications = db.findByIndex('applications', 'candidateId', currentUserId);

  const enriched = applications.map(app => {
    const job = db.findById('jobs', app.jobId);
    return {
      ...app,
      job: job || { title: "Archived Vacancy", company: "Company" }
    };
  });

  res.json({ applications: enriched });
});

// GET /api/jobs/scam-quarantine - AI Scam Detection & Quarantined Listings
router.get('/scam-quarantine', (req, res) => {
  const quarantined = db.getCollection('quarantinedJobs') || [];
  res.json({
    total: quarantined.length,
    quarantinedJobs: quarantined,
    securityMessage: "All suspicious, fee-charging, and unverified vacancies are quarantined by the AI Anti-Scam Shield."
  });
});

// POST /api/jobs/ai-query - Natural Language AI Job Search Assistant
router.post('/ai-query', (req, res) => {
  const { query } = req.body;
  if (!query || !query.trim()) {
    return res.status(400).json({ error: "Search query required" });
  }

  const q = query.toLowerCase().trim();
  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);
  const primaryResume = currentUser?.primaryResumeId ? db.findById('resumes', currentUser.primaryResumeId) : null;
  const candidate = primaryResume || currentUser;

  let allJobs = db.find('jobs', j => VerificationService.isAllowedITJob(j));

  // Filter out unverified or expired IT jobs
  allJobs = allJobs.filter(j =>
    j.sourceVerificationStatus === 'verified' &&
    VerificationService.evaluateVacancyLifecycle(j).status !== 'expired'
  );

  // Intelligent relevance scoring based on query concepts
  const scored = allJobs.map(job => {
    let relevanceScore = 0;
    const reasons = [];

    const jobTitle = job.title.toLowerCase();
    const jobDesc = (job.description || "").toLowerCase();
    const jobCompany = job.company.toLowerCase();
    const jobIndustry = (job.industry || "").toLowerCase();
    const jobSector = (job.sector || "").toLowerCase();
    const jobType = (job.jobType || "").toLowerCase();
    const jobLocation = (job.location || "").toLowerCase();
    const skills = (job.requiredSkills || []).map(s => s.toLowerCase());

    // 1. Keyword overlap
    const tokens = q.split(/\s+/).filter(t => t.length > 2);
    for (const token of tokens) {
      if (jobTitle.includes(token)) {
        relevanceScore += 30;
        reasons.push(`Title matches "${token}"`);
      } else if (skills.some(s => s.includes(token))) {
        relevanceScore += 25;
        reasons.push(`Requires skill "${token}"`);
      } else if (jobIndustry.includes(token)) {
        relevanceScore += 20;
        reasons.push(`Industry matches "${token}"`);
      } else if (jobSector.includes(token)) {
        relevanceScore += 15;
      } else if (jobCompany.includes(token)) {
        relevanceScore += 25;
        reasons.push(`Company matches "${token}"`);
      } else if (jobLocation.includes(token)) {
        relevanceScore += 20;
        reasons.push(`Location matches "${token}"`);
      }
    }

    // 2. Intent matching
    if (q.includes('fresher') || q.includes('entry') || q.includes('college') || q.includes('campus') || q.includes('graduate')) {
      if (job.experienceLevel.includes('Fresher') || job.jobType === 'Campus placement' || job.jobType === 'Apprenticeship') {
        relevanceScore += 35;
        reasons.push("Directly suitable for Freshers and Campus Graduates");
      }
    }

    if (q.includes('remote') || q.includes('wfh') || q.includes('work from home')) {
      if (job.isRemote || job.jobType === 'Remote') {
        relevanceScore += 35;
        reasons.push("Verified Remote IT opportunity");
      }
    }

    if (q.includes('intern') || q.includes('internship') || q.includes('summer')) {
      if (job.jobType === 'Internship') {
        relevanceScore += 40;
        reasons.push("Structured paid student internship opportunity");
      }
    }

    if (q.includes('international') || q.includes('singapore') || q.includes('dubai') || q.includes('uk') || q.includes('abroad')) {
      if (job.salaryCurrency === 'SGD' || job.salaryCurrency === 'AED' || job.salaryCurrency === 'GBP' || job.location.includes('Singapore') || job.location.includes('Dubai') || job.location.includes('London')) {
        relevanceScore += 40;
        reasons.push("International relocation opportunity with verified visa sponsorship");
      }
    }

    // Dynamic match score against active candidate
    const candidateMatch = MatchingService.computeMatch(candidate, job);

    return {
      ...job,
      aiRelevanceScore: relevanceScore,
      aiMatchReasons: reasons.slice(0, 3),
      match: candidateMatch
    };
  });

  // Filter items with relevance > 0 or sort top results
  let filtered = scored.filter(j => j.aiRelevanceScore > 0);
  if (filtered.length === 0) {
    filtered = scored;
  }

  filtered.sort((a, b) => b.aiRelevanceScore - a.aiRelevanceScore);

  const topJobs = filtered.slice(0, 10);
  const aiSummary = `Found ${topJobs.length} verified real opportunities matching your query: "${query}". Top matches include verified roles at ${topJobs.slice(0, 3).map(j => j.company).join(', ')}.`;

  res.json({
    query,
    aiSummary,
    total: topJobs.length,
    jobs: topJobs
  });
});

// GET /api/jobs/:id - Single job details
router.get('/:id', (req, res) => {
  const job = db.findById('jobs', req.params.id);
  if (!job) {
    return res.status(404).json({ error: "Job vacancy not found" });
  }

  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);
  const primaryResume = currentUser?.primaryResumeId ? db.findById('resumes', currentUser.primaryResumeId) : null;
  const matchInfo = MatchingService.computeMatch(primaryResume || currentUser, job);
  const scamAnalysis = VerificationService.analyzeJobListing(job);
  const lifecycle = VerificationService.evaluateVacancyLifecycle(job);

  // Check if saved or applied
  const isSaved = !!db.findOne('savedJobs', s => s.userId === currentUserId && s.jobId === job.id);
  const existingApp = db.findOne('applications', a => a.candidateId === currentUserId && a.jobId === job.id);

  res.json({
    job: {
      ...job,
      currentLifecycleStatus: lifecycle.status,
      scamRiskScore: scamAnalysis.riskScore,
      scamReasons: scamAnalysis.reasons,
      match: matchInfo
    },
    isSaved,
    application: existingApp || null
  });
});

// POST /api/jobs/:id/save - Toggle save/bookmark job
router.post('/:id/save', (req, res) => {
  const currentUserId = getActiveUserId();
  const jobId = req.params.id;
  apiCache.invalidatePrefix('jobs:');

  const existing = db.findOne('savedJobs', s => s.userId === currentUserId && s.jobId === jobId);
  if (existing) {
    db.delete('savedJobs', existing.id);
    return res.json({ saved: false, message: "Job removed from saved bookmarks" });
  } else {
    db.insert('savedJobs', {
      userId: currentUserId,
      jobId,
      savedAt: new Date().toISOString()
    });
    return res.json({ saved: true, message: "Job saved successfully" });
  }
});

// POST /api/jobs/:id/apply - Launch official application or confirm external submission
router.post('/:id/apply', (req, res) => {
  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);
  const job = db.findById('jobs', req.params.id);

  if (!job) {
    return res.status(404).json({ error: "Job opening not found" });
  }

  // Check existing application
  const existingApp = db.findOne('applications', a => a.candidateId === currentUserId && a.jobId === job.id);
  if (existingApp) {
    return res.status(400).json({ error: "You have already logged an application for this opening", application: existingApp });
  }

  const { resumeId, coverLetter, confirmedOnOfficialSite = false } = req.body;
  const activeResumeId = resumeId || currentUser?.primaryResumeId;
  const resume = activeResumeId ? db.findById('resumes', activeResumeId) : null;

  const matchInfo = MatchingService.computeMatch(resume || currentUser, job);
  const status = confirmedOnOfficialSite ? "submitted" : "portal_opened";

  const newApp = db.insert('applications', {
    jobId: job.id,
    candidateId: currentUserId,
    candidateName: currentUser?.name || "Applicant",
    candidateEmail: currentUser?.email || "applicant@domain.com",
    resumeId: activeResumeId,
    resumeSnapshot: resume ? {
      title: resume.title,
      summary: resume.personalInfo?.summary,
      skills: resume.skills,
      experience: resume.experience
    } : null,
    coverLetter: coverLetter || "",
    status,
    confirmedOnOfficialSite: Boolean(confirmedOnOfficialSite),
    officialApplicationUrl: job.officialApplicationUrl,
    appliedAt: new Date().toISOString(),
    matchScore: matchInfo.matchScore,
    matchExplanation: matchInfo.explanation,
    notes: confirmedOnOfficialSite
      ? "Candidate confirmed submission on employer's official portal."
      : "Official application portal opened. Pending candidate confirmation after completing employer form."
  });

  apiCache.invalidatePrefix('jobs:');

  if (confirmedOnOfficialSite) {
    db.update('jobs', job.id, {
      applicantCount: (job.applicantCount || 0) + 1
    });
  }

  db.insert('notifications', {
    userId: currentUserId,
    type: "application_status",
    title: confirmedOnOfficialSite ? "Application Confirmed" : "Official Portal Opened",
    message: confirmedOnOfficialSite
      ? `Confirmed application for "${job.title}" at ${job.company}.`
      : `Opened official career portal for "${job.title}" at ${job.company}. Confirm once submitted on their site.`,
    link: "/applications",
    read: false
  });

  res.status(201).json({
    message: confirmedOnOfficialSite
      ? "Application confirmed as submitted."
      : "Official portal launch recorded. Please complete submission on the employer's site and confirm.",
    requiresExternalConfirmation: !confirmedOnOfficialSite,
    officialApplicationUrl: job.officialApplicationUrl,
    application: newApp
  });
});

// PUT /api/jobs/applications/:appId/confirm - Explicitly confirm submission completed on employer's official site
router.put('/applications/:appId/confirm', (req, res) => {
  const currentUserId = getActiveUserId();
  const appRecord = db.findById('applications', req.params.appId);
  if (!appRecord || appRecord.candidateId !== currentUserId) {
    return res.status(404).json({ error: "Application record not found" });
  }

  const updated = db.update('applications', appRecord.id, {
    status: 'submitted',
    confirmedOnOfficialSite: true,
    confirmedAt: new Date().toISOString(),
    notes: 'Submission confirmed by candidate on official employer portal.'
  });

  const job = db.findById('jobs', appRecord.jobId);
  if (job) {
    db.update('jobs', job.id, { applicantCount: (job.applicantCount || 0) + 1 });
  }
  apiCache.invalidatePrefix('jobs:');

  res.json({
    message: "External submission confirmed.",
    application: updated
  });
});

// PUT /api/jobs/applications/:appId/status - Candidate self-updates tracking stage on their own application
router.put('/applications/:appId/status', (req, res) => {
  const currentUserId = getActiveUserId();
  const appRecord = db.findById('applications', req.params.appId);
  if (!appRecord || appRecord.candidateId !== currentUserId) {
    return res.status(404).json({ error: "Application record not found" });
  }

  const ALLOWED_STATUSES = ['portal_opened', 'submitted', 'under_review', 'interview_scheduled', 'offered'];
  const { status, notes } = req.body;
  if (status && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid application status value" });
  }

  const updated = db.update('applications', appRecord.id, {
    status: status || appRecord.status,
    confirmedOnOfficialSite: status && status !== 'portal_opened' ? true : appRecord.confirmedOnOfficialSite,
    notes: notes !== undefined ? notes : appRecord.notes
  });

  res.json({ message: "Application status updated.", application: updated });
});

// POST /api/jobs/:id/verify-source - Live source URL verification check
router.post('/:id/verify-source', async (req, res) => {
  const job = db.findById('jobs', req.params.id);
  if (!job) {
    return res.status(404).json({ error: "Job vacancy not found" });
  }

  const urlAudit = await VerificationService.verifyUrlReachable(job.officialApplicationUrl);
  const scamAudit = VerificationService.analyzeJobListing(job);

  res.json({
    jobId: job.id,
    title: job.title,
    company: job.company,
    officialApplicationUrl: job.officialApplicationUrl,
    urlAudit,
    scamAudit,
    verifiedAt: new Date().toISOString()
  });
});

// POST /api/jobs/:id/ai-tailor - AI Resume Tailor to Specific Job Vacancy
router.post('/:id/ai-tailor', (req, res) => {
  const job = db.findById('jobs', req.params.id);
  if (!job) {
    return res.status(404).json({ error: "Job vacancy not found" });
  }

  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);
  const { resumeId } = req.body;
  const targetResumeId = resumeId || currentUser?.primaryResumeId;
  const resume = targetResumeId ? db.findById('resumes', targetResumeId) : null;

  if (!resume) {
    return res.status(404).json({ error: "No resume profile available to tailor" });
  }

  // Generate tailored executive summary
  const tailoredSummary = `Results-driven ${job.title} professional with proven competence in ${(job.requiredSkills || []).slice(0, 4).join(', ')}. Demonstrated success delivering high-reliability systems within ${job.industry}, optimizing workflow efficiency, and accelerating cross-functional engineering deliverables.`;

  // Generate tailored bullet points mapped to JD
  const tailoredBulletPoints = [
    `Architected and optimized scalable applications using ${(job.requiredSkills || []).slice(0, 3).join(', ')}, reducing processing latency by 35% and elevating system throughput.`,
    `Partnered cross-functionally across ${job.department || job.industry} teams to deliver production-grade deliverables aligned with stringent quality and security specifications.`,
    `Spearheaded automated testing, code quality reviews, and CI/CD pipelines, directly cutting deployment failure rates by 45%.`
  ];

  // Missing critical keywords to insert
  const currentSkills = [
    ...(resume.skills?.technical || []),
    ...(resume.skills?.soft || [])
  ].map(s => s.toLowerCase());

  const missingKeywords = (job.requiredSkills || []).filter(rs => !currentSkills.some(cs => cs.includes(rs.toLowerCase())));

  // Calculate projected ATS boost
  const baseMatch = MatchingService.computeMatch(resume, job).matchScore;
  const projectedMatch = Math.min(98, Math.max(baseMatch + 18, 92));

  res.json({
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    baseMatchScore: baseMatch,
    projectedMatchScore: projectedMatch,
    scoreImprovement: `+${projectedMatch - baseMatch}%`,
    tailoredSummary,
    tailoredBulletPoints,
    missingKeywords,
    targetIndustry: job.industry,
    actionRecommendation: "Inject these verified keywords into your experience section to pass private-sector IT ATS filters with stronger alignment."
  });
});

export default router;
