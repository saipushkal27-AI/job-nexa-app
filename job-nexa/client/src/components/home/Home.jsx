import React, { useState, useEffect, useRef } from 'react';
import {
  Upload, FileText, CheckCircle2, AlertCircle, Briefcase,
  Activity, PauseCircle, PlayCircle, RefreshCw, ArrowRight,
  ShieldCheck, Layers, Sparkles, Clock
} from 'lucide-react';
import {
  getCurrentUser, getJobs, getMyApplications, getMonitorStatus,
  toggleMonitor, runMonitorNow, uploadResumeFile
} from '../../utils/api.js';

export default function Home({ onNavigate = () => {}, onSearch = () => {} }) {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [monitor, setMonitor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  // Quick Home Drag & Drop Resume Upload state
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [userRes, jobsRes, appsRes, monRes] = await Promise.all([
        getCurrentUser().catch(() => ({})),
        getJobs({ sort: 'match', limit: 12 }).catch(() => ({ jobs: [] })),
        getMyApplications().catch(() => ({ applications: [] })),
        getMonitorStatus().catch(() => null)
      ]);

      if (userRes?.user) setUser(userRes.user);
      if (jobsRes?.jobs) setJobs(jobsRes.jobs);
      if (appsRes?.applications) setApplications(appsRes.applications);
      if (monRes) setMonitor(monRes);
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const parsed = await uploadResumeFile(file);
      sessionStorage.setItem('nexcareer_pending_resume_review', JSON.stringify(parsed));
      onNavigate('resume');
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleToggleMonitor = async () => {
    if (!monitor) return;
    setActionError('');
    try {
      const updated = await toggleMonitor(!monitor.isActive);
      setMonitor(updated);
    } catch (err) {
      setActionError('Failed to update monitoring: ' + err.message);
    }
  };

  const handleRunMonitorNow = async () => {
    setActionError('');
    try {
      const updated = await runMonitorNow();
      setMonitor(updated);
      const jobsRes = await getJobs({ sort: 'match', limit: 12 }).catch(() => null);
      if (jobsRes?.jobs) setJobs(jobsRes.jobs);
    } catch (err) {
      setActionError('Monitoring check failed: ' + err.message);
    }
  };

  const computeProfileCompletion = () => {
    if (!user) return 0;
    let pts = 20;
    if (user.primaryResumeId || user.resumeUploadStatus === 'uploaded') pts += 25;
    if (user.academic?.cgpa || user.academic?.marksPercentage || user.educationLevel) pts += 20;
    if ((user.skills?.technical || []).length >= 3) pts += 20;
    if (user.github || user.linkedin || user.portfolio) pts += 15;
    return Math.min(100, pts);
  };

  const skillGaps = Array.from(
    new Set(
      jobs
        .filter(j => j.match?.eligible)
        .flatMap(j => j.match?.missingSkills || [])
    )
  ).slice(0, 6);

  const recommendedJobs = jobs.filter(j => j.match?.eligible !== false).slice(0, 4);
  const completionPct = computeProfileCompletion();
  const hasResume = Boolean(user?.primaryResumeId || user?.resumeUploadStatus === 'uploaded');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Welcome Banner & Guided Workflow */}
      <section className="premium-banner rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#315EF4]/20 border border-[#6D91FF]/40 text-[#DCE3ED] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" />
              Verified Private-Sector IT &amp; Software Opportunities Only
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F7F9FC]">
              Welcome back, {user?.name || 'Candidate'}
            </h1>
            <p className="text-sm text-[#DCE3ED] max-w-2xl">
              Upload your resume, confirm your extracted qualifications and projects, and let our AI agents monitor verified IT companies 24/7 for matching roles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 bg-[#F7F9FC] text-[#0B1220] hover:bg-[#DCE3ED] rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Upload className="w-4 h-4 text-[#315EF4]" />
              <span>Upload Resume (PDF / DOCX)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="px-5 py-2.5 btn-royal rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
            >
              <span>View Recommended Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Simple Guided Workflow Bar */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 text-xs"
          style={{ borderTop: '1px solid rgba(220, 227, 237, 0.14)' }}
        >
          {[
            { step: 'Step 1', label: 'Upload Resume (PDF/DOCX)', done: hasResume, action: () => onNavigate('resume') },
            { step: 'Step 2', label: 'Confirm Marks, Skills & Projects', done: completionPct >= 80, action: () => onNavigate('resume') },
            { step: 'Step 3', label: 'Review AI IT Job Matches', done: recommendedJobs.length > 0, action: () => onNavigate('jobs') },
            { step: 'Step 4', label: 'Apply on Official Company Site', done: applications.length > 0, action: () => onNavigate('applications') }
          ].map(item => (
            <button
              key={item.step}
              type="button"
              onClick={item.action}
              className="text-left p-3 rounded-xl bg-[#0B1220]/55 hover:bg-[#0B1220]/85 border border-white/15 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase text-[#6D91FF]">{item.step}</span>
                <CheckCircle2 className={`w-4 h-4 ${item.done ? 'text-[#16A36A]' : 'text-[#8A96A8]'}`} />
              </div>
              <span className="font-semibold text-[#F7F9FC] block">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {actionError && (
        <div className="p-3.5 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* 2. Prominent Drag-and-Drop Resume Entry Point */}
      <section
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) handleResumeUpload(dropped);
        }}
        className="premium-card rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition"
        style={{
          borderColor: dragOver ? 'var(--brand-primary)' : 'var(--border-subtle)',
          backgroundColor: dragOver ? 'var(--brand-tint)' : 'var(--bg-card)'
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => handleResumeUpload(e.target.files?.[0])}
          className="hidden"
        />
        <div className="max-w-xl mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl badge-brand flex items-center justify-center mx-auto">
            {uploading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
          </div>
          <h2 className="text-lg font-extrabold premium-text-primary">
            {uploading ? 'AI Robots Analyzing Your Resume...' : 'Upload Your Existing Resume (PDF, DOCX, or TXT)'}
          </h2>
          <p className="text-xs premium-text-muted">
            Drag and drop your resume here or click the button below. Our AI extracts your education, marks/CGPA, technical skills, and projects — and lets you review and confirm before saving.
          </p>
          {uploadError && (
            <p className="text-xs font-semibold badge-error rounded-xl px-3 py-2">
              {uploadError}
            </p>
          )}
          <div className="flex items-center justify-center gap-3 pt-1 flex-wrap">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 btn-royal rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              {uploading ? 'Extracting Resume...' : 'Choose Resume File'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="px-5 py-2.5 btn-secondary rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Build New Resume
            </button>
          </div>
        </div>
      </section>

      {/* 3. Clear Status Summary Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="premium-card rounded-2xl p-5 space-y-1.5">
          <span className="text-xs font-bold premium-text-muted uppercase">Resume Upload Status</span>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#315EF4]" />
            <strong className="text-lg font-extrabold premium-text-primary">
              {hasResume ? 'Uploaded & Active' : 'Not Uploaded'}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="text-xs font-semibold premium-text-link hover:underline cursor-pointer"
          >
            Manage in My Resume →
          </button>
        </div>

        <div className="premium-card rounded-2xl p-5 space-y-1.5">
          <span className="text-xs font-bold premium-text-muted uppercase">AI Analysis Status</span>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#6D91FF]" />
            <strong className="text-lg font-extrabold premium-text-primary">
              {user?.resumeAnalysisStatus === 'completed' ? 'Analyzed' : 'Awaiting Resume'}
            </strong>
          </div>
          <span className="text-xs premium-text-muted block">
            {(user?.skills?.technical || []).length} skills indexed
          </span>
        </div>

        <div className="premium-card rounded-2xl p-5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold premium-text-muted uppercase">Profile Completion</span>
            <strong className="text-sm font-extrabold premium-text-link">{completionPct}%</strong>
          </div>
          <div className="w-full premium-subtle rounded-full h-2 overflow-hidden">
            <div className="bg-[#315EF4] h-2 rounded-full transition-all" style={{ width: `${completionPct}%` }} />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-xs font-semibold premium-text-link hover:underline cursor-pointer"
          >
            Edit Profile &amp; Marks →
          </button>
        </div>

        <div className="premium-card rounded-2xl p-5 space-y-1.5">
          <span className="text-xs font-bold premium-text-muted uppercase">IT Job Matches</span>
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#16A36A]" />
            <strong className="text-lg font-extrabold premium-text-primary">
              {monitor?.stats?.matchingJobsFound ?? recommendedJobs.length} Suitable Roles
            </strong>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="text-xs font-semibold premium-text-link hover:underline cursor-pointer"
          >
            Browse Matches →
          </button>
        </div>
      </section>

      {/* 4. 24/7 AI Monitoring Dashboard & Skill Gaps */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 premium-card rounded-2xl p-6 space-y-4">
          <div
            className="flex flex-wrap items-center justify-between gap-3 pb-3"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#315EF4]" />
              <div>
                <h2 className="text-base font-extrabold premium-text-primary">
                  <b>AI monitoring:</b>{' '}
                  <span style={{ color: monitor?.isActive ? 'var(--status-success)' : 'var(--status-warning)' }}>
                    {monitor?.isActive ? 'Active' : 'Paused'}
                  </span>
                </h2>
                <span className="text-[11px] premium-text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Last verified run:{' '}
                  {monitor?.lastSuccessfulRunAt
                    ? new Date(monitor.lastSuccessfulRunAt).toLocaleString()
                    : 'Running initial check...'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMonitor}
                className="px-3 py-1.5 rounded-xl btn-secondary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {monitor?.isActive
                  ? <PauseCircle className="w-4 h-4 text-[#E9A23B]" />
                  : <PlayCircle className="w-4 h-4 text-[#16A36A]" />}
                <span>{monitor?.isActive ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                type="button"
                onClick={handleRunMonitorNow}
                className="px-3 py-1.5 rounded-xl btn-royal text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check Now</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Sources Monitored</span>
              <strong className="text-base font-extrabold premium-text-primary">{monitor?.stats?.sourcesMonitored || 8}</strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Verified IT Jobs</span>
              <strong className="text-base font-extrabold text-[#16A36A]">{monitor?.stats?.jobsVerified || 0}</strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Matches For You</span>
              <strong className="text-base font-extrabold text-[#6D91FF]">{monitor?.stats?.matchingJobsFound || 0}</strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Source Errors</span>
              <strong className="text-base font-extrabold premium-text-primary">{monitor?.stats?.sourceErrors?.length || 0}</strong>
            </div>
          </div>

          {monitor?.recentAlerts?.length > 0 && (
            <div className="space-y-1.5 text-xs">
              <span className="font-bold premium-text-secondary block">Recent Monitor Alerts:</span>
              {monitor.recentAlerts.slice(0, 2).map(a => (
                <div key={a.id} className="p-2.5 rounded-xl badge-brand">
                  <strong className="block premium-text-primary">{a.title}</strong>
                  <span className="text-[11px] premium-text-muted">{a.detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Important Skill Gaps & Application Updates */}
        <div className="lg:col-span-5 space-y-6">
          <div className="premium-card rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-extrabold premium-text-primary flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#E9A23B]" />
              <span>Important Skill Gaps to Strengthen</span>
            </h2>
            <p className="text-xs premium-text-muted">
              Skills appearing frequently in suitable IT roles that are not yet on your resume:
            </p>
            <div className="flex flex-wrap gap-2">
              {skillGaps.length === 0 ? (
                <span className="text-xs text-[#16A36A] font-semibold">Great! Your skills align well with matched IT roles.</span>
              ) : (
                skillGaps.map(skill => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => onSearch({ query: skill, location: '' })}
                    className="px-3 py-1 rounded-lg badge-warning text-xs font-semibold hover:opacity-85 cursor-pointer"
                  >
                    + {skill}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="premium-card rounded-2xl p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-extrabold premium-text-primary flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#315EF4]" />
                <span>Application Updates</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('applications')}
                className="text-xs font-bold premium-text-link hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs premium-text-muted">No applications logged yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {applications.slice(0, 2).map(app => (
                  <div key={app.id} className="p-3 rounded-xl premium-subtle flex justify-between items-center gap-2">
                    <div className="truncate">
                      <strong className="premium-text-primary block truncate">{app.job?.title || 'IT Role'}</strong>
                      <span className="premium-text-muted">{app.job?.company}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full badge-brand font-bold text-[10px] shrink-0">
                      {app.status === 'portal_opened' ? 'Confirm Submission' : app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Top Suitable IT Job Recommendations */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-xl font-extrabold premium-text-primary">Recommended IT Jobs For Your Profile</h2>
            <p className="text-xs premium-text-muted">Matched to your actual skills, education, marks, and experience level.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="text-xs font-bold premium-text-link hover:underline flex items-center gap-1 cursor-pointer"
          >
            See All Recommended Jobs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="premium-card rounded-2xl p-8 text-center text-xs premium-text-muted">
            Loading verified IT recommendations...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedJobs.map(job => (
              <div
                key={job.id}
                onClick={() => onNavigate('jobs')}
                className="premium-card premium-card-interactive rounded-2xl p-5 cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold premium-text-primary text-sm">{job.title}</h3>
                      <span className="text-xs font-semibold premium-text-link">{job.company} • {job.location}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold badge-brand shrink-0">
                      {job.match?.matchScore || 80}% Match
                    </span>
                  </div>
                  <p className="text-xs premium-text-muted mt-2">{job.match?.explanation}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(job.requiredSkills || []).slice(0, 5).map(s => (
                      <span key={s} className="px-2 py-0.5 rounded premium-subtle text-[11px] font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  className="pt-3 flex justify-between items-center text-[11px] premium-text-muted"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <span className="flex items-center gap-1 text-[#16A36A] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> {job.sourceName}
                  </span>
                  <span className="font-bold premium-text-link">View Details &amp; Apply →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
