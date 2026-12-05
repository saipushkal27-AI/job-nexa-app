import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { monitorService } from '../services/monitorService.js';
import { MatchingService } from '../services/matchingService.js';
import { apiCache } from '../middleware/performance.js';

const router = express.Router();

// GET /api/monitor/status - 24/7 AI Monitoring Dashboard state (cached 2s)
router.get('/status', (req, res) => {
  const userId = getActiveUserId();
  const key = `monitor:status:${userId || 'anon'}`;
  const cached = apiCache.get(key);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json(cached);
  }
  const status = monitorService.getStatus(userId);
  apiCache.set(key, status, 2000);
  res.setHeader('X-Cache', 'MISS');
  res.json(status);
});

// POST /api/monitor/toggle - Pause or Resume background AI monitoring
router.post('/toggle', (req, res) => {
  const { active } = req.body;
  const status = active === false || (active === undefined && monitorService.isActive)
    ? monitorService.pause()
    : monitorService.resume();
  apiCache.invalidatePrefix('monitor:');
  res.json(status);
});

// POST /api/monitor/interval - Configure monitoring interval (15-60 mins)
router.post('/interval', (req, res) => {
  const { intervalMinutes } = req.body;
  apiCache.invalidatePrefix('monitor:');
  res.json(monitorService.setIntervalMinutes(intervalMinutes));
});

// POST /api/monitor/run-now - Trigger immediate discovery & verification cycle
router.post('/run-now', (req, res) => {
  const status = monitorService.runMonitoringCycle('manual');
  apiCache.invalidatePrefix('monitor:');
  apiCache.invalidatePrefix('trust:');
  res.json(status);
});

// POST /api/monitor/application-assistant - Agent 6: Pre-Application Review & Guidance
router.post('/application-assistant', (req, res) => {
  const { jobId, resumeId } = req.body;
  const job = db.findById('jobs', jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job vacancy not found' });
  }

  const userId = getActiveUserId();
  const user = db.findById('users', userId);
  const targetResumeId = resumeId || user?.primaryResumeId;
  const resume = targetResumeId ? db.findById('resumes', targetResumeId) : null;
  const match = MatchingService.computeMatch(resume || user, job);

  const requiredDocuments = [
    `Updated PDF Resume (${resume?.title || 'Primary Resume'})`,
    'Academic Marksheets / Transcripts (CGPA & Degree Proof)',
    ...(job.requiredSkills?.some(s => /react|python|ml|software|code/i.test(s)) ? ['GitHub Repository or Live Project Portfolio Link'] : []),
    'Valid Email & Phone Number for Employer ATS Verification'
  ];

  const missingInfo = [];
  if (!resume) missingInfo.push('Upload or create a resume before applying.');
  if (!resume?.personalInfo?.githubUrl && !user?.github) missingInfo.push('GitHub URL missing from profile (recommended for IT roles).');
  if (!resume?.academic?.cgpa && !resume?.education?.[0]?.gpa) missingInfo.push('Academic CGPA / marks missing.');

  const steps = [
    `Review matched resume version: "${resume?.title || 'Create/Upload Resume First'}".`,
    `Verify you meet key requirements (${match.matchedSkills.length}/${(job.requiredSkills || []).length} skills matched).`,
    `Click "Open Official ${job.company} Website" to navigate directly to ${job.officialApplicationUrl}.`,
    'Complete the employer form carefully, upload your exported PDF resume, and submit directly on their site.',
    'Return here and click "Confirm Application Submitted" to track status in My Applications.'
  ];

  res.json({
    agent: 'Agent 6: Application Assistant Robot',
    job: {
      id: job.id,
      title: job.title,
      company: job.company,
      officialApplicationUrl: job.officialApplicationUrl,
      sourceName: job.sourceName,
      applicationDeadline: job.applicationDeadline
    },
    recommendedResumeId: resume?.id || null,
    recommendedResumeTitle: resume?.title || null,
    match,
    requiredDocuments,
    missingInformation: [...missingInfo, ...match.missingRequirements],
    applicationSteps: steps,
    authorizationNotice: 'The platform never auto-submits applications, bypasses employer checks, or sends personal data without your explicit confirmation.'
  });
});

export default router;
