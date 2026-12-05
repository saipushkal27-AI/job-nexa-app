import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { AtsService } from '../services/atsService.js';

const router = express.Router();

// POST /api/ats/analyze - Run comprehensive ATS audit
router.post('/analyze', (req, res) => {
  const { resumeId, rawResumeText, jobId, jobDescription, targetTitle } = req.body;
  const currentUserId = getActiveUserId();

  let resumeToAnalyze = rawResumeText;
  if (!resumeToAnalyze && resumeId) {
    resumeToAnalyze = db.findById('resumes', resumeId);
  } else if (!resumeToAnalyze) {
    const user = db.findById('users', currentUserId);
    if (user?.primaryResumeId) {
      resumeToAnalyze = db.findById('resumes', user.primaryResumeId);
    }
  }

  let finalJd = jobDescription || "";
  let finalTitle = targetTitle || "";

  if (jobId) {
    const job = db.findById('jobs', jobId);
    if (job) {
      finalTitle = job.title;
      finalJd = `${job.title}\n${job.description}\nResponsibilities:\n${(job.responsibilities || []).join('\n')}\nRequired Qualifications:\n${(job.requiredQualifications || []).join('\n')}\nSkills: ${(job.requiredSkills || []).join(', ')}`;
    }
  }

  const analysis = AtsService.analyze({
    resume: resumeToAnalyze,
    jobDescription: finalJd,
    targetTitle: finalTitle
  });

  // Save analysis record in history
  const savedRecord = db.insert('atsAnalyses', {
    userId: currentUserId,
    resumeId: typeof resumeToAnalyze === 'object' ? resumeToAnalyze?.id : null,
    jobId: jobId || null,
    targetTitle: finalTitle,
    overallScore: analysis.overallScore,
    keywordScore: analysis.keywordScore,
    formatScore: analysis.formatScore,
    readabilityScore: analysis.readabilityScore,
    rating: analysis.rating,
    foundKeywords: analysis.foundKeywords,
    missingKeywords: analysis.missingKeywords,
    criticalMissing: analysis.criticalMissing,
    formatAudits: analysis.formatAudits,
    suggestions: analysis.suggestions,
    disclaimer: analysis.disclaimer,
    createdAt: new Date().toISOString()
  });

  res.json({
    analysis: {
      id: savedRecord.id,
      ...analysis
    }
  });
});

// GET /api/ats/history - Get past ATS analysis logs for active user (O(1) indexed)
router.get('/history', (req, res) => {
  const currentUserId = getActiveUserId();
  const history = db.findByIndex('atsAnalyses', 'userId', currentUserId);
  res.json({ history });
});

export default router;
