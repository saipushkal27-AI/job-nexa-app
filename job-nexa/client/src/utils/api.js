/**
 * Centralized API Client for NexCareer AI Platform
 * Interfaces with backend endpoints with resilient error handling and response unwrapping.
 */

const API_BASE = '/api';

export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const res = await fetch(url, config);
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      throw new Error(errorData.error || errorData.message || `Request failed with status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[API] Call to ${endpoint} failed:`, err.message);
    throw err;
  }
}

// Auth & Users
export const getCurrentUser = () => apiFetch('/auth/current-user');
export const registerUser = (data) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) });
export const loginUser = (data) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) });
export const logoutUser = () => apiFetch('/auth/logout', { method: 'POST' });
export const requestPasswordReset = (email) => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
export const resetPassword = (data) => apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) });
export const exportUserData = () => apiFetch('/auth/export-data');
export const deleteAccount = (password) => apiFetch('/auth/account', { method: 'DELETE', body: JSON.stringify({ password }) });
export const switchUser = (userId) => apiFetch('/auth/switch-user', { method: 'POST', body: JSON.stringify({ userId }) });
export const updateProfile = (data) => apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(data) });

// Jobs & Verification
export const getJobs = (params = {}) => {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  }
  return apiFetch(`/jobs?${searchParams.toString()}`);
};
export const getJobById = (id) => apiFetch(`/jobs/${id}`);
export const toggleSaveJob = (id) => apiFetch(`/jobs/${id}/save`, { method: 'POST' });
export const applyJob = (id, data) => apiFetch(`/jobs/${id}/apply`, { method: 'POST', body: JSON.stringify(data) });
export const confirmExternalApplication = (appId) => apiFetch(`/jobs/applications/${appId}/confirm`, { method: 'PUT' });
export const updateCandidateApplicationStatus = (appId, data) =>
  apiFetch(`/jobs/applications/${appId}/status`, { method: 'PUT', body: JSON.stringify(data) });
export const verifyJobSource = (id) => apiFetch(`/jobs/${id}/verify-source`, { method: 'POST' });
export const queryJobsWithAI = (query) => apiFetch('/jobs/ai-query', { method: 'POST', body: JSON.stringify({ query }) });
export const tailorResumeToJob = (id, resumeId) => apiFetch(`/jobs/${id}/ai-tailor`, { method: 'POST', body: JSON.stringify({ resumeId }) });
export const getScamQuarantine = () => apiFetch('/jobs/scam-quarantine');
export const getSavedJobs = () => apiFetch('/jobs/saved');
export const getMyApplications = () => apiFetch('/jobs/applications');
export const getApplications = getMyApplications;

// Resumes & AI Studio
export const getResumes = () => apiFetch('/resumes');
export const getResumeById = (id) => apiFetch(`/resumes/${id}`);
export const createResume = (data) => apiFetch('/resumes', { method: 'POST', body: JSON.stringify(data) });
export const updateResume = (id, data) => apiFetch(`/resumes/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const duplicateResume = (id) => apiFetch(`/resumes/${id}/duplicate`, { method: 'POST' });
export const deleteResume = (id) => apiFetch(`/resumes/${id}`, { method: 'DELETE' });
export const setPrimaryResume = (id) => apiFetch(`/resumes/${id}/set-primary`, { method: 'POST' });
export const enhanceBulletWithAI = (data) => apiFetch('/resumes/ai/enhance-bullet', { method: 'POST', body: JSON.stringify(data) });
export const generateSummaryWithAI = (data) => apiFetch('/resumes/ai/generate-summary', { method: 'POST', body: JSON.stringify(data) });
export const tailorResumeWithAI = (data) => apiFetch('/resumes/ai/tailor', { method: 'POST', body: JSON.stringify(data) });
export const parseRawResumeText = (rawText) => apiFetch('/resumes/parse-text', { method: 'POST', body: JSON.stringify({ rawText }) });
export async function uploadResumeFile(file) {
  const formData = new FormData();
  formData.append('resumeFile', file);
  const res = await fetch(`${API_BASE}/resumes/upload`, {
    method: 'POST',
    credentials: 'include',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Upload failed (${res.status})` }));
    throw new Error(err.error || 'Resume upload failed');
  }
  return res.json();
}
export const confirmExtractedResume = (data) => apiFetch('/resumes/confirm-extracted', { method: 'POST', body: JSON.stringify(data) });

// 24/7 AI Monitoring & Multi-Agent Assistant
export const getMonitorStatus = () => apiFetch('/monitor/status');
export const toggleMonitor = (active) => apiFetch('/monitor/toggle', { method: 'POST', body: JSON.stringify({ active }) });
export const runMonitorNow = () => apiFetch('/monitor/run-now', { method: 'POST' });
export const setMonitorInterval = (intervalMinutes) => apiFetch('/monitor/interval', { method: 'POST', body: JSON.stringify({ intervalMinutes }) });
export const getApplicationAssistantPlan = (jobId, resumeId) =>
  apiFetch('/monitor/application-assistant', { method: 'POST', body: JSON.stringify({ jobId, resumeId }) });

// ATS Analyzer
export const analyzeAts = (data) => apiFetch('/ats/analyze', { method: 'POST', body: JSON.stringify(data) });
export const getAtsHistory = () => apiFetch('/ats/history');

// Career Intelligence
export const sendCareerChatMessage = (messages) => apiFetch('/career/chat', { method: 'POST', body: JSON.stringify({ messages }) });
export const getSalaryBenchmarks = () => apiFetch('/career/salaries');

// Interview Prep
export const getInterviewQuestions = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return apiFetch(`/interview/questions?${q}`);
};
export const evaluateInterviewAnswer = (data) => apiFetch('/interview/evaluate', { method: 'POST', body: JSON.stringify(data) });
export const saveInterviewSession = (data) => apiFetch('/interview/sessions', { method: 'POST', body: JSON.stringify(data) });
export const getInterviewSessions = () => apiFetch('/interview/sessions');

// Recruiter Dashboard
export const getRecruiterCompany = () => apiFetch('/recruiter/company');
export const registerRecruiterCompany = (data) => apiFetch('/recruiter/company', { method: 'POST', body: JSON.stringify(data) });
export const getRecruiterJobs = () => apiFetch('/recruiter/jobs');
export const postRecruiterJob = (data) => apiFetch('/recruiter/jobs', { method: 'POST', body: JSON.stringify(data) });
export const getRecruiterApplications = () => apiFetch('/recruiter/applications');
export const updateApplicationStatus = (id, data) => apiFetch(`/recruiter/applications/${id}/status`, { method: 'PUT', body: JSON.stringify(data) });
export const searchCandidates = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return apiFetch(`/recruiter/candidates?${q}`);
};

// Notifications
export const getNotifications = () => apiFetch('/notifications');
export const markNotificationRead = (id) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
export const markAllNotificationsRead = () => apiFetch('/notifications/mark-all-read', { method: 'PUT' });

// Google Ecosystem Integration
export const getGoogleStatus = () => apiFetch('/google/status');
export const connectGoogleAccount = (data = {}) => apiFetch('/google/connect', { method: 'POST', body: JSON.stringify(data) });
export const verifyGoogleToken = (data) => apiFetch('/google/verify-token', { method: 'POST', body: JSON.stringify(data) });
export const verifyGeminiKey = (apiKey, model) => apiFetch('/google/verify-gemini-key', { method: 'POST', body: JSON.stringify({ apiKey, model }) });
export const getGoogleDiscovery = (q = '') => apiFetch(`/google/discovery?q=${encodeURIComponent(q)}`);
export const disconnectGoogleAccount = () => apiFetch('/google/disconnect', { method: 'POST' });
export const getGoogleDriveFiles = () => apiFetch('/google/drive-files');
export const importResumeFromDrive = (fileId) => apiFetch('/google/drive-import', { method: 'POST', body: JSON.stringify({ fileId }) });
export const exportResumeToDrive = (resumeId) => apiFetch('/google/drive-export', { method: 'POST', body: JSON.stringify({ resumeId }) });

// Trust & Verification Center
export const getTrustMetrics = () => apiFetch('/trust/metrics');
export const auditUrlSecurity = (url) => apiFetch('/trust/audit-url', { method: 'POST', body: JSON.stringify({ url }) });
export const recheckAllTrust = () => apiFetch('/trust/recheck-all', { method: 'POST' });

// System Telemetry & Backups
export const getServerMetrics = () => apiFetch('/metrics');
export const getReadinessHealth = () => apiFetch('/health/ready');
export const triggerDbBackup = () => apiFetch('/system/backup', { method: 'POST' });
export const getDbBackups = () => apiFetch('/system/backups');
export const restoreDbBackup = (fileName) => apiFetch('/system/restore', { method: 'POST', body: JSON.stringify({ fileName }) });

// 5D Full-Stack Developer Engine
export const executeDeveloperCode = (code, language = 'javascript') =>
  apiFetch('/developer/run-sandbox', { method: 'POST', body: JSON.stringify({ code, language }) });
export const getDeveloperArchitecture = () => apiFetch('/developer/architecture');
export const getDeveloperMultiverse = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return apiFetch(`/developer/multiverse?${q}`);
};
export const checkGooglePortal = (url, company) =>
  apiFetch('/developer/google-gateway', { method: 'POST', body: JSON.stringify({ url, company }) });
