import { geminiCircuitBreaker } from './resilience.js';

/**
 * AI IT Career & Interview Assistant Service
 * Provides guidance strictly for private-sector software, AI/Data, cybersecurity, cloud,
 * fresher IT roles, project preparation, and compensation.
 */

export class CareerIntelligenceService {
  static async generateReply({ messages, userContext }) {
    const lastUserMessage = messages[messages.length - 1]?.content || "";
    const lowerMsg = lastUserMessage.toLowerCase();

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const response = await geminiCircuitBreaker.execute(() =>
          this.callGeminiApi({ messages, userContext, apiKey })
        );
        if (response) return response;
      } catch (err) {
        console.warn("⚠️ [CareerIntelligence] Gemini API unavailable, falling back cleanly:", err.message);
      }
    }

    return this.generateExpertKnowledgeResponse(lastUserMessage, lowerMsg, userContext);
  }

  static async callGeminiApi({ messages, userContext, apiKey }) {
    const systemPrompt = `You are NexCareer AI Assistant, helping students, freshers, and experienced professionals find private-sector Software & IT jobs and build strong resumes.
Current user profile:
- Name: ${userContext?.name || 'Candidate'}
- Headline: ${userContext?.headline || 'IT Candidate'}
- Experience: ${userContext?.experienceYears ?? 0} years
- Skills: ${(userContext?.skills?.technical || []).join(', ')}

Rules:
1. Only discuss software, IT, cloud, cybersecurity, AI/data, QA, UI/UX, and technology roles.
2. Never invent job listings, deadlines, or qualifications the user does not have.
3. Give clear, concise, beginner-friendly advice.`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${messages[messages.length - 1].content}` }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 900 }
      }),
      signal: AbortSignal.timeout(8000)
    });

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) return null;

    return {
      reply: candidateText,
      source: "Google Gemini 1.5 Flash",
      suggestedFollowUps: [
        "Which IT internships match my current resume?",
        "What skills should I learn next to qualify for backend roles?",
        "How can I improve my project bullet points?"
      ]
    };
  }

  static generateExpertKnowledgeResponse(rawMessage, lowerMsg, userContext) {
    const skills = (userContext?.skills?.technical || []).slice(0, 6).join(', ') || 'Python, SQL';
    let reply = "";
    let followUps = [];

    if (lowerMsg.includes("salary") || lowerMsg.includes("pay") || lowerMsg.includes("package")) {
      reply = `### Private-Sector IT Compensation Guide (India & US Reference Bands)

| IT Role & Level | India Range (Annual / Monthly) | US Market (Annual USD) |
| :--- | :--- | :--- |
| **IT / Python / Data Intern** | ₹25,000 – ₹90,000 / month | $30 – $55 / hour |
| **Fresher / Graduate Software Engineer (0-1 yr)** | ₹4 – ₹10 LPA | $80,000 – $115,000 |
| **Mid-Level Full-Stack / Cloud Engineer (3-5 yrs)** | ₹15 – ₹28 LPA | $125,000 – $165,000 |
| **Senior AI / ML / SRE Engineer (5+ yrs)** | ₹32 – ₹55+ LPA | $165,000 – $230,000 |

Focus on verifiable internship projects and clean GitHub repositories—strong projects consistently outweigh minor GPA differences in private-sector tech interviews.`;

      followUps = [
        "Which fresher IT roles suit Python and SQL skills?",
        "How do I structure my academic project descriptions?",
        "What interview topics are asked for junior developers?"
      ];
    } else if (lowerMsg.includes("fresher") || lowerMsg.includes("intern") || lowerMsg.includes("student") || lowerMsg.includes("project") || lowerMsg.includes("skill")) {
      reply = `### Personalized IT Guidance for Your Profile (${skills})

Based on your current skills:
1. **Best-Fit IT Entry Roles:**
   - **Python Developer Intern / Junior Software Developer** (uses Python, SQL, REST APIs)
   - **Data Analyst Intern / Junior AI-ML Intern** (uses Python, SQL, Scikit-learn, academic ML projects)
   - **Junior QA / Automation Engineer** (uses Python scripting, SQL validation, and Git)
2. **High-Value Skill Gaps to Close Next:**
   - **Git & GitHub workflows** (live README + clean commit history)
   - **REST API design** (FastAPI or Flask + PostgreSQL/SQLite)
   - **Basic Automated Testing** (pytest unit tests on your college projects)
3. **Never Undersell Academic Projects:** Quantify what your project built, the database/tools used, and any measurable accuracy or speed result.`;

      followUps = [
        "How should I explain my college project in an interview?",
        "Check my resume for missing IT keywords",
        "Compare Backend vs Data Analyst career paths"
      ];
    } else if (lowerMsg.includes("interview") || lowerMsg.includes("prepare")) {
      reply = `### Private-Sector IT Interview Preparation Plan

1. **Coding & Problem Solving:** Practice arrays, hash maps, strings, recursion, and clean SQL joins/aggregations.
2. **Project Deep-Dive (Most Important for Freshers):** Be ready to walk through schema design, bug fixes, and trade-offs in your top 2 projects.
3. **Core CS Fundamentals:** HTTP methods/status codes, normalization & indexing in SQL, OS processes/threads, and Git branching.
4. **Practice Live:** Switch to the **Mock Interview** tab right here in AI Assistant to practice real questions and get structured feedback.`;

      followUps = [
        "Give me 3 common Python interview questions",
        "How do I answer 'Tell me about yourself' as a fresher?"
      ];
    } else {
      reply = `### NexCareer AI IT Assistant

Hello **${userContext?.name || 'there'}**! I focus exclusively on **software, AI/data, cybersecurity, cloud, and private-sector IT careers**.

Here is what we can work on right now based on your profile (**${skills}**):
- **Recommended IT Roles:** Discover verified internships, fresher graduate positions, and full-time IT jobs matched to your skills and projects.
- **Resume Review & Improvement:** Improve project bullet points and close missing skill gaps before applying.
- **Official Application Prep:** Get step-by-step document checklists and guidance before applying on company websites.

Try asking a specific question below, or switch to **Recommended Jobs** to view verified matches.`;

      followUps = [
        "Which fresher IT jobs match Python, C, and SQL?",
        "What missing skills should I learn for backend engineering?",
        "What are realistic fresher IT salary ranges?"
      ];
    }

    return {
      reply,
      source: "NexCareer IT Career Advisor",
      suggestedFollowUps: followUps
    };
  }
}
