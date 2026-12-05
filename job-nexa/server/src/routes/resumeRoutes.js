import express from 'express';
import multer from 'multer';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { AiResumeService } from '../services/aiResumeService.js';
import { ResumeParserService } from '../services/resumeParserService.js';
import { monitorService } from '../services/monitorService.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 } // 8 MB max upload
});

function canAccessResume(resume, currentUserId) {
  if (!resume || !currentUserId) return false;
  if (resume.userId === currentUserId) return true;
  const requester = db.findById('users', currentUserId);
  if (requester?.role === 'admin') return true;
  if (requester?.role === 'recruiter') {
    const recruiterJobIds = new Set(
      db.find('jobs', j => j.recruiterId === requester.id || (requester.companyId && j.companyId === requester.companyId))
        .map(j => j.id)
    );
    return db.find('applications', a => a.resumeId === resume.id && recruiterJobIds.has(a.jobId)).length > 0;
  }
  return false;
}

// GET /api/resumes - Get all resumes for active user (O(1) indexed lookup)
router.get('/', (req, res) => {
  const currentUserId = getActiveUserId();
  const resumes = db.findByIndex('resumes', 'userId', currentUserId);
  res.json({ resumes });
});

// GET /api/resumes/:id - Get specific resume (owner or reviewing recruiter)
router.get('/:id', (req, res) => {
  const currentUserId = getActiveUserId();
  const resume = db.findById('resumes', req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume profile not found" });
  }
  if (!canAccessResume(resume, currentUserId)) {
    return res.status(403).json({ error: "Unauthorized access to resume" });
  }
  res.json({ resume });
});

// POST /api/resumes - Create new resume profile
router.post('/', (req, res) => {
  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);

  const {
    title,
    targetRole,
    templateId,
    personalInfo,
    education,
    experience,
    internships,
    projects,
    skills,
    certifications,
    achievements,
    languages,
    styling
  } = req.body;

  const newResume = db.insert('resumes', {
    userId: currentUserId,
    title: title || `${currentUser?.name || 'Professional'} Resume`,
    targetRole: targetRole || currentUser?.headline || 'Software Engineer',
    templateId: templateId || 'template_modern_pro',
    isPrimary: false,
    personalInfo: personalInfo || {
      fullName: currentUser?.name || "Candidate Name",
      email: currentUser?.email || "candidate@example.com",
      phone: currentUser?.phone || "+1 (555) 000-0000",
      location: currentUser?.location || "City, State",
      portfolioUrl: currentUser?.portfolio || "",
      linkedinUrl: currentUser?.linkedin || "",
      githubUrl: currentUser?.github || "",
      summary: currentUser?.bio || "Dedicated professional seeking high-impact opportunities."
    },
    education: education || [],
    experience: experience || [],
    internships: internships || [],
    projects: projects || [],
    skills: skills || {
      technical: currentUser?.skills?.technical || ["JavaScript", "Python"],
      soft: currentUser?.skills?.soft || ["Communication", "Problem Solving"],
      frameworks: [],
      tools: []
    },
    certifications: certifications || [],
    achievements: achievements || [],
    languages: languages || [{ language: "English", proficiency: "Professional" }],
    styling: styling || {
      templateId: templateId || 'template_modern_pro',
      colorTheme: "#2563eb",
      fontFamily: "Plus Jakarta Sans",
      fontSize: "normal",
      spacing: "comfortable",
      showPhoto: false,
      showIcons: true
    },
    versionHistory: [
      {
        version: "1.0",
        updatedAt: new Date().toISOString(),
        changeSummary: "Initial resume profile created."
      }
    ]
  });

  // If user has no primary resume, set this as primary
  if (!currentUser?.primaryResumeId) {
    db.update('users', currentUserId, { primaryResumeId: newResume.id });
  }

  res.status(201).json({ resume: newResume });
});

// PUT /api/resumes/:id - Update resume
router.put('/:id', (req, res) => {
  const currentUserId = getActiveUserId();
  const resume = db.findById('resumes', req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume profile not found" });
  }
  if (resume.userId !== currentUserId) {
    return res.status(403).json({ error: "Only the resume owner can modify this resume" });
  }

  const updates = req.body;
  const changeSummary = updates.changeSummary || "Resume updated";

  // Create version history snapshot
  const currentVersions = resume.versionHistory || [];
  const nextVersionNum = (1.0 + (currentVersions.length * 0.1)).toFixed(1);

  const updatedHistory = [
    {
      version: nextVersionNum,
      updatedAt: new Date().toISOString(),
      changeSummary
    },
    ...currentVersions.slice(0, 9) // keep last 10 snapshots
  ];

  delete updates.changeSummary;

  const updatedResume = db.update('resumes', req.params.id, {
    ...updates,
    versionHistory: updatedHistory
  });

  res.json({ resume: updatedResume });
});

// POST /api/resumes/:id/duplicate - Duplicate resume profile
router.post('/:id/duplicate', (req, res) => {
  const currentUserId = getActiveUserId();
  const resume = db.findById('resumes', req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Original resume not found" });
  }
  if (resume.userId !== currentUserId) {
    return res.status(403).json({ error: "Only the resume owner can duplicate this resume" });
  }

  const cloned = JSON.parse(JSON.stringify(resume));
  delete cloned.id;
  delete cloned.createdAt;
  delete cloned.updatedAt;

  cloned.title = `${resume.title} (Copy)`;
  cloned.isPrimary = false;
  cloned.versionHistory = [
    {
      version: "1.0",
      updatedAt: new Date().toISOString(),
      changeSummary: `Cloned from ${resume.title}`
    }
  ];

  const newResume = db.insert('resumes', cloned);
  res.status(201).json({ resume: newResume });
});

// POST /api/resumes/:id/set-primary - Make primary resume
router.post('/:id/set-primary', (req, res) => {
  const currentUserId = getActiveUserId();
  const resume = db.findById('resumes', req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume not found" });
  }
  if (resume.userId !== currentUserId) {
    return res.status(403).json({ error: "Only the resume owner can set a primary resume" });
  }

  // Set all other resumes for user to false
  const userResumes = db.find('resumes', r => r.userId === currentUserId);
  for (const r of userResumes) {
    db.update('resumes', r.id, { isPrimary: r.id === req.params.id });
  }

  db.update('users', currentUserId, { primaryResumeId: req.params.id });

  res.json({ message: "Primary resume updated successfully" });
});

// DELETE /api/resumes/:id - Delete resume
router.delete('/:id', (req, res) => {
  const currentUserId = getActiveUserId();
  const resume = db.findById('resumes', req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume not found" });
  }
  if (resume.userId !== currentUserId) {
    return res.status(403).json({ error: "Only the resume owner can delete this resume" });
  }

  db.delete('resumes', req.params.id);

  // Repair primaryResumeId reference if deleted
  const user = db.findById('users', currentUserId);
  if (user?.primaryResumeId === req.params.id) {
    const remaining = db.find('resumes', r => r.userId === currentUserId);
    const nextPrimary = remaining[0] || null;
    if (nextPrimary) {
      db.update('resumes', nextPrimary.id, { isPrimary: true });
      db.update('users', currentUserId, { primaryResumeId: nextPrimary.id });
    } else {
      db.update('users', currentUserId, {
        primaryResumeId: null,
        resumeUploadStatus: 'not_uploaded'
      });
    }
  }

  res.json({ message: "Resume deleted successfully" });
});

// --- AI Enhancement Endpoints ---

// POST /api/resumes/ai/enhance-bullet
router.post('/ai/enhance-bullet', (req, res) => {
  const { bullet, role, context } = req.body;
  const result = AiResumeService.enhanceBulletPoint({ bullet, role, context });
  res.json(result);
});

// POST /api/resumes/ai/generate-summary
router.post('/ai/generate-summary', (req, res) => {
  const { targetRole, experienceYears, topSkills, currentSummary, industry } = req.body;
  const result = AiResumeService.generateSummary({
    targetRole,
    experienceYears,
    topSkills,
    currentSummary,
    industry
  });
  res.json(result);
});

// POST /api/resumes/ai/tailor
router.post('/ai/tailor', (req, res) => {
  const { resumeId, jobId } = req.body;
  const resume = db.findById('resumes', resumeId);
  const job = db.findById('jobs', jobId);

  if (!resume || !job) {
    return res.status(400).json({ error: "Valid resumeId and jobId are required" });
  }

  const result = AiResumeService.tailorResume({ resume, targetJob: job });
  res.json(result);
});

// POST /api/resumes/ai/suggest-sections
router.post('/ai/suggest-sections', (req, res) => {
  const { experienceLevel, industry } = req.body;
  const sections = AiResumeService.suggestSections({ experienceLevel, industry });
  res.json({ sections });
});

// POST /api/resumes/parse-text - Parse raw resume text into structured fields
router.post('/parse-text', (req, res) => {
  const { rawText } = req.body;
  if (!rawText || rawText.trim().length < 20) {
    return res.status(400).json({ error: "Please provide resume text to parse" });
  }

  const text = rawText;
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/[\+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}/);
  const linkedinMatch = text.match(/https?:\/\/(www\.)?linkedin\.com\/in\/[^\s]+/i);
  const githubMatch = text.match(/https?:\/\/(www\.)?github\.com\/[^\s]+/i);

  // Extract common skills
  const skillKeywords = [
    "JavaScript", "TypeScript", "React", "Node.js", "Python", "FastAPI",
    "SQL", "PostgreSQL", "MongoDB", "Docker", "AWS", "Git", "HTML", "CSS",
    "Tailwind CSS", "Next.js", "C++", "Java", "Linux", "Kubernetes"
  ];
  const detectedSkills = skillKeywords.filter(k => new RegExp(`\\b${k}\\b`, 'i').test(text));

  const parsed = {
    personalInfo: {
      fullName: text.split('\n')[0]?.trim().slice(0, 40) || "Candidate Name",
      email: emailMatch ? emailMatch[0] : "",
      phone: phoneMatch ? phoneMatch[0] : "",
      linkedinUrl: linkedinMatch ? linkedinMatch[0] : "",
      githubUrl: githubMatch ? githubMatch[0] : "",
      summary: "Experienced professional with background in software development and technical solutions."
    },
    skills: {
      technical: detectedSkills.length > 0 ? detectedSkills : ["JavaScript", "React", "Node.js"],
      soft: ["Problem Solving", "Collaboration", "Analytical Thinking"]
    }
  };

  res.json({ parsed });
});

// POST /api/resumes/upload - Upload PDF / DOCX / TXT resume, extract fields & run AI robots (requires confirmation before saving)
router.post('/upload', upload.single('resumeFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF, DOCX, or TXT resume file to upload.' });
    }

    const rawText = await ResumeParserService.extractRawText(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    if (!rawText || rawText.length < 15) {
      return res.status(400).json({
        error: 'Could not extract readable text from this document. If it is a scanned image PDF, please upload a text-based PDF, DOCX, or paste text manually.'
      });
    }

    const analysis = ResumeParserService.analyzeText(rawText);

    res.json({
      success: true,
      fileName: req.file.originalname,
      fileSizeKb: Math.round(req.file.size / 1024),
      rawTextPreview: rawText.slice(0, 600),
      ...analysis
    });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Resume file parsing failed.' });
  }
});

// POST /api/resumes/confirm-extracted - Save user-reviewed & corrected resume info to profile
router.post('/confirm-extracted', (req, res) => {
  const currentUserId = getActiveUserId();
  const currentUser = db.findById('users', currentUserId);
  const {
    title,
    targetRole,
    personalInfo,
    academic,
    skills,
    projects,
    internships,
    certifications,
    achievements,
    templateId
  } = req.body;

  const normalizedEducation = academic && (academic.college || academic.degree || academic.cgpa)
    ? [{
        institution: academic.college || '',
        degree: academic.degree || '',
        fieldOfStudy: academic.branch || '',
        startDate: '',
        endDate: academic.graduationYear || '',
        gpa: academic.cgpa || academic.marksPercentage || '',
        backlogs: academic.backlogs || '0',
        location: personalInfo?.location || ''
      }]
    : [];

  const created = db.insert('resumes', {
    userId: currentUserId,
    title: title || `${personalInfo?.fullName || currentUser?.name || 'Candidate'} Uploaded Resume`,
    targetRole: targetRole || 'Software & IT Developer',
    templateId: templateId || (internships?.length ? 'template_modern_pro' : 'template_fresher'),
    isPrimary: true,
    personalInfo: personalInfo || {},
    academic: academic || {},
    education: normalizedEducation,
    experience: [],
    internships: internships || [],
    projects: projects || [],
    skills: skills || { technical: [], soft: [] },
    certifications: certifications || [],
    achievements: achievements || [],
    styling: {
      templateId: templateId || 'template_fresher',
      colorTheme: '#1e3a8a',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 'normal'
    },
    versionHistory: [
      {
        version: '1.0',
        updatedAt: new Date().toISOString(),
        changeSummary: 'Uploaded & confirmed by candidate'
      }
    ]
  });

  // Unset previous primary flags & update candidate profile cleanly
  for (const r of db.find('resumes', x => x.userId === currentUserId)) {
    if (r.id !== created.id) db.update('resumes', r.id, { isPrimary: false });
  }

  db.update('users', currentUserId, {
    name: personalInfo?.fullName || currentUser?.name,
    location: personalInfo?.location || currentUser?.location,
    linkedin: personalInfo?.linkedinUrl || currentUser?.linkedin,
    github: personalInfo?.githubUrl || currentUser?.github,
    portfolio: personalInfo?.portfolioUrl || currentUser?.portfolio,
    educationLevel: [academic?.degree, academic?.branch].filter(Boolean).join(' ') || currentUser?.educationLevel,
    academic: academic || currentUser?.academic,
    skills: {
      technical: skills?.technical || currentUser?.skills?.technical || [],
      soft: skills?.soft || currentUser?.skills?.soft || []
    },
    primaryResumeId: created.id,
    resumeUploadStatus: 'uploaded',
    resumeAnalysisStatus: 'completed'
  });

  // Refresh IT job matches immediately on resume confirmation
  const monitorSnapshot = monitorService.runMonitoringCycle('resume_updated');

  res.status(201).json({
    success: true,
    message: 'Confirmed resume profile saved and IT job recommendations updated.',
    resume: created,
    monitor: monitorSnapshot
  });
});

export default router;
