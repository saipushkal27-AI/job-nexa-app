import express from 'express';
import crypto from 'crypto';
import { AsyncLocalStorage } from 'async_hooks';
import { db } from '../db/database.js';

const router = express.Router();

// Ephemeral fallback secret in dev/test; override via SESSION_SECRET in production
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'nexcareer_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const authContext = new AsyncLocalStorage();
const passwordResetTokens = new Map(); // email -> { tokenHash, expiresAt }

// Default demo fallback for non-strict environments
let currentActiveUserId = 'user_cand_1';

function isDemoSwitchAllowed() {
  return process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SWITCH === 'true';
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function createSessionToken(userId) {
  const payload = Buffer.from(JSON.stringify({
    uid: userId,
    exp: Date.now() + SESSION_TTL_MS
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.uid || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

function extractSessionCookie(cookieHeader = '') {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === SESSION_COOKIE_NAME) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (isProd && process.env.ALLOW_HTTP_COOKIES !== 'true') {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

export function authContextMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = extractSessionCookie(req.headers.cookie);
  const tokenUserId = verifySessionToken(bearer || cookieToken);
  const resolvedUser = tokenUserId ? db.findById('users', tokenUserId) : null;

  const store = {
    userId: resolvedUser ? resolvedUser.id : (isDemoSwitchAllowed() ? currentActiveUserId : null),
    authenticated: Boolean(resolvedUser)
  };
  req.authUserId = store.userId;
  req.isAuthenticated = store.authenticated;
  authContext.run(store, () => next());
}

export function getActiveUserId() {
  const store = authContext.getStore();
  if (store && store.userId) return store.userId;
  return currentActiveUserId;
}

export function isRequestAuthenticated() {
  const store = authContext.getStore();
  return Boolean(store?.authenticated);
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, ...safe } = user;
  return safe;
}

// GET /api/auth/current-user
router.get('/current-user', (req, res) => {
  const activeId = getActiveUserId();
  const user = activeId ? db.findById('users', activeId) : null;
  if (!user) {
    return res.status(401).json({
      authenticated: false,
      user: null,
      company: null,
      availableDemoUsers: []
    });
  }

  let company = null;
  if (user.role === 'recruiter' && user.companyId) {
    company = db.findById('companies', user.companyId);
  }

  res.json({
    authenticated: isRequestAuthenticated(),
    demoModeEnabled: isDemoSwitchAllowed(),
    user: sanitizeUser(user),
    company,
    availableDemoUsers: isDemoSwitchAllowed() ? db.find('users').map(sanitizeUser) : []
  });
});

// POST /api/auth/switch-user (restricted to dev/demo environments)
router.post('/switch-user', (req, res) => {
  if (!isDemoSwitchAllowed()) {
    return res.status(403).json({
      error: 'Demo account switching is disabled in production. Please sign in with your credentials.'
    });
  }

  const { userId } = req.body;
  const user = db.findById('users', userId);
  if (!user) {
    return res.status(404).json({ error: 'Target user not found' });
  }

  currentActiveUserId = userId;
  const token = createSessionToken(user.id);
  setSessionCookie(res, token);

  let company = null;
  if (user.role === 'recruiter' && user.companyId) {
    company = db.findById('companies', user.companyId);
  }

  res.json({
    message: `Switched user to ${user.name}`,
    user: sanitizeUser(user),
    company,
    token
  });
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email, password, role, headline } = req.body;
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Valid full name (min 2 characters) is required' });
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }
  if (password !== undefined && String(password).length > 0 && String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long' });
  }
  if (process.env.NODE_ENV === 'production' && (!password || String(password).length < 8)) {
    return res.status(400).json({ error: 'Password (min 8 characters) is required in production' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.findOne('users', u => (u.email || '').toLowerCase() === normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  // Prevent privilege escalation: only jobseeker or recruiter roles permitted on public signup
  const safeRole = role === 'recruiter' ? 'recruiter' : 'jobseeker';
  const creds = password ? hashPassword(password) : { salt: null, hash: null };

  const newUser = db.insert('users', {
    name: name.trim(),
    email: normalizedEmail,
    role: safeRole,
    passwordSalt: creds.salt,
    passwordHash: creds.hash,
    headline: (headline && String(headline).trim()) || (safeRole === 'recruiter' ? 'IT Talent Acquisition Partner' : 'IT & Software Candidate'),
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    skills: { technical: [], soft: ['Communication'] },
    experienceYears: 0,
    resumeUploadStatus: 'not_uploaded',
    resumeAnalysisStatus: 'pending'
  });

  currentActiveUserId = newUser.id;
  const token = createSessionToken(newUser.id);
  setSessionCookie(res, token);

  res.status(201).json({
    authenticated: true,
    user: sanitizeUser(newUser),
    token
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = db.findOne('users', u => (u.email || '').toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Verify scrypt hash if user has a passwordHash; in dev/demo, allow configured SEED_DEMO_PASSWORD for unhashed seed accounts
  let valid = false;
  if (user.passwordHash && user.passwordSalt) {
    valid = verifyPassword(password, user.passwordSalt, user.passwordHash);
  } else if (isDemoSwitchAllowed() && password === (process.env.SEED_DEMO_PASSWORD || 'DemoPass!2026')) {
    valid = true;
  }

  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  currentActiveUserId = user.id;
  const token = createSessionToken(user.id);
  setSessionCookie(res, token);

  let company = null;
  if (user.role === 'recruiter' && user.companyId) {
    company = db.findById('companies', user.companyId);
  }

  res.json({
    authenticated: true,
    message: `Signed in as ${user.name}`,
    user: sanitizeUser(user),
    company,
    token
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  currentActiveUserId = isDemoSwitchAllowed() ? 'user_cand_1' : null;
  res.json({ success: true, message: 'Signed out cleanly.' });
});

// POST /api/auth/forgot-password - Request time-limited password recovery token
router.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid account email address.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.findByIndex('users', 'email', normalizedEmail)[0] ||
    db.findOne('users', u => (u.email || '').toLowerCase() === normalizedEmail);

  const smtpConfigured = Boolean(process.env.SMTP_HOST);

  // Return uniform non-enumerating response in strict production without SMTP
  if (!user) {
    return res.json({
      success: true,
      emailProviderConfigured: smtpConfigured,
      message: smtpConfigured
        ? 'If an account matches this email, recovery instructions have been dispatched.'
        : 'Email delivery provider (SMTP_HOST) is not configured in this environment.'
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  passwordResetTokens.set(normalizedEmail, {
    tokenHash,
    expiresAt: Date.now() + RESET_TTL_MS
  });

  if (!smtpConfigured && !isDemoSwitchAllowed()) {
    return res.status(503).json({
      error: 'Email delivery service (SMTP_HOST) is not configured yet. Contact support to recover account access.',
      emailProviderConfigured: false
    });
  }

  res.json({
    success: true,
    emailProviderConfigured: smtpConfigured,
    expiresInMinutes: 15,
    // Reset token surfaced only in local dev/demo when no SMTP gateway is connected
    ...(isDemoSwitchAllowed() && !smtpConfigured ? { devResetToken: rawToken } : {}),
    message: smtpConfigured
      ? 'Password reset instructions sent to your email address.'
      : 'Local dev recovery token generated (valid for 15 minutes). Configure SMTP_HOST in production for email delivery.'
  });
});

// POST /api/auth/reset-password - Complete password reset using single-use token
router.post('/reset-password', (req, res) => {
  const { email, resetToken, newPassword } = req.body || {};
  if (!email || !resetToken || !newPassword) {
    return res.status(400).json({ error: 'Email, recovery token, and new password are required.' });
  }
  if (String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const record = passwordResetTokens.get(normalizedEmail);
  const suppliedHash = crypto.createHash('sha256').update(String(resetToken).trim()).digest('hex');

  if (!record || Date.now() > record.expiresAt) {
    passwordResetTokens.delete(normalizedEmail);
    return res.status(400).json({ error: 'Recovery token is invalid or has expired.' });
  }

  const expectedBuf = Buffer.from(record.tokenHash, 'hex');
  const actualBuf = Buffer.from(suppliedHash, 'hex');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return res.status(400).json({ error: 'Recovery token is invalid or has expired.' });
  }

  const user = db.findOne('users', u => (u.email || '').toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const { salt, hash } = hashPassword(newPassword);
  db.update('users', user.id, { passwordSalt: salt, passwordHash: hash });
  passwordResetTokens.delete(normalizedEmail);

  res.json({ success: true, message: 'Password updated successfully. You can now sign in with your new password.' });
});

// GET /api/auth/export-data - GDPR-style complete personal data export
router.get('/export-data', (req, res) => {
  const activeId = getActiveUserId();
  if (!activeId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const user = db.findById('users', activeId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    exportedAt: new Date().toISOString(),
    account: sanitizeUser(user),
    resumes: db.findByIndex('resumes', 'userId', activeId),
    applications: db.findByIndex('applications', 'candidateId', activeId),
    savedJobs: db.findByIndex('savedJobs', 'userId', activeId),
    notifications: db.findByIndex('notifications', 'userId', activeId),
    atsAnalyses: db.findByIndex('atsAnalyses', 'userId', activeId),
    mockInterviews: db.findByIndex('mockInterviews', 'userId', activeId)
  });
});

// DELETE /api/auth/account - Delete authenticated user account and cascade personal records
router.delete('/account', (req, res) => {
  const activeId = getActiveUserId();
  if (!activeId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const user = db.findById('users', activeId);
  if (!user) {
    return res.status(404).json({ error: 'Account not found' });
  }

  // Guard built-in seeded demo accounts unless explicitly confirmed, and verify password for password-protected users
  const isBuiltInSeed = ['user_cand_1', 'user_cand_2', 'user_rec_1'].includes(user.id);
  if (isBuiltInSeed) {
    return res.status(400).json({
      error: 'Shared built-in demo accounts cannot be deleted. Register a personal account to test deletion.'
    });
  }

  const { password } = req.body || {};
  if (user.passwordHash && user.passwordSalt) {
    if (!password || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      return res.status(403).json({ error: 'Incorrect password confirmation.' });
    }
  }

  // Cascade deletion of personal data collections
  for (const r of [...db.findByIndex('resumes', 'userId', activeId)]) db.delete('resumes', r.id);
  for (const a of [...db.findByIndex('applications', 'candidateId', activeId)]) db.delete('applications', a.id);
  for (const s of [...db.findByIndex('savedJobs', 'userId', activeId)]) db.delete('savedJobs', s.id);
  for (const n of [...db.findByIndex('notifications', 'userId', activeId)]) db.delete('notifications', n.id);
  for (const x of [...db.findByIndex('atsAnalyses', 'userId', activeId)]) db.delete('atsAnalyses', x.id);
  for (const m of [...db.findByIndex('mockInterviews', 'userId', activeId)]) db.delete('mockInterviews', m.id);

  db.delete('users', activeId);
  clearSessionCookie(res);
  currentActiveUserId = isDemoSwitchAllowed() ? 'user_cand_1' : null;

  res.json({ success: true, message: 'Your account and associated personal records have been permanently deleted.' });
});

// PUT /api/auth/profile (strict field allowlist prevents mass-assignment / role escalation)
router.put('/profile', (req, res) => {
  const activeId = getActiveUserId();
  if (!activeId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const ALLOWED_PROFILE_FIELDS = [
    'name', 'headline', 'location', 'targetSalary', 'experienceYears',
    'academic', 'educationLevel', 'skills', 'bio', 'linkedin', 'github',
    'portfolio', 'phone'
  ];

  const sanitizedUpdates = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
      sanitizedUpdates[field] = req.body[field];
    }
  }

  if (sanitizedUpdates.experienceYears !== undefined) {
    const num = Number(sanitizedUpdates.experienceYears);
    if (!Number.isFinite(num) || num < 0 || num > 60) {
      return res.status(400).json({ error: 'experienceYears must be between 0 and 60' });
    }
    sanitizedUpdates.experienceYears = num;
  }

  const updatedUser = db.update('users', activeId, sanitizedUpdates);
  if (!updatedUser) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user: sanitizeUser(updatedUser) });
});

export default router;
