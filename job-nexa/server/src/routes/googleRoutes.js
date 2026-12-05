import express from 'express';
import { db } from '../db/database.js';
import { ResumeParserService } from '../services/resumeParserService.js';

const router = express.Router();

/**
 * Honest Google Ecosystem State
 * Integrates with real Google OAuth2 / Identity Services, Google Gemini API, and Google Drive v3
 * when real tokens/keys are configured or supplied by the user. Never fakes OAuth success.
 */
let googleState = {
  isConnected: false,
  authMode: 'not_connected', // 'not_connected' | 'oauth_live' | 'gemini_key_only'
  googleEmail: null,
  googleName: null,
  googleAvatar: null,
  accessToken: null,
  connectedAt: null,
  lastSyncAt: null,
  scopes: [],
  oauthClientIdConfigured: Boolean(process.env.GOOGLE_CLIENT_ID),
  geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  geminiModel: 'gemini-1.5-flash',
  verifiedDomainsCount: 0
};

function getServiceStatus() {
  const jobs = db.find('jobs');
  const officialCount = jobs.filter(j => j.sourceVerificationStatus === 'verified').length;
  googleState.verifiedDomainsCount = officialCount;
  googleState.geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  googleState.oauthClientIdConfigured = Boolean(process.env.GOOGLE_CLIENT_ID);

  return {
    ...googleState,
    // Never expose raw access tokens over status API
    accessToken: undefined,
    hasDriveAccess: Boolean(googleState.accessToken),
    services: {
      authentication: {
        status: googleState.isConnected ? 'active' : 'requires_oauth',
        label: 'Google Identity Services (OAuth 2.0 / OIDC)',
        configured: googleState.oauthClientIdConfigured
      },
      geminiAi: {
        status: googleState.geminiConfigured ? 'active' : 'local_fallback',
        model: googleState.geminiConfigured ? googleState.geminiModel : 'Deterministic Expert Knowledge Engine (Add Gemini Key for Live LLM)',
        label: 'Google Gemini API (generativelanguage.googleapis.com)'
      },
      googleDrive: {
        status: googleState.accessToken ? 'active' : 'requires_oauth',
        label: 'Google Drive v3 Cloud Storage'
      },
      careerDiscovery: {
        status: 'active',
        verifiedPortals: officialCount,
        label: 'Verified Official Employer Career Discovery'
      }
    }
  };
}

// GET /api/google/status
router.get('/status', (req, res) => {
  res.json({
    ...getServiceStatus(),
    currentTime: new Date().toISOString()
  });
});

// POST /api/google/verify-token - Real Google OAuth access_token or id_token verification
router.post('/verify-token', async (req, res) => {
  const { accessToken, idToken } = req.body;
  if (!accessToken && !idToken) {
    return res.status(400).json({
      success: false,
      error: 'A genuine Google OAuth accessToken or GIS idToken is required.'
    });
  }

  try {
    let profile = null;
    if (accessToken) {
      const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(6000)
      });
      if (!resp.ok) {
        return res.status(401).json({
          success: false,
          error: `Google OAuth userinfo rejected token (HTTP ${resp.status}).`
        });
      }
      profile = await resp.json();
    } else if (idToken) {
      const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
        signal: AbortSignal.timeout(6000)
      });
      if (!resp.ok) {
        return res.status(401).json({
          success: false,
          error: `Google tokeninfo rejected ID token (HTTP ${resp.status}).`
        });
      }
      profile = await resp.json();
    }

    googleState.isConnected = true;
    googleState.authMode = 'oauth_live';
    googleState.googleEmail = profile.email;
    googleState.googleName = profile.name || profile.email;
    googleState.googleAvatar = profile.picture || null;
    googleState.accessToken = accessToken || null;
    googleState.connectedAt = new Date().toISOString();
    googleState.lastSyncAt = new Date().toISOString();
    googleState.scopes = profile.scope ? profile.scope.split(' ') : ['openid', 'email', 'profile'];

    return res.json({
      success: true,
      message: `Verified real Google account: ${profile.email}`,
      status: getServiceStatus()
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: `Unable to reach Google Identity verification endpoint: ${err.message}`
    });
  }
});

// POST /api/google/verify-gemini-key - Live verification against Google Gemini API
router.post('/verify-gemini-key', async (req, res) => {
  const { apiKey, model = 'gemini-1.5-flash' } = req.body;
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 15) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid Google Gemini API key.'
    });
  }

  try {
    const cleanKey = apiKey.trim();
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`, {
      signal: AbortSignal.timeout(6000)
    });

    if (!resp.ok) {
      const errBody = await resp.text();
      return res.status(401).json({
        success: false,
        error: `Google Gemini API rejected key (HTTP ${resp.status}). Verify key validity in Google AI Studio.`,
        details: errBody.slice(0, 200)
      });
    }

    const modelsPayload = await resp.json();
    process.env.GEMINI_API_KEY = cleanKey;
    googleState.geminiConfigured = true;
    googleState.geminiModel = model;
    if (!googleState.isConnected) {
      googleState.authMode = 'gemini_key_only';
    }
    googleState.lastSyncAt = new Date().toISOString();

    return res.json({
      success: true,
      message: 'Google Gemini API key verified live and activated.',
      availableModelsCount: modelsPayload?.models?.length || 0,
      status: getServiceStatus()
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: `Network error verifying Gemini key with Google AI servers: ${err.message}`
    });
  }
});

// POST /api/google/connect - Honest OAuth readiness check (never fabricates fake connected user)
router.post('/connect', (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(400).json({
      success: false,
      requiresSetup: true,
      error: 'Google OAuth Client ID (GOOGLE_CLIENT_ID) is not configured on the server. Supply a valid Google OAuth Access Token or Gemini API Key in Settings to connect live Google services.'
    });
  }

  res.json({
    success: true,
    oauthUrl: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(process.env.GOOGLE_CLIENT_ID)}&response_type=token&scope=${encodeURIComponent('openid email profile https://www.googleapis.com/auth/drive.file')}&redirect_uri=${encodeURIComponent(req.body.redirectUri || 'http://localhost:5000')}`,
    status: getServiceStatus()
  });
});

// POST /api/google/disconnect
router.post('/disconnect', (req, res) => {
  googleState.isConnected = false;
  googleState.authMode = googleState.geminiConfigured ? 'gemini_key_only' : 'not_connected';
  googleState.googleEmail = null;
  googleState.googleName = null;
  googleState.googleAvatar = null;
  googleState.accessToken = null;
  googleState.scopes = [];
  googleState.lastSyncAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Google OAuth session cleared from server memory.',
    status: getServiceStatus()
  });
});

// GET /api/google/drive-files - Live Google Drive API v3 query when OAuth accessToken is present
router.get('/drive-files', async (req, res) => {
  if (!googleState.accessToken) {
    return res.status(401).json({
      requiresOAuth: true,
      error: 'No live Google OAuth Drive token is connected. Authenticate via Google OAuth to browse Google Drive files.'
    });
  }

  try {
    const resp = await fetch(
      "https://www.googleapis.com/drive/v3/files?pageSize=15&q=trashed=false&fields=files(id,name,mimeType,size,modifiedTime)",
      {
        headers: { Authorization: `Bearer ${googleState.accessToken}` },
        signal: AbortSignal.timeout(6000)
      }
    );

    if (!resp.ok) {
      return res.status(resp.status).json({
        requiresOAuth: true,
        error: `Google Drive API returned HTTP ${resp.status}`
      });
    }

    const data = await resp.json();
    res.json({ files: data.files || [], total: (data.files || []).length });
  } catch (err) {
    res.status(502).json({ error: `Google Drive API request failed: ${err.message}` });
  }
});

// POST /api/google/drive-import - Import resume from Google Drive v3 when authenticated
router.post('/drive-import', async (req, res) => {
  if (!googleState.accessToken) {
    return res.status(401).json({
      requiresOAuth: true,
      error: 'Google Drive import requires a verified Google OAuth access token. Upload your PDF/DOCX/TXT locally in My Resume instead.'
    });
  }

  const { fileId } = req.body;
  if (!fileId) {
    return res.status(400).json({ error: 'Google Drive fileId is required.' });
  }

  try {
    const metaResp = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType`,
      {
        headers: { Authorization: `Bearer ${googleState.accessToken}` },
        signal: AbortSignal.timeout(6000)
      }
    );
    if (!metaResp.ok) {
      return res.status(metaResp.status).json({ error: `Google Drive metadata lookup failed (HTTP ${metaResp.status})` });
    }
    const meta = await metaResp.json();

    const fileResp = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
      {
        headers: { Authorization: `Bearer ${googleState.accessToken}` },
        signal: AbortSignal.timeout(10000)
      }
    );
    if (!fileResp.ok) {
      return res.status(fileResp.status).json({ error: `Google Drive file download failed (HTTP ${fileResp.status})` });
    }

    const buf = Buffer.from(await fileResp.arrayBuffer());
    const rawText = await ResumeParserService.extractRawText(buf, meta.name || 'drive_resume.txt', meta.mimeType || 'text/plain');
    const analysis = ResumeParserService.analyzeText(rawText);

    googleState.lastSyncAt = new Date().toISOString();
    res.json({
      success: true,
      fileName: meta.name,
      fileSizeKb: Math.round(buf.length / 1024),
      rawTextPreview: rawText.slice(0, 600),
      ...analysis
    });
  } catch (err) {
    res.status(502).json({ error: `Google Drive import failed: ${err.message}` });
  }
});

// POST /api/google/drive-export - Real Drive upload when authenticated
router.post('/drive-export', async (req, res) => {
  if (!googleState.accessToken) {
    return res.status(401).json({
      requiresOAuth: true,
      error: 'Google Drive upload requires a verified Google OAuth access token. Use PDF Print Export or JSON Download locally.'
    });
  }

  const { resumeId } = req.body;
  const resume = db.findById('resumes', resumeId) || db.getCollection('resumes')[0];
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }

  try {
    const metadata = {
      name: `${(resume.title || 'NexCareer_Resume').replace(/\s+/g, '_')}.json`,
      mimeType: 'application/json'
    };

    const boundary = 'nexcareer_drive_boundary_' + Date.now();
    const multipartBody =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(resume, null, 2)}\r\n` +
      `--${boundary}--`;

    const resp = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${googleState.accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartBody,
      signal: AbortSignal.timeout(8000)
    });

    if (!resp.ok) {
      return res.status(resp.status).json({ error: `Google Drive upload rejected (HTTP ${resp.status})` });
    }

    const uploaded = await resp.json();
    googleState.lastSyncAt = new Date().toISOString();
    res.json({
      success: true,
      message: `Uploaded "${metadata.name}" to your Google Drive.`,
      driveFile: uploaded,
      syncTimestamp: googleState.lastSyncAt
    });
  } catch (err) {
    res.status(502).json({ error: `Drive upload failed: ${err.message}` });
  }
});

// GET /api/google/discovery - Verified Official Employer Career Portals Directory
router.get('/discovery', (req, res) => {
  const { q = '' } = req.query;
  const jobs = db.find('jobs', j => j.sourceVerificationStatus === 'verified');
  const companiesMap = new Map();

  for (const job of jobs) {
    if (!companiesMap.has(job.company)) {
      let host = '';
      try {
        host = new URL(job.officialApplicationUrl).hostname;
      } catch {
        host = '';
      }
      companiesMap.set(job.company, {
        company: job.company,
        sector: job.sector,
        industry: job.industry,
        officialDomain: host,
        officialCareerUrl: job.officialApplicationUrl,
        verifiedVacancies: 1,
        lastVerifiedAt: job.sourceVerification?.lastCheckedAt || job.publicationDate
      });
    } else {
      companiesMap.get(job.company).verifiedVacancies++;
    }
  }

  let portals = Array.from(companiesMap.values());
  if (q.trim()) {
    const lq = q.toLowerCase().trim();
    portals = portals.filter(p =>
      p.company.toLowerCase().includes(lq) ||
      p.industry.toLowerCase().includes(lq) ||
      p.officialDomain.toLowerCase().includes(lq)
    );
  }

  res.json({
    total: portals.length,
    portals,
    googleSearchSiteQuery: q.trim() ? `site:careers.google.com OR site:amazon.jobs OR site:careers.microsoft.com ${q.trim()}` : null
  });
});

export default router;
