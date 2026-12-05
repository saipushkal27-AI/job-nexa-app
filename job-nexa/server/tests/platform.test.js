import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/server.js';
import { db } from '../src/db/database.js';
import { VerificationService } from '../src/services/verificationService.js';
import { MatchingService } from '../src/services/matchingService.js';
import { apiCache } from '../src/middleware/performance.js';
import { queueService } from '../src/services/queueService.js';
import { CircuitBreaker } from '../src/services/resilience.js';
import { redactSensitive } from '../src/utils/logger.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

// --- UNIT TESTS ---

test('Unit: VerificationService flags advance-fee and untrusted TLD scams', () => {
  const scamJob = {
    title: 'Instant Data Entry',
    description: 'Pay a registration fee of $50 via Telegram only for guaranteed instant income.',
    officialApplicationUrl: 'http://quick-cash-jobs.xyz/apply?fee=50'
  };
  const result = VerificationService.analyzeJobListing(scamJob);
  assert.equal(result.isSafe, false);
  assert.ok(result.riskScore >= 60, `Expected high risk score, got ${result.riskScore}`);
  assert.ok(result.reasons.length >= 3);
});

test('Unit: VerificationService passes verified HTTPS official job listing', () => {
  const realJob = {
    title: 'Software Engineer',
    description: 'Build distributed cloud systems using TypeScript and Kubernetes.',
    officialApplicationUrl: 'https://careers.google.com/jobs/results/12345'
  };
  const result = VerificationService.analyzeJobListing(realJob);
  assert.equal(result.isSafe, true);
  assert.equal(result.riskScore, 0);
});

test('Unit: Government jobs are permanently blocked and only private-sector IT jobs are permitted', () => {
  assert.equal(VerificationService.isLegitimateGovernmentSource('https://www.isro.gov.in/Careers.html'), false);
  assert.equal(VerificationService.isLegitimateGovernmentSource('https://usajobs.gov/Search'), false);
  assert.equal(VerificationService.isLegitimateGovernmentSource('https://fake-gov-portal.xyz'), false);

  assert.equal(VerificationService.isAllowedITJob({
    title: 'Software Engineer Intern',
    sector: 'Private IT',
    industry: 'Cloud Software',
    description: 'Build Python microservices and React UIs.',
    officialApplicationUrl: 'https://careers.google.com/jobs/123'
  }), true);

  assert.equal(VerificationService.isAllowedITJob({
    title: 'Civil Clerk Officer',
    sector: 'Government',
    industry: 'Public Administration',
    description: 'Government civil service vacancy.',
    officialApplicationUrl: 'https://ssc.gov.in/apply'
  }), false);
});

test('Unit: MatchingService enforces senior experience gating for freshers', () => {
  const fresher = {
    skills: { technical: ['React', 'Node.js', 'AWS'] },
    experienceYears: 0,
    academic: { cgpa: '8.4 / 10', degree: 'B.Tech', branch: 'CSE', backlogs: '0' },
    projects: [{ name: 'AI Scanner', tech: 'Python' }],
    location: 'Bengaluru'
  };
  const seniorJob = {
    title: 'Senior Full-Stack Architect',
    requiredSkills: ['React', 'Node.js', 'AWS'],
    experienceLevel: 'Senior (5+ yrs)',
    isRemote: true
  };
  const match = MatchingService.computeMatch(fresher, seniorJob);
  assert.equal(match.eligible, false);
  assert.ok(match.matchScore <= 44);
  assert.ok(match.missingRequirements.length >= 1);
});

test('Unit: MatchingService computes bounded compatibility breakdown', () => {
  const candidate = {
    skills: { technical: ['React', 'Node.js', 'TypeScript'] },
    experienceYears: 5,
    location: 'Remote',
    headline: 'Senior Full-Stack Engineer'
  };
  const job = {
    title: 'Senior Full-Stack Engineer',
    requiredSkills: ['React', 'Node.js', 'AWS'],
    experienceLevel: 'Senior (5+ yrs)',
    isRemote: true
  };
  const match = MatchingService.computeMatch(candidate, job);
  assert.ok(match.matchScore >= 0 && match.matchScore <= 100);
  assert.ok(match.breakdown);
});

test('Unit: Database pagination and O(1) indexed lookup', () => {
  const page1 = db.findPaginated('jobs', { page: 1, limit: 5 });
  assert.equal(page1.items.length, 5);
  assert.ok(page1.total >= 20);
  const firstId = page1.items[0].id;
  const found = db.findById('jobs', firstId);
  assert.equal(found.id, firstId);
});

test('Unit: API TTL Cache hits, misses, and prefix invalidation', () => {
  apiCache.clear();
  apiCache.set('jobs:test:1', { ok: true }, 5000);
  assert.deepEqual(apiCache.get('jobs:test:1'), { ok: true });
  apiCache.invalidatePrefix('jobs:');
  assert.equal(apiCache.get('jobs:test:1'), null);
});

// --- INTEGRATION & SECURITY TESTS ---

test('API: GET /api/health and security headers', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('API: GET /api/jobs returns IT-only jobs with pagination and caching', async () => {
  apiCache.clear();
  const r1 = await fetch(`${baseUrl}/api/jobs?page=1&limit=10`);
  assert.equal(r1.status, 200);
  assert.equal(r1.headers.get('x-cache'), 'MISS');
  const d1 = await r1.json();
  assert.equal(d1.jobs.length, 10);
  assert.ok(d1.totalPages >= 2);
  assert.equal(d1.jobs.some(j => /gov/i.test(j.sector || '')), false);

  const r2 = await fetch(`${baseUrl}/api/jobs?page=1&limit=10`);
  assert.equal(r2.headers.get('x-cache'), 'HIT');
});

test('API: Google OAuth & Drive endpoints behave honestly when unauthenticated', async () => {
  const statusRes = await fetch(`${baseUrl}/api/google/status`);
  assert.equal(statusRes.status, 200);
  const statusData = await statusRes.json();
  assert.equal(statusData.isConnected, false);

  const driveRes = await fetch(`${baseUrl}/api/google/drive-files`);
  assert.equal(driveRes.status, 401);
  const driveData = await driveRes.json();
  assert.equal(driveData.requiresOAuth, true);
});

test('API: Trust audit catches unsafe URL and recheck-all verifies active jobs', async () => {
  const scamAudit = await fetch(`${baseUrl}/api/trust/audit-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'http://free-jobs.xyz/pay' })
  });
  const scamBody = await scamAudit.json();
  assert.equal(scamBody.isSafe, false);
  assert.ok(scamBody.riskScore >= 50);

  const recheckRes = await fetch(`${baseUrl}/api/trust/recheck-all`, { method: 'POST' });
  const recheckBody = await recheckRes.json();
  assert.equal(recheckBody.success, true);
  assert.ok(recheckBody.totalAudited >= 20);
});

test('API: Application launch records portal_opened until explicitly confirmed, then cleans up', async () => {
  const jobsRes = await fetch(`${baseUrl}/api/jobs?limit=5`);
  const jobsData = await jobsRes.json();
  const targetJob = jobsData.jobs.find(j => !jobsData.appliedJobIds.includes(j.id));
  assert.ok(targetJob, 'Need at least one unapplied job for test');

  const applyRes = await fetch(`${baseUrl}/api/jobs/${targetJob.id}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmedOnOfficialSite: false, coverLetter: 'Test cover' })
  });
  assert.equal(applyRes.status, 201);
  const applyBody = await applyRes.json();
  assert.equal(applyBody.application.status, 'portal_opened');
  assert.equal(applyBody.requiresExternalConfirmation, true);

  const confirmRes = await fetch(`${baseUrl}/api/jobs/applications/${applyBody.application.id}/confirm`, {
    method: 'PUT'
  });
  assert.equal(confirmRes.status, 200);
  const confirmBody = await confirmRes.json();
  assert.equal(confirmBody.application.status, 'submitted');
  assert.equal(confirmBody.application.confirmedOnOfficialSite, true);

  // Clean up test record from database
  db.delete('applications', applyBody.application.id);
});

test('API: Developer VM sandbox executes JS safely and catches bad syntax', async () => {
  const okRes = await fetch(`${baseUrl}/api/developer/run-sandbox`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'const n = [2, 4, 6].reduce((a, b) => a + b, 0); console.log("sum", n); n;' })
  });
  const okBody = await okRes.json();
  assert.equal(okBody.success, true);
  assert.equal(okBody.result, '12');

  const badRes = await fetch(`${baseUrl}/api/developer/run-sandbox`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'const broken = ;' })
  });
  const badBody = await badRes.json();
  assert.equal(badBody.success, false);
  assert.ok(badBody.error);
});

test('API: Metrics and automated database backup endpoints succeed', async () => {
  const mRes = await fetch(`${baseUrl}/api/metrics`);
  assert.equal(mRes.status, 200);
  const mBody = await mRes.json();
  assert.ok(mBody.server.latencyMs);
  assert.ok(mBody.database.collections.jobs >= 20);

  const bRes = await fetch(`${baseUrl}/api/system/backup`, { method: 'POST' });
  assert.equal(bRes.status, 200);
  const bBody = await bRes.json();
  assert.equal(bBody.success, true);
});

test('API: Resume upload parses TXT honestly without hallucinating missing fields & confirms profile', async () => {
  const sampleResumeText = [
    'Ananya Sharma',
    'ananya.sharma@example.com',
    'B.Tech Computer Science and Engineering',
    'CGPA: 8.7 / 10',
    'Graduation Year: 2026',
    'Skills: Python, SQL, React, Git',
    'Project: AI Smart Queue System using FastAPI and React'
  ].join('\n');

  const form = new FormData();
  form.append('resumeFile', new Blob([sampleResumeText], { type: 'text/plain' }), 'ananya_resume.txt');

  const upRes = await fetch(`${baseUrl}/api/resumes/upload`, { method: 'POST', body: form });
  assert.equal(upRes.status, 200);
  const upBody = await upRes.json();
  assert.equal(upBody.success, true);
  assert.equal(upBody.extracted.personalInfo.email, 'ananya.sharma@example.com');
  assert.ok(upBody.extracted.skills.technical.includes('Python'));
  // Must flag missing phone/GitHub honestly instead of fabricating them
  assert.ok(upBody.missingFields.some(f => /Phone|GitHub/i.test(f)));

  const beforeUser = { ...db.findById('users', 'user_cand_1') };
  const confirmRes = await fetch(`${baseUrl}/api/resumes/confirm-extracted`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Uploaded TXT Resume',
      targetRole: 'Junior Python Developer',
      personalInfo: upBody.extracted.personalInfo,
      academic: upBody.extracted.academic,
      skills: upBody.extracted.skills,
      projects: upBody.extracted.projects
    })
  });
  assert.equal(confirmRes.status, 201);
  const confirmBody = await confirmRes.json();
  assert.equal(confirmBody.success, true);

  // Clean up test resume and restore original demo user
  db.delete('resumes', confirmBody.resume.id);
  if (beforeUser?.id) {
    db.update('users', beforeUser.id, beforeUser);
    if (beforeUser.primaryResumeId) {
      db.update('resumes', beforeUser.primaryResumeId, { isPrimary: true });
    }
  }
});

test('API: 24/7 AI Monitor toggle and Agent 6 Application Assistant endpoints work cleanly', async () => {
  const s1 = await fetch(`${baseUrl}/api/monitor/status`);
  assert.equal(s1.status, 200);
  const d1 = await s1.json();
  assert.ok(Array.isArray(d1.sources) && d1.sources.length >= 5);

  const pauseRes = await fetch(`${baseUrl}/api/monitor/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ active: false })
  });
  assert.equal((await pauseRes.json()).isActive, false);

  const resumeRes = await fetch(`${baseUrl}/api/monitor/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ active: true })
  });
  assert.equal((await resumeRes.json()).isActive, true);

  const jobsData = await (await fetch(`${baseUrl}/api/jobs?limit=3`)).json();
  const assistRes = await fetch(`${baseUrl}/api/monitor/application-assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobId: jobsData.jobs[0].id })
  });
  assert.equal(assistRes.status, 200);
  const assistBody = await assistRes.json();
  assert.ok(assistBody.applicationSteps.length >= 3);
  assert.match(assistBody.authorizationNotice, /never auto-submits/i);
});

test('Security & Auth: Register hashes password, Login verifies scrypt, Profile blocks mass-assignment', async () => {
  const testEmail = `sec_${Date.now()}@example.com`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Security QA',
      email: testEmail,
      password: 'StrongPassword#2026',
      role: 'admin' // Attempt privilege escalation on public register
    })
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.user.role, 'jobseeker', 'Privilege escalation to admin must be prevented');
  assert.equal(regBody.user.passwordHash, undefined, 'Password hash must never leak in API response');
  assert.ok(regBody.token);

  // Wrong password login must fail with 401
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: 'WrongPassword!' })
  });
  assert.equal(badLogin.status, 401);

  // Valid login succeeds
  const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: 'StrongPassword#2026' })
  });
  assert.equal(goodLogin.status, 200);
  const loginBody = await goodLogin.json();

  // Attempt mass-assignment on PUT /api/auth/profile using Bearer token
  const profRes = await fetch(`${baseUrl}/api/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginBody.token}`
    },
    body: JSON.stringify({ location: 'Hyderabad, India', role: 'admin' })
  });
  assert.equal(profRes.status, 200);
  const profBody = await profRes.json();
  assert.equal(profBody.user.location, 'Hyderabad, India');
  assert.equal(profBody.user.role, 'jobseeker', 'PUT /profile must ignore disallowed role changes');

  // Accessing another user's resume (user_cand_1) with new user token must fail with 403
  const cand1Resumes = db.find('resumes', r => r.userId === 'user_cand_1');
  if (cand1Resumes.length > 0) {
    const idorRes = await fetch(`${baseUrl}/api/resumes/${cand1Resumes[0].id}`, {
      headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    assert.equal(idorRes.status, 403);
  }

  // Restore demo user & delete temporary user
  db.delete('users', regBody.user.id);
  await fetch(`${baseUrl}/api/auth/switch-user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'user_cand_1' })
  });
});

test('Security & Upload: Rejects spoofed binary masquerading as PDF and verifies CSP headers', async () => {
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.ok(healthRes.headers.get('content-security-policy'));
  assert.ok(healthRes.headers.get('permissions-policy'));

  const fakeForm = new FormData();
  fakeForm.append('resumeFile', new Blob(['MZ_NOT_A_REAL_PDF_BINARY'], { type: 'application/pdf' }), 'fake_resume.pdf');
  const upRes = await fetch(`${baseUrl}/api/resumes/upload`, { method: 'POST', body: fakeForm });
  assert.equal(upRes.status, 400);
  const upBody = await upRes.json();
  assert.match(upBody.error, /Invalid PDF file signature/i);
});

test('API: Readiness, Backup/Restore round-trip, Drive Import auth guard, and Candidate status update work', async () => {
  const readyRes = await fetch(`${baseUrl}/api/health/ready`);
  assert.equal(readyRes.status, 200);
  const readyBody = await readyRes.json();
  assert.equal(readyBody.ready, true);
  assert.equal(readyBody.database.integrity.healthy, true);

  // Google Drive import refuses cleanly when unauthenticated
  const driveImportRes = await fetch(`${baseUrl}/api/google/drive-import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId: 'fake_drive_id' })
  });
  assert.equal(driveImportRes.status, 401);
  assert.equal((await driveImportRes.json()).requiresOAuth, true);

  // Backup list & restore validation
  const listRes = await fetch(`${baseUrl}/api/system/backups`);
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.ok(Array.isArray(listBody.backups));
  const restoreRes = await fetch(`${baseUrl}/api/system/restore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName: listBody.backups[0]?.fileName })
  });
  assert.equal(restoreRes.status, 200);
  assert.equal((await restoreRes.json()).success, true);

  // Candidate application tracking self-update works (non-recruiter route)
  const appsRes = await fetch(`${baseUrl}/api/jobs/applications`);
  const appsBody = await appsRes.json();
  if (appsBody.applications?.length > 0) {
    const appId = appsBody.applications[0].id;
    const origStatus = appsBody.applications[0].status;
    const updRes = await fetch(`${baseUrl}/api/jobs/applications/${appId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'under_review' })
    });
    assert.equal(updRes.status, 200);
    assert.equal((await updRes.json()).application.status, 'under_review');
    await fetch(`${baseUrl}/api/jobs/applications/${appId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: origStatus })
    });
  }
});

test('Unit: Queue retries + DLQ + deduplication, CircuitBreaker state transitions, and log redaction work', async () => {
  let runs = 0;
  queueService.registerHandler('test_retry_job', async () => {
    runs++;
    if (runs === 1) throw new Error('Transient error');
    return 'ok';
  });
  queueService.registerHandler('test_always_fail', async () => {
    throw new Error('Permanent downstream outage');
  });

  const q1 = queueService.enqueue('test_retry_job', {}, { idempotencyKey: 'dup_k_1', maxRetries: 2, backoffMs: 10 });
  const qDup = queueService.enqueue('test_retry_job', {}, { idempotencyKey: 'dup_k_1', maxRetries: 2, backoffMs: 10 });
  assert.equal(q1.queued, true);
  assert.equal(qDup.queued, false);
  assert.equal(qDup.reason, 'duplicate_in_flight');

  queueService.enqueue('test_always_fail', {}, { maxRetries: 0, backoffMs: 5 });
  await new Promise(resolve => setTimeout(resolve, 120));
  const qMetrics = queueService.getMetrics();
  assert.ok(qMetrics.stats.completed >= 1);
  assert.ok(qMetrics.deadLetterCount >= 1);

  // Circuit breaker opens after threshold failures
  const cb = new CircuitBreaker('test_cb', { failureThreshold: 2, resetTimeoutMs: 50 });
  await assert.rejects(() => cb.execute(async () => { throw new Error('fail1'); }));
  await assert.rejects(() => cb.execute(async () => { throw new Error('fail2'); }));
  assert.equal(cb.state, 'OPEN');
  await assert.rejects(() => cb.execute(async () => 'blocked'), /is OPEN/);

  // Redact sensitive credentials from logs
  const redacted = redactSensitive({ password: 'secret', apiKey: 'AIzaSy12345678901234567890', note: 'Bearer abc123' });
  assert.equal(redacted.password, '[REDACTED]');
  assert.equal(redacted.apiKey, '[REDACTED]');
  assert.match(redacted.note, /Bearer \[REDACTED\]/);
});

test('API & Security: Password recovery, GDPR data export, and account deletion cascade cleanly', async () => {
  const email = `lifecycle_${Date.now()}@example.com`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Lifecycle Tester', email, password: 'InitialPass#2026' })
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();

  // Forgot password generates single-use recovery token in dev mode
  const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  assert.equal(forgotRes.status, 200);
  const forgotBody = await forgotRes.json();
  assert.ok(forgotBody.devResetToken);

  // Reset password
  const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, resetToken: forgotBody.devResetToken, newPassword: 'UpdatedPass#2026' })
  });
  assert.equal(resetRes.status, 200);

  // Token cannot be reused
  const reuseRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, resetToken: forgotBody.devResetToken, newPassword: 'AnotherPass#2026' })
  });
  assert.equal(reuseRes.status, 400);

  // Login with new password
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'UpdatedPass#2026' })
  });
  assert.equal(loginRes.status, 200);
  const { token } = await loginRes.json();

  // GDPR Data export
  const exportRes = await fetch(`${baseUrl}/api/auth/export-data`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(exportRes.status, 200);
  const exportBody = await exportRes.json();
  assert.equal(exportBody.account.email, email);

  // Wrong password fails account deletion
  const badDel = await fetch(`${baseUrl}/api/auth/account`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ password: 'WrongPassword!' })
  });
  assert.equal(badDel.status, 403);

  // Valid password deletes account cleanly
  const okDel = await fetch(`${baseUrl}/api/auth/account`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ password: 'UpdatedPass#2026' })
  });
  assert.equal(okDel.status, 200);
  assert.equal(db.findById('users', regBody.user.id), undefined);
});
