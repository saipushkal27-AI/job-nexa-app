/**
 * Intelligent Private-Sector IT Job Matching Engine (Agent 4)
 * Evaluates technical skills, academic marks/CGPA, degree/branch,
 * projects, internships, certifications, experience, and preferences.
 * Strictly guards seniority: never recommends senior roles to candidates missing mandatory experience.
 */

export class MatchingService {
  static extractCgpaNumeric(userOrResume) {
    const raw =
      userOrResume?.academic?.cgpa ||
      userOrResume?.education?.[0]?.gpa ||
      '';
    const match = String(raw).match(/(\d+(\.\d+)?)/);
    if (!match) return null;
    const val = parseFloat(match[1]);
    // Normalize 4.0 scale roughly to 10.0 scale when <= 4.0
    if (val > 0 && val <= 4.0) return Number((val * 2.5).toFixed(2));
    return val;
  }

  static computeMatch(userOrResume, job) {
    let skillScore = 0;
    let expScore = 0;
    let eduScore = 0;
    let projectScore = 0;
    let preferenceScore = 0;

    const matchedSkills = [];
    const missingSkills = [];
    const missingRequirements = [];

    // 1. Gather candidate skills across technical, frameworks, databases, tools, soft
    let candidateSkills = [];
    if (userOrResume?.skills) {
      if (Array.isArray(userOrResume.skills)) {
        candidateSkills = userOrResume.skills;
      } else {
        candidateSkills = [
          ...(userOrResume.skills.technical || []),
          ...(userOrResume.skills.soft || []),
          ...(userOrResume.skills.frameworks || []),
          ...(userOrResume.skills.tools || []),
          ...(userOrResume.skills.databases || []),
          ...(userOrResume.skills.cloud || [])
        ];
      }
    }

    const normCandidateSkills = candidateSkills.map(s => String(s).toLowerCase().trim());
    const requiredSkills = (job.requiredSkills || []).map(s => String(s).trim());

    if (requiredSkills.length > 0) {
      for (const req of requiredSkills) {
        const lowerReq = req.toLowerCase();
        const found = normCandidateSkills.some(cs => cs === lowerReq || cs.includes(lowerReq) || lowerReq.includes(cs));
        if (found) {
          matchedSkills.push(req);
        } else {
          missingSkills.push(req);
          missingRequirements.push(`Missing skill: ${req}`);
        }
      }
      skillScore = (matchedSkills.length / requiredSkills.length) * 100;
    } else {
      skillScore = 75;
    }

    // 2. Experience Compatibility + Strict Seniority Guard
    const candidateYears =
      typeof userOrResume?.experienceYears === 'number'
        ? userOrResume.experienceYears
        : (Array.isArray(userOrResume?.experience) ? userOrResume.experience.length * 2 : 0);

    const jobExp = (job.experienceLevel || '').toLowerCase();
    let meetsMandatoryExperience = true;

    if (jobExp.includes('fresher') || jobExp.includes('0-1') || job.jobType === 'Internship' || job.jobType === 'Campus Placement') {
      expScore = candidateYears <= 2 ? 100 : 85;
    } else if (jobExp.includes('entry') || jobExp.includes('1-3')) {
      expScore = candidateYears >= 1 ? 100 : 78; // Freshers with strong projects still competitive for 1-yr entry roles
    } else if (jobExp.includes('mid') || jobExp.includes('3-5')) {
      if (candidateYears >= 3) expScore = 100;
      else if (candidateYears >= 2) expScore = 75;
      else {
        expScore = 30;
        meetsMandatoryExperience = false;
        missingRequirements.push(`Requires ${job.experienceLevel} experience (profile has ${candidateYears} yrs)`);
      }
    } else if (jobExp.includes('senior') || jobExp.includes('5+')) {
      if (candidateYears >= 5) expScore = 100;
      else if (candidateYears >= 3) {
        expScore = 60;
        meetsMandatoryExperience = false;
        missingRequirements.push(`Requires 5+ years senior experience`);
      } else {
        expScore = 15;
        meetsMandatoryExperience = false;
        missingRequirements.push(`Senior role (5+ yrs) not eligible for ${candidateYears}-yr profile`);
      }
    } else {
      expScore = 80;
    }

    // 3. Education & Academic Marks / CGPA Compatibility (Never judge talent by marks alone!)
    const candidateCgpa = this.extractCgpaNumeric(userOrResume);
    const hasMinCgpaReq = typeof job.minCgpa === 'number' && job.minCgpa > 0;
    const candidateEdu = (
      userOrResume?.educationLevel ||
      userOrResume?.academic?.degree ||
      userOrResume?.education?.[0]?.degree ||
      ''
    ).toLowerCase();

    if (hasMinCgpaReq && candidateCgpa !== null) {
      if (candidateCgpa >= job.minCgpa) {
        eduScore = 100;
      } else {
        eduScore = 55;
        missingRequirements.push(`Preferred academic CGPA ${job.minCgpa}+ (current: ${candidateCgpa})`);
      }
    } else if (candidateEdu.includes('b.tech') || candidateEdu.includes('b.e') || candidateEdu.includes('b.s') || candidateEdu.includes('mca') || candidateEdu.includes('m.tech') || candidateEdu.includes('bca')) {
      eduScore = 95;
    } else {
      eduScore = 78;
    }

    // 4. Projects, Internships & Certifications Bonus (Recognizes practical talent beyond grades!)
    const projectCount = (userOrResume?.projects || []).length;
    const internshipCount = (userOrResume?.internships || []).length;
    const certCount = (userOrResume?.certifications || []).length;
    projectScore = Math.min(100, 50 + projectCount * 15 + internshipCount * 15 + certCount * 10);

    // 5. Location & Job Type Preferences
    let prefHits = 0;
    let prefChecks = 0;
    if (job.isRemote) {
      prefHits += 1;
      prefChecks += 1;
    } else if (userOrResume?.preferredLocations?.length > 0) {
      prefChecks += 1;
      const jobLoc = (job.location || '').toLowerCase();
      if (userOrResume.preferredLocations.some(pl => jobLoc.includes(pl.toLowerCase()))) {
        prefHits += 1;
      }
    }
    preferenceScore = prefChecks > 0 ? (prefHits / prefChecks) * 100 : 85;

    // Weighted Score: Skills 40%, Experience 25%, Projects/Talent 15%, Education/Marks 10%, Preferences 10%
    let rawScore =
      skillScore * 0.40 +
      expScore * 0.25 +
      projectScore * 0.15 +
      eduScore * 0.10 +
      preferenceScore * 0.10;

    // Enforce strict cap if mandatory experience requirement is NOT met
    if (!meetsMandatoryExperience) {
      rawScore = Math.min(rawScore, 44);
    }

    const overallScore = Math.min(98, Math.max(20, Math.round(rawScore)));

    let tier = 'Good Fit';
    if (!meetsMandatoryExperience) tier = 'Experience Gap';
    else if (overallScore >= 85) tier = 'Strong Match';
    else if (overallScore >= 70) tier = 'Recommended Match';
    else if (overallScore >= 55) tier = 'Skill Stretch';
    else tier = 'Low Match';

    const explanationParts = [];
    if (matchedSkills.length > 0) {
      explanationParts.push(`Matches ${matchedSkills.length}/${requiredSkills.length || 1} core skills (${matchedSkills.slice(0, 4).join(', ')})`);
    }
    if (projectCount > 0) {
      explanationParts.push(`Backed by ${projectCount} project${projectCount > 1 ? 's' : ''}${certCount > 0 ? ` and ${certCount} certification(s)` : ''}`);
    }
    if (!meetsMandatoryExperience) {
      explanationParts.push(`Requires ${job.experienceLevel} experience`);
    } else if (job.isRemote) {
      explanationParts.push('Supports remote work');
    }

    return {
      matchScore: overallScore,
      eligible: meetsMandatoryExperience,
      tier,
      explanation: explanationParts.join('. ') + (explanationParts.length ? '.' : ''),
      matchedSkills,
      missingSkills,
      missingRequirements,
      breakdown: {
        skills: Math.round(skillScore),
        experience: Math.round(expScore),
        projectsAndTalent: Math.round(projectScore),
        education: Math.round(eduScore),
        preferences: Math.round(preferenceScore)
      }
    };
  }
}
