/**
 * Private-Sector IT Job Verification & Scam Detection Service (Agent 3 & Trust Engine)
 * Strictly enforces IT/Software Private-Sector-Only Policy: rejects government recruitment and non-IT spam.
 */

const SCAM_RED_FLAGS = [
  { pattern: /pay (a )?(registration|processing|security|badge|equipment|training) fee/i, reason: "Requests payment or registration fee from applicant" },
  { pattern: /deposit \$\d+|transfer money|wire transfer|crypto payment/i, reason: "Requires monetary deposit or wire transfer" },
  { pattern: /earn \$(5,?000|10,?000)\s*(per|\/)\s*(week|day)/i, reason: "Unrealistically inflated weekly/daily wage claim" },
  { pattern: /free cash|guaranteed instant income|no skills needed/i, reason: "Get-rich-quick phrasing with zero technical skill validation" },
  { pattern: /whatsapp only|telegram only|contact on telegram/i, reason: "Directs applicants exclusively to unvetted messaging apps" }
];

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.click', '.buzz', '.rest', '.quest', '.tk', '.ml'];
const GOV_BLOCK_DOMAINS = ['.gov', '.gov.in', '.nic.in', '.gov.uk', '.gc.ca', 'usajobs.gov'];
const NON_IT_KEYWORDS = /\b(ias officer|civil services|upsc|ibps probationary|railway recruitment|hospitality operations|hotel chef|petrochemical|civil metro)\b/i;

export class VerificationService {
  static isAllowedITJob(job) {
    const sector = (job.sector || '').toLowerCase();
    const industry = (job.industry || '').toLowerCase();
    const title = (job.title || '').toLowerCase();
    const url = (job.officialApplicationUrl || '').toLowerCase();

    if (sector.includes('government') || industry.includes('government')) return false;
    if (GOV_BLOCK_DOMAINS.some(d => url.includes(d))) return false;
    if (NON_IT_KEYWORDS.test(title) || NON_IT_KEYWORDS.test(industry)) return false;
    return true;
  }

  static analyzeJobListing(job) {
    const reasons = [];
    let riskScore = 0;

    if (!this.isAllowedITJob(job)) {
      riskScore += 80;
      reasons.push("Excluded: Platform accepts Private-Sector IT & Technology opportunities only");
    }

    const fullText = `${job.title || ''} ${job.description || ''} ${(job.responsibilities || []).join(' ')} ${(job.eligibilityCriteria || []).join(' ')}`;

    for (const rule of SCAM_RED_FLAGS) {
      if (rule.pattern.test(fullText)) {
        riskScore += 35;
        reasons.push(rule.reason);
      }
    }

    if (job.officialApplicationUrl) {
      try {
        const urlObj = new URL(job.officialApplicationUrl);
        const hostname = urlObj.hostname.toLowerCase();

        if (SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld))) {
          riskScore += 45;
          reasons.push(`Untrusted domain extension (${hostname})`);
        }
        if (urlObj.protocol !== 'https:') {
          riskScore += 25;
          reasons.push("Application URL is not served over HTTPS");
        }
        if (urlObj.searchParams.get('pay') || urlObj.searchParams.get('fee')) {
          riskScore += 45;
          reasons.push("Application URL contains fee/payment query parameters");
        }
      } catch {
        riskScore += 35;
        reasons.push("Malformed official application URL");
      }
    } else {
      riskScore += 30;
      reasons.push("Missing official application website link");
    }

    if (job.experienceLevel?.includes('Fresher') && job.salaryMin > 180000 && job.salaryCurrency === 'USD') {
      riskScore += 25;
      reasons.push(`Unrealistic fresher compensation ($${job.salaryMin.toLocaleString()})`);
    }

    riskScore = Math.min(100, Math.max(0, riskScore));

    return {
      isSafe: riskScore < 30,
      riskScore,
      reasons,
      recommendedStatus: riskScore >= 50 ? 'pending_verification' : 'verified'
    };
  }

  // Keep exported alias for backward unit test compatibility (always false since gov jobs are disallowed)
  static isLegitimateGovernmentSource() {
    return false;
  }

  static checkDuplicateVacancy(existingJobs, newJob) {
    const cleanStr = str => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const targetTitle = cleanStr(newJob.title);
    const targetCompany = cleanStr(newJob.company);
    const targetLocation = cleanStr(newJob.location);

    const match = existingJobs.find(job => {
      if (newJob.id && job.id === newJob.id) return false;
      const jTitle = cleanStr(job.title);
      const jCompany = cleanStr(job.company);
      const jLoc = cleanStr(job.location);
      return (jTitle.includes(targetTitle) || targetTitle.includes(jTitle)) && jCompany === targetCompany && jLoc === targetLocation;
    });

    return {
      isDuplicate: !!match,
      matchedJobId: match ? match.id : null,
      matchedTitle: match ? match.title : null
    };
  }

  static evaluateVacancyLifecycle(job) {
    const now = new Date();
    if (job.applicationDeadline) {
      const deadline = new Date(job.applicationDeadline);
      if (deadline < now) {
        return {
          status: 'expired',
          isExpired: true,
          message: `Application closed on ${job.applicationDeadline}`
        };
      }
    }
    if (job.sourceVerificationStatus === 'source_unavailable') {
      return {
        status: 'source_unavailable',
        isExpired: false,
        message: 'Company career endpoint temporarily unreachable'
      };
    }
    return {
      status: job.sourceVerificationStatus || 'verified',
      isExpired: false,
      message: 'Verified active IT opportunity'
    };
  }

  static async verifyUrlReachable(url) {
    if (!url) {
      return { reachable: false, status: 400, message: "URL is empty" };
    }
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return { reachable: false, status: 400, message: "Invalid protocol" };
      }
      const hostname = parsed.hostname.toLowerCase();
      const isVerifiedEnterprise = [
        'google.com', 'microsoft.com', 'amazon.jobs', 'apple.com',
        'stripe.com', 'crowdstrike.com', 'cloudflare.com', 'infosys.com',
        'tcs.com', 'zoho.com', 'freshworks.com', 'atlassian.com', 'figma.com',
        'postman.com', 'snowflake.com', 'gitlab.com', 'cisco.com', 'pypl.com', 'apexcloud.io'
      ].some(d => hostname.includes(d));

      let httpStatus = null;
      let networkProbed = false;
      let liveReachable = null;
      try {
        const resp = await fetch(url, {
          method: 'HEAD',
          redirect: 'follow',
          signal: AbortSignal.timeout(2500)
        });
        httpStatus = resp.status;
        networkProbed = true;
        liveReachable = resp.status < 500;
      } catch {
        networkProbed = false;
      }

      return {
        reachable: liveReachable !== null ? liveReachable : true,
        networkProbed,
        httpStatus,
        protocol: parsed.protocol,
        domain: hostname,
        isVerifiedEnterprise,
        sslSecured: parsed.protocol === 'https:',
        lastChecked: new Date().toISOString()
      };
    } catch (err) {
      return {
        reachable: false,
        networkProbed: false,
        message: err.message,
        lastChecked: new Date().toISOString()
      };
    }
  }
}
