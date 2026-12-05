import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Agent 1 (Resume Analysis Robot) + Agent 2 (Skill Intelligence Robot) + Agent 5 (Resume Improvement Robot)
 * Parses PDF, DOCX, and TXT resumes cleanly.
 * Strictly never invents missing fields — flags missing items for user completion & review.
 */

const SKILL_TAXONOMY = {
  programmingLanguages: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C', 'Go', 'Rust', 'SQL', 'PHP', 'Ruby', 'Kotlin', 'Swift', 'HTML', 'CSS'],
  frameworks: ['React', 'Next.js', 'Node.js', 'Express', 'FastAPI', 'Flask', 'Django', 'Spring Boot', 'Angular', 'Vue', 'Tailwind CSS'],
  databases: ['PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Redis', 'Oracle', 'DynamoDB'],
  tools: ['Git', 'GitHub', 'VS Code', 'Linux', 'Postman', 'Jira', 'Jenkins', 'CI/CD', 'Figma', 'Playwright', 'Selenium'],
  cloud: ['AWS', 'Azure', 'Google Cloud', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'Cloudflare'],
  aiMl: ['Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'NLP', 'Computer Vision', 'GenAI', 'LLMs', 'Pandas', 'NumPy'],
  cybersecurity: ['Cybersecurity', 'SIEM', 'SOC', 'Network Security', 'Penetration Testing', 'OAuth 2.0', 'OWASP', 'Wireshark'],
  dataScience: ['Data Analysis', 'Data Engineering', 'Statistics', 'Tableau', 'Power BI', 'Excel', 'ETL', 'Spark']
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ResumeParserService {
  static async extractRawText(fileBuffer, originalName = '', mimeType = '') {
    if (!fileBuffer || !Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
      throw new Error('Uploaded file is empty.');
    }

    const lowerName = originalName.toLowerCase();

    if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
      // Verify %PDF header signature to block spoofed binaries
      const header = fileBuffer.subarray(0, 5).toString('ascii');
      if (header !== '%PDF-') {
        throw new Error('Invalid PDF file signature. Please upload an authentic text-based PDF resume.');
      }
      const parser = new PDFParse({ data: fileBuffer });
      try {
        const result = await parser.getText();
        return (result?.text || '').trim();
      } finally {
        await parser.destroy().catch(() => {});
      }
    }

    if (lowerName.endsWith('.docx') || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // DOCX files are OpenXML ZIP archives starting with PK\x03\x04
      if (fileBuffer.length < 4 || fileBuffer[0] !== 0x50 || fileBuffer[1] !== 0x4b) {
        throw new Error('Invalid DOCX file signature. Please upload a valid Word (.docx) document.');
      }
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return (result?.value || '').trim();
    }

    if (lowerName.endsWith('.txt') || lowerName.endsWith('.md') || mimeType.startsWith('text/')) {
      // Reject binary executables disguised with .txt/.md extensions
      const sample = fileBuffer.subarray(0, Math.min(fileBuffer.length, 4096));
      if (sample.includes(0x00)) {
        throw new Error('Binary content detected inside text file upload.');
      }
      return fileBuffer.toString('utf-8').trim();
    }

    throw new Error('Unsupported file format. Please upload PDF, DOCX, or TXT.');
  }

  static analyzeText(rawText) {
    const text = (rawText || '').trim();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    // Personal contact info (only extract if genuinely present)
    const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    const phoneMatch = text.match(/(\+?\d{1,3}[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{10})/);
    const linkedinMatch = text.match(/https?:\/\/(www\.)?linkedin\.com\/in\/[^\s,;)]+/i);
    const githubMatch = text.match(/https?:\/\/(www\.)?github\.com\/[^\s,;)]+/i);
    const portfolioMatch = text.match(/https?:\/\/(?!(www\.)?(linkedin|github)\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\/[^\s,;)]*)?/i);

    // Infer name strictly from first clean non-contact line if plausible
    let detectedName = '';
    for (const line of lines.slice(0, 5)) {
      if (
        line.length >= 3 &&
        line.length <= 50 &&
        !line.includes('@') &&
        !/\d{5}/.test(line) &&
        !/^(resume|curriculum vitae|cv)$/i.test(line)
      ) {
        detectedName = line;
        break;
      }
    }

    // Academic extraction
    const degreeMatch = text.match(/\b(B\.?Tech|B\.?E\.?|M\.?Tech|M\.?S\.?|B\.?S\.?|BCA|MCA|B\.?Sc|M\.?Sc|Bachelor(?:'s)?|Master(?:'s)?)\b/i);
    const branchMatch = text.match(/\b(Computer Science(?: & Engineering)?|CSE|Information Technology|Artificial Intelligence|Data Science|Electronics|Software Engineering)\b/i);
    const cgpaMatch = text.match(/(?:CGPA|GPA)\s*[:\-]?\s*(\d{1,2}(?:\.\d{1,2})?(?:\s*\/\s*(?:10|4(?:\.0)?))?)/i);
    const percentMatch = text.match(/(\d{2}(?:\.\d{1,2})?\s*%)/);
    const gradYearMatch = text.match(/(?:Graduat(?:ion|ing)|Batch|Class of|Expected)\s*[:\-]?\s*(20\d{2})/i) || text.match(/\b(202[0-9])\b/);
    const collegeMatch = text.match(/([A-Za-z0-9\s,&.-]*(?:University|Institute of Technology|College of Engineering|Institute of Engineering|Academy)[A-Za-z0-9\s,&.-]*)/i);
    const backlogMatch = text.match(/(?:backlogs?)\s*[:\-]?\s*(\d+|none|zero)/i);

    // Categorized Skills Extraction
    const categorizedSkills = {};
    const allTechnical = new Set();

    for (const [category, keywords] of Object.entries(SKILL_TAXONOMY)) {
      const found = [];
      for (const kw of keywords) {
        const pattern = kw === 'C++'
          ? /C\+\+/i
          : kw === 'C'
          ? /(?:^|[\s,;|(])C(?:$|[\s,;|)])/
          : new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
        if (pattern.test(text)) {
          found.push(kw);
          allTechnical.add(kw);
        }
      }
      categorizedSkills[category] = found;
    }

    // Projects & Internships heuristics (lines following Projects / Internships headings)
    const extractedProjects = this.extractSectionItems(lines, /^projects?$/i);
    const extractedInternships = this.extractSectionItems(lines, /^internships?|experience|work experience$/i);
    const extractedCerts = this.extractSectionItems(lines, /^certifications?|certificates?$/i);
    const extractedAchievements = this.extractSectionItems(lines, /^achievements?|awards?|competitions?$/i);

    // Identify missing fields transparently (NO invention!)
    const missingFields = [];
    if (!detectedName) missingFields.push('Full Name');
    if (!emailMatch) missingFields.push('Email Address');
    if (!degreeMatch) missingFields.push('Degree');
    if (!cgpaMatch && !percentMatch) missingFields.push('Academic Marks / CGPA');
    if (!gradYearMatch) missingFields.push('Graduation Year');
    if (!githubMatch && !portfolioMatch) missingFields.push('GitHub or Portfolio Link');
    if (extractedProjects.length === 0) missingFields.push('Technical Projects');

    // Agent 2: Skill Intelligence
    const strongSkills = Array.from(allTechnical);
    const recommendedNextSkills = [];
    if (strongSkills.includes('Python') && !strongSkills.includes('FastAPI') && !strongSkills.includes('Django')) {
      recommendedNextSkills.push('FastAPI or Flask (Backend REST APIs)');
    }
    if (!strongSkills.includes('Git')) {
      recommendedNextSkills.push('Git & GitHub Version Control');
    }
    if (!strongSkills.includes('Docker')) {
      recommendedNextSkills.push('Docker Containers');
    }
    if (!strongSkills.includes('SQL') && !strongSkills.includes('PostgreSQL')) {
      recommendedNextSkills.push('SQL / PostgreSQL Querying');
    }
    if (strongSkills.includes('React') && !strongSkills.includes('TypeScript')) {
      recommendedNextSkills.push('TypeScript');
    }

    // Agent 1 & Agent 5 Diagnostics
    const inconsistencies = [];
    if (strongSkills.length > 0 && extractedProjects.length === 0) {
      inconsistencies.push('Skills are listed without matching project descriptions demonstrating hands-on use.');
    }
    if (!githubMatch && strongSkills.length > 0) {
      inconsistencies.push('Adding a GitHub profile helps IT recruiters verify code and projects.');
    }

    const suggestions = [];
    if (missingFields.length > 0) {
      suggestions.push(`Complete missing profile details: ${missingFields.join(', ')}.`);
    }
    if (extractedProjects.length > 0) {
      suggestions.push('Add measurable results to project descriptions (e.g., latency improved, dataset size, or accuracy %).');
    }
    if (recommendedNextSkills.length > 0) {
      suggestions.push(`Consider developing employer-requested IT skills: ${recommendedNextSkills.slice(0, 3).join(', ')}.`);
    }

    const extracted = {
      personalInfo: {
        fullName: detectedName,
        email: emailMatch ? emailMatch[0] : '',
        phone: phoneMatch ? phoneMatch[0] : '',
        location: '',
        linkedinUrl: linkedinMatch ? linkedinMatch[0] : '',
        githubUrl: githubMatch ? githubMatch[0] : '',
        portfolioUrl: portfolioMatch ? portfolioMatch[0] : '',
        summary: ''
      },
      academic: {
        college: collegeMatch ? collegeMatch[1].trim().slice(0, 90) : '',
        degree: degreeMatch ? degreeMatch[0] : '',
        branch: branchMatch ? branchMatch[0] : '',
        cgpa: cgpaMatch ? cgpaMatch[1] : '',
        marksPercentage: percentMatch ? percentMatch[1] : '',
        graduationYear: gradYearMatch ? gradYearMatch[1] : '',
        backlogs: backlogMatch ? backlogMatch[1] : ''
      },
      skills: {
        technical: strongSkills,
        ...categorizedSkills
      },
      projects: extractedProjects.map(p => ({ name: p.slice(0, 60), techStack: '', description: p })),
      internships: extractedInternships.map(i => ({ company: '', role: i.slice(0, 60), duration: '', description: i })),
      certifications: extractedCerts.map(c => ({ name: c, issuer: '', year: '' })),
      achievements: extractedAchievements
    };

    return {
      extracted,
      missingFields,
      agentReports: {
        resumeAnalysisRobot: {
          extractedChars: text.length,
          missingFields,
          inconsistencies,
          requiresUserConfirmation: true
        },
        skillIntelligenceRobot: {
          strongestSkills: strongSkills.slice(0, 8),
          recommendedSkillsToLearn: recommendedNextSkills.slice(0, 4),
          note: 'Evaluation balances technical skills and practical projects alongside academic records.'
        },
        resumeImprovementRobot: {
          suggestions
        }
      }
    };
  }

  static extractSectionItems(lines, headingRegex) {
    const items = [];
    let capturing = false;
    for (const line of lines) {
      const cleanHeading = line.replace(/[:\-]/g, '').trim();
      if (headingRegex.test(cleanHeading)) {
        capturing = true;
        continue;
      }
      if (
        capturing &&
        /^(education|skills|technical skills|projects?|internships?|experience|certifications?|achievements?|summary|objective|contact)$/i.test(cleanHeading)
      ) {
        break;
      }
      if (capturing) {
        const cleaned = line.replace(/^[•\-\*]\s*/, '').trim();
        if (cleaned.length > 4) items.push(cleaned);
        if (items.length >= 6) break;
      }
    }
    return items;
  }
}
