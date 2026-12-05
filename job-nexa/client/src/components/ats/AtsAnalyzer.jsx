import React, { useState, useEffect } from 'react';
import {
  FileCheck2, CheckCircle2, AlertTriangle, Sparkles, RefreshCw, Gauge
} from 'lucide-react';
import {
  analyzeAts, getResumes, getJobs, getAtsHistory
} from '../../utils/api.js';

export default function AtsAnalyzer({ embedded = false }) {
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [customJd, setCustomJd] = useState('');
  const [targetTitle, setTargetTitle] = useState('');
  const [rawResumeText, setRawResumeText] = useState('');
  const [inputMode, setInputMode] = useState('select');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [resumesRes, jobsRes, historyRes] = await Promise.all([
        getResumes().catch(() => ({ resumes: [] })),
        getJobs({ limit: 50 }).catch(() => ({ jobs: [] })),
        getAtsHistory().catch(() => ({ history: [] }))
      ]);
      if (resumesRes.resumes?.length > 0) {
        setResumes(resumesRes.resumes);
        setSelectedResumeId(resumesRes.resumes[0].id);
      }
      if (jobsRes.jobs) {
        setJobs(jobsRes.jobs);
        if (jobsRes.jobs.length > 0) setSelectedJobId(jobsRes.jobs[0].id);
      }
      if (historyRes.history) setHistory(historyRes.history);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load ATS analyzer data.');
    }
  };

  const handleRunAudit = async () => {
    setErrorMsg('');
    if (inputMode === 'paste' && rawResumeText.trim().length < 20) {
      return setErrorMsg('Please paste at least 20 characters of resume text to run an ATS audit.');
    }
    if (inputMode === 'select' && !selectedResumeId) {
      return setErrorMsg('Please select or upload a resume first.');
    }

    setLoading(true);
    try {
      const payload = {
        resumeId: inputMode === 'select' ? selectedResumeId : null,
        rawResumeText: inputMode === 'paste' ? rawResumeText : null,
        jobId: selectedJobId || null,
        jobDescription: customJd || null,
        targetTitle: targetTitle || (jobs.find(j => j.id === selectedJobId)?.title || 'Software Engineer')
      };

      const res = await analyzeAts(payload);
      if (res.analysis) {
        setAnalysis(res.analysis);
        setHistory(prev => [res.analysis, ...prev]);
      }
    } catch (err) {
      setErrorMsg('ATS Analysis failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={embedded ? 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6'}>
      <div className="premium-banner rounded-2xl p-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#315EF4]/20 text-[#6D91FF] border border-[#6D91FF]/40 mb-2">
          <FileCheck2 className="w-3.5 h-3.5" /> ATS Keyword &amp; Parseability Audit
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#F7F9FC] tracking-tight">
          ATS Resume Compatibility Analyzer
        </h2>
        <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1 max-w-3xl">
          Compare your resume against any verified IT role description to identify missing keywords, formatting structure, and readability metrics.
        </p>
      </div>

      <div className="premium-card rounded-2xl p-6 space-y-5">
        {errorMsg && (
          <div className="p-3 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider premium-text-secondary">
                1. Candidate Resume
              </label>
              <div className="flex gap-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setInputMode('select')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    inputMode === 'select' ? 'btn-royal' : 'btn-secondary'
                  }`}
                >
                  Saved Profile
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('paste')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    inputMode === 'paste' ? 'btn-royal' : 'btn-secondary'
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {inputMode === 'select' ? (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full text-xs p-3 rounded-xl premium-input font-medium"
              >
                {resumes.length === 0 ? (
                  <option value="">No saved resume found — upload one first</option>
                ) : (
                  resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.targetRole})</option>
                  ))
                )}
              </select>
            ) : (
              <textarea
                rows={5}
                placeholder="Paste full resume text..."
                value={rawResumeText}
                onChange={(e) => setRawResumeText(e.target.value)}
                className="w-full text-xs p-3 rounded-xl premium-input font-mono"
              />
            )}
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider premium-text-secondary block">
              2. Target IT Job Description
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                const job = jobs.find(j => j.id === e.target.value);
                if (job) setTargetTitle(job.title);
              }}
              className="w-full text-xs p-3 rounded-xl premium-input font-medium"
            >
              <option value="">Select verified IT job...</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} — {j.company}</option>
              ))}
            </select>
            <textarea
              rows={3}
              placeholder="Or paste custom IT job description..."
              value={customJd}
              onChange={(e) => setCustomJd(e.target.value)}
              className="w-full text-xs p-3 rounded-xl premium-input"
            />
          </div>
        </div>

        <div className="flex justify-end pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            onClick={handleRunAudit}
            disabled={loading}
            className="px-6 py-2.5 btn-royal text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? 'Running ATS Scan...' : 'Run ATS Audit'}</span>
          </button>
        </div>
      </div>

      {analysis && (
        <div className="space-y-6">
          <div className="premium-card rounded-2xl p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div
                  className="w-36 h-36 rounded-full border-8 border-[#315EF4] flex flex-col items-center justify-center premium-subtle"
                >
                  <Gauge className="w-4 h-4 text-[#6D91FF] mb-0.5" />
                  <span className="text-3xl font-extrabold premium-text-primary">{analysis.overallScore}</span>
                  <span className="text-[10px] uppercase premium-text-muted">/ 100 ATS Score</span>
                </div>
              </div>

              <div className="md:col-span-8 space-y-4">
                <div>
                  <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold badge-brand mb-2">
                    {analysis.rating}
                  </span>
                  <h3 className="text-lg font-bold premium-text-primary">Estimated ATS Parse &amp; Match Score</h3>
                  <p className="text-xs premium-text-muted mt-1">
                    {analysis.disclaimer || 'Evaluates keyword coverage, section parsing reliability, and readability.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="premium-subtle p-3 rounded-xl">
                    <span className="text-[11px] font-bold premium-text-muted block">Keywords</span>
                    <span className="text-lg font-extrabold text-[#6D91FF]">{analysis.keywordScore}%</span>
                  </div>
                  <div className="premium-subtle p-3 rounded-xl">
                    <span className="text-[11px] font-bold premium-text-muted block">Formatting</span>
                    <span className="text-lg font-extrabold text-[#16A36A]">{analysis.formatScore}%</span>
                  </div>
                  <div className="premium-subtle p-3 rounded-xl">
                    <span className="text-[11px] font-bold premium-text-muted block">Readability</span>
                    <span className="text-lg font-extrabold text-[#315EF4]">{analysis.readabilityScore}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="premium-card rounded-2xl p-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16A36A] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Detected Keywords ({analysis.foundKeywords?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(analysis.foundKeywords || []).map((kw, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg badge-success text-xs font-semibold">
                    ✓ {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="premium-card rounded-2xl p-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E9A23B] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Missing Target Keywords ({analysis.missingKeywords?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(analysis.missingKeywords || []).map((kw, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg badge-warning text-xs font-semibold">
                    + {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {analysis.suggestions?.length > 0 && (
            <div className="premium-card rounded-2xl p-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider premium-text-link">Actionable Improvements</h3>
              <div className="space-y-2.5">
                {analysis.suggestions.map((s, idx) => (
                  typeof s === 'string' ? (
                    <div key={idx} className="p-3 rounded-xl premium-subtle text-xs premium-text-secondary">
                      {s}
                    </div>
                  ) : (
                    <div key={idx} className="p-3.5 rounded-xl premium-subtle text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.priority === 'High' ? 'badge-error' : s.priority === 'Medium' ? 'badge-warning' : 'badge-brand'
                          }`}>
                            {s.priority || 'Tip'} Priority
                          </span>
                          <strong className="premium-text-primary">{s.section}</strong>
                        </div>
                        {s.impact && (
                          <span className="text-[11px] font-bold text-[#16A36A]">{s.impact}</span>
                        )}
                      </div>
                      <p className="font-semibold premium-text-primary">{s.recommendation}</p>
                      {s.explanation && <p className="premium-text-muted">{s.explanation}</p>}
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {analysis.formatAudits?.length > 0 && (
            <div className="premium-card rounded-2xl p-6 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider premium-text-muted">ATS Formatting &amp; Parse Checks</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {analysis.formatAudits.map((chk, idx) => (
                  <div key={idx} className={`p-3 rounded-xl ${chk.passed ? 'badge-success' : 'badge-warning'}`}>
                    <strong className="block">{chk.passed ? '✓' : '!'} {chk.check}</strong>
                    <span className="block mt-0.5 opacity-90">{chk.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && !analysis && (
        <div className="premium-card rounded-2xl p-6 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider premium-text-muted">Recent ATS Audits</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {history.slice(0, 3).map((h, i) => (
              <div key={i} className="p-3 rounded-xl premium-subtle flex justify-between items-center">
                <span className="font-semibold premium-text-primary truncate pr-2">{h.targetTitle || 'Audit'}</span>
                <span className="font-extrabold text-[#6D91FF]">{h.overallScore}/100</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
