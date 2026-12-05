/**
 * Advanced ATS Resume Analyzer
 * Evaluates resumes against ATS parsing algorithms, keyword density,
 * readability, structural compliance, and job description alignment.
 */

export class AtsService {
  /**
   * Analyzes resume text or structured resume data against a target job description
   */
  static analyze({ resume, jobDescription, targetTitle }) {
    // 1. Flatten resume content into text
    let resumeText = "";
    if (typeof resume === 'string') {
      resumeText = resume;
    } else if (resume) {
      const p = resume.personalInfo || {};
      const expText = (resume.experience || []).map(e => `${e.role} ${e.company} ${(e.achievements || []).join(' ')} ${e.technologies || ''}`).join(' ');
      const eduText = (resume.education || []).map(ed => `${ed.degree} ${ed.fieldOfStudy} ${ed.institution}`).join(' ');
      const projText = (resume.projects || []).map(pr => `${pr.title} ${pr.description} ${(pr.highlights || []).join(' ')}`).join(' ');
      const skillText = typeof resume.skills === 'object' && resume.skills ?
        Object.values(resume.skills).flat().join(' ') : (resume.skills || '');
      
      resumeText = `${p.fullName || ''} ${p.summary || ''} ${expText} ${eduText} ${projText} ${skillText}`;
    }

    const jd = jobDescription || "";
    const lowerResume = resumeText.toLowerCase();
    const lowerJd = jd.toLowerCase();

    // 2. Keyword & Skills Extraction from Job Description
    const technicalKeywords = [
      "react", "typescript", "javascript", "node.js", "python", "fastapi", "docker", "kubernetes",
      "aws", "azure", "gcp", "postgresql", "sql", "graphql", "redis", "mongodb", "ci/cd",
      "microservices", "distributed systems", "rest api", "git", "linux", "c++", "go", "java",
      "machine learning", "deep learning", "pytorch", "tensorflow", "llm", "tailwind css", "next.js",
      "agile", "scrum", "system design", "unit testing", "security", "terraform"
    ];

    const softSkillsList = [
      "leadership", "communication", "problem solving", "mentorship", "collaboration",
      "analytical", "adaptability", "critical thinking", "project management"
    ];

    // Find keywords demanded by JD or default industry keywords
    const expectedKeywords = technicalKeywords.filter(kw => lowerJd.includes(kw));
    // If JD is short or generic, use standard target role keywords
    const targetKeywords = expectedKeywords.length >= 5 ? expectedKeywords : [
      "react", "typescript", "node.js", "python", "postgresql", "docker", "aws", "git", "rest api", "system design"
    ];

    const foundKeywords = [];
    const missingKeywords = [];

    for (const kw of targetKeywords) {
      if (lowerResume.includes(kw)) {
        foundKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }

    // Critical vs nice-to-have missing
    const criticalMissing = missingKeywords.slice(0, 3);
    const recommendedMissing = missingKeywords.slice(3);

    // 3. Structural & Formatting Audit
    const formatAudits = [];
    let formatScore = 85;

    // Check contact info
    const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
    const hasPhone = /[\+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}/.test(resumeText);
    const hasLinkedIn = /linkedin\.com/i.test(resumeText);
    const hasGitHub = /github\.com/i.test(resumeText);

    if (hasEmail && hasPhone) {
      formatAudits.push({ check: "Contact Information", passed: true, detail: "Standard email and phone number are clearly parseable." });
    } else {
      formatScore -= 15;
      formatAudits.push({ check: "Contact Information", passed: false, detail: "Missing explicit email or phone number in standard header format." });
    }

    // Check action verbs & quantified metrics
    const actionVerbMatches = resumeText.match(/\b(architected|engineered|spearheaded|developed|decreased|increased|led|reduced|delivered|launched)\b/gi) || [];
    const metricMatches = resumeText.match(/\b(\d+[\%kM\+]|\$\d+)\b/g) || [];

    if (actionVerbMatches.length >= 4) {
      formatAudits.push({ check: "Action Verbs", passed: true, detail: `Found strong power verbs (${actionVerbMatches.length} occurrences) driving accomplishment bullets.` });
    } else {
      formatScore -= 10;
      formatAudits.push({ check: "Action Verbs", passed: false, detail: "Use more strong action verbs (e.g. 'Architected', 'Spearheaded', 'Optimized') at the start of bullets." });
    }

    if (metricMatches.length >= 3) {
      formatAudits.push({ check: "Measurable Impact & Metrics", passed: true, detail: `Quantified impact detected (${metricMatches.length} metrics like % / $ / user numbers).` });
    } else {
      formatScore -= 10;
      formatAudits.push({ check: "Measurable Impact & Metrics", passed: false, detail: "Quantify your achievements with metrics (e.g., 'boosted speed by 35%', 'reduced costs by $20k')." });
    }

    // Check section headers
    const commonHeaders = ["experience", "education", "skills", "projects", "summary"];
    const foundHeaders = commonHeaders.filter(h => lowerResume.includes(h));
    if (foundHeaders.length >= 4) {
      formatAudits.push({ check: "Standard Section Headers", passed: true, detail: "Standard ATS-friendly section headers detected (Experience, Education, Skills, Projects)." });
    } else {
      formatScore -= 15;
      formatAudits.push({ check: "Standard Section Headers", passed: false, detail: "Use standard headings like 'Work Experience', 'Education', and 'Skills' for ATS parsers." });
    }

    // 4. Readability & Length
    const wordCount = resumeText.trim().split(/\s+/).length;
    let readabilityScore = 88;
    if (wordCount < 150) {
      readabilityScore = 60;
    } else if (wordCount > 1000) {
      readabilityScore = 75; // Too dense for 1-2 pages
    }

    // 5. Overall Score Calculation
    const keywordMatchRatio = targetKeywords.length > 0 ? (foundKeywords.length / targetKeywords.length) : 0.8;
    const keywordScore = Math.round(keywordMatchRatio * 100);
    
    // Overall ATS Compatibility Score
    const rawAtsScore = (keywordScore * 0.45) + (formatScore * 0.35) + (readabilityScore * 0.20);
    const overallScore = Math.min(98, Math.max(35, Math.round(rawAtsScore)));

    // 6. Actionable Step-by-Step Optimization Suggestions
    const suggestions = [];

    if (criticalMissing.length > 0) {
      suggestions.push({
        priority: "High",
        section: "Skills & Experience",
        recommendation: `Incorporate high-priority keywords: ${criticalMissing.map(k => `"${k}"`).join(', ')}.`,
        impact: "+8 to +12 ATS score points",
        explanation: "ATS scanners automatically filter candidate profiles by exact keyword matches found in the job requirement."
      });
    }

    if (metricMatches.length < 3) {
      suggestions.push({
        priority: "High",
        section: "Work Experience",
        recommendation: "Apply the STAR method (Situation, Task, Action, Result) with quantified numbers.",
        impact: "+5 to +8 ATS score points",
        explanation: "Quantified bullets (e.g., 'reduced latency by 40%') rank higher in recruiter semantic evaluations."
      });
    }

    if (!hasLinkedIn || !hasGitHub) {
      suggestions.push({
        priority: "Medium",
        section: "Contact Info",
        recommendation: "Include full clickable URLs for your LinkedIn profile and GitHub/Portfolio.",
        impact: "+3 ATS score points",
        explanation: "Modern recruitment management systems automatically enrich candidate records with profile URLs."
      });
    }

    suggestions.push({
      priority: "Medium",
      section: "Professional Summary",
      recommendation: `Align your executive summary explicitly with "${targetTitle || 'the target role'}" in the first sentence.`,
      impact: "+4 ATS score points",
      explanation: "Recruiters spend an average of 6 seconds on initial scan; title alignment confirms relevance immediately."
    });

    suggestions.push({
      priority: "Low",
      section: "Typography & Layout",
      recommendation: "Ensure single-column or clean two-column flow without unparseable text boxes or non-standard icons.",
      impact: "+3 ATS score points",
      explanation: "Legacy ATS parsers can misread multi-layer floating text boxes or complex nested tables."
    });

    return {
      overallScore,
      rating: overallScore >= 85 ? "Excellent ATS Readiness" : (overallScore >= 70 ? "Good — Needs Minor Optimization" : "Needs Revision for ATS"),
      keywordScore,
      formatScore: Math.max(50, formatScore),
      readabilityScore,
      foundKeywords,
      missingKeywords,
      criticalMissing,
      formatAudits,
      suggestions,
      disclaimer: "ATS compatibility scores estimate screening software pass rates based on algorithmic keyword and formatting heuristics. Final interview selection is subject to employer evaluation."
    };
  }
}
