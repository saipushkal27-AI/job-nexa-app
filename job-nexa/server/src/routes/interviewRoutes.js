import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { InterviewService } from '../services/interviewService.js';

const router = express.Router();

// GET /api/interview/questions - Get question set for track
router.get('/questions', (req, res) => {
  const { track, role, experienceLevel } = req.query;
  const questions = InterviewService.getQuestions({
    track: track || 'technical',
    role: role || 'Senior Full-Stack Engineer',
    experienceLevel: experienceLevel || 'Senior'
  });
  res.json({ questions });
});

// POST /api/interview/evaluate - Evaluate candidate's answer
router.post('/evaluate', (req, res) => {
  const { question, userAnswer, track } = req.body;
  if (!question || !userAnswer) {
    return res.status(400).json({ error: "Both question and candidate answer are required" });
  }

  const evaluation = InterviewService.evaluateAnswer({
    question,
    userAnswer,
    track
  });

  res.json({ evaluation });
});

// POST /api/interview/sessions - Save mock interview session
router.post('/sessions', (req, res) => {
  const currentUserId = getActiveUserId();
  const { role, track, experienceLevel, completedQuestions, totalScore } = req.body;

  const session = db.insert('mockInterviews', {
    userId: currentUserId,
    role: role || "Software Engineer",
    track: track || "Technical",
    experienceLevel: experienceLevel || "Mid-Level",
    completedQuestions: completedQuestions || 1,
    totalScore: totalScore || 85,
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ session });
});

// GET /api/interview/sessions - Get session history for user (O(1) indexed)
router.get('/sessions', (req, res) => {
  const currentUserId = getActiveUserId();
  const sessions = db.findByIndex('mockInterviews', 'userId', currentUserId);
  res.json({ sessions });
});

export default router;
