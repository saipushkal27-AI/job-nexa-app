import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';
import { CareerIntelligenceService } from '../services/careerIntelligenceService.js';
import { apiCache } from '../middleware/performance.js';

const router = express.Router();

// POST /api/career/chat - Conversational career intelligence endpoint
router.post('/chat', async (req, res) => {
  try {
    const { messages, conversationId } = req.body;
    const currentUserId = getActiveUserId();
    const currentUser = db.findById('users', currentUserId);

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Message history is required" });
    }

    const aiResponse = await CareerIntelligenceService.generateReply({
      messages,
      userContext: currentUser
    });

    res.json({
      message: {
        role: "assistant",
        content: aiResponse.reply,
        timestamp: new Date().toISOString()
      },
      source: aiResponse.source,
      suggestedFollowUps: aiResponse.suggestedFollowUps
    });
  } catch (err) {
    console.error("❌ [CareerAPI] Error in career intelligence chat:", err);
    res.status(500).json({
      error: "Failed to generate career intelligence reply",
      message: {
        role: "assistant",
        content: "I encountered a temporary processing error. Please ask again about IT roles, skills, or resume advice.",
        timestamp: new Date().toISOString()
      }
    });
  }
});

// GET /api/career/salaries - Private-sector IT compensation benchmarks (cached 60s)
router.get('/salaries', (req, res) => {
  const cached = apiCache.get('career:salaries');
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json(cached);
  }
  const benchmarks = [
    { role: "Senior Full-Stack AI Engineer", usMin: 155000, usMax: 210000, inMinLakhs: 28, inMaxLakhs: 50, demand: "Very High", topSkills: ["React", "FastAPI", "PostgreSQL", "Docker", "PyTorch"] },
    { role: "Cloud DevOps / SRE Architect", usMin: 145000, usMax: 195000, inMinLakhs: 22, inMaxLakhs: 42, demand: "High", topSkills: ["Kubernetes", "Terraform", "AWS", "CI/CD", "Go"] },
    { role: "Data Scientist / Data Engineer", usMin: 120000, usMax: 170000, inMinLakhs: 16, inMaxLakhs: 32, demand: "High", topSkills: ["Python", "SQL", "Pandas", "ETL", "AWS"] },
    { role: "Cybersecurity & SOC Analyst", usMin: 95000, usMax: 145000, inMinLakhs: 10, inMaxLakhs: 24, demand: "High", topSkills: ["SIEM", "Linux", "Python", "Cloud Security"] },
    { role: "Junior Software Developer (Fresher)", usMin: 75000, usMax: 95000, inMinLakhs: 4.5, inMaxLakhs: 9.5, demand: "Moderate", topSkills: ["Python", "JavaScript", "C/C++", "Git", "SQL"] }
  ];

  const payload = { benchmarks };
  apiCache.set('career:salaries', payload, 60000);
  res.setHeader('X-Cache', 'MISS');
  res.json(payload);
});

export default router;
