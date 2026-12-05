import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, CheckCircle2, Lock, Globe,
  Search, ShieldAlert, Cpu, Server, RefreshCw,
  Pause, Play, Clock, AlertCircle
} from 'lucide-react';
import {
  getTrustMetrics,
  auditUrlSecurity,
  getScamQuarantine,
  recheckAllTrust,
  getMonitorStatus,
  toggleMonitor,
  runMonitorNow,
  setMonitorInterval
} from '../../utils/api.js';

export default function TrustCenter() {
  const [metrics, setMetrics] = useState({
    verifiedVacanciesCount: 0,
    scamAttemptsBlocked: 0,
    layersActive: 7
  });
  const [monitor, setMonitor] = useState(null);
  const [monitorBusy, setMonitorBusy] = useState(false);

  const [testUrl, setTestUrl] = useState('https://careers.google.com/jobs/results/14829375');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [quarantinedJobs, setQuarantinedJobs] = useState([]);
  const [recheckSummary, setRecheckSummary] = useState(null);
  const [rechecking, setRechecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    loadTrustData();
  }, []);

  const loadTrustData = async () => {
    setErrorMsg('');
    try {
      const [data, qData, mon] = await Promise.all([
        getTrustMetrics().catch(() => null),
        getScamQuarantine().catch(() => null),
        getMonitorStatus().catch(() => null)
      ]);
      if (data && data.activeVerifiedVacancies !== undefined) {
        setMetrics({
          verifiedVacanciesCount: data.activeVerifiedVacancies,
          scamAttemptsBlocked: data.quarantinedScamAttempts || 0,
          layersActive: data.layers?.length || 7
        });
      }
      if (qData?.quarantinedJobs) {
        setQuarantinedJobs(qData.quarantinedJobs);
      }
      if (mon) {
        setMonitor(mon);
      }
    } catch (err) {
      setErrorMsg('Failed to load trust metrics: ' + err.message);
    }
  };

  const handleToggleMonitor = async () => {
    if (!monitor) return;
    setMonitorBusy(true);
    setErrorMsg('');
    try {
      const updated = await toggleMonitor(!monitor.isActive);
      setMonitor(updated);
    } catch (err) {
      setErrorMsg('Failed to toggle monitoring: ' + err.message);
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleRunMonitorCycle = async () => {
    setMonitorBusy(true);
    setErrorMsg('');
    try {
      const updated = await runMonitorNow();
      setMonitor(updated);
      loadTrustData();
    } catch (err) {
      setErrorMsg('Failed to run check: ' + err.message);
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleIntervalChange = async (mins) => {
    setMonitorBusy(true);
    setErrorMsg('');
    try {
      const updated = await setMonitorInterval(Number(mins));
      setMonitor(updated);
    } catch (err) {
      setErrorMsg('Failed to change interval: ' + err.message);
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleRunAudit = async (e) => {
    e.preventDefault();
    if (!testUrl.trim()) return;
    setIsAuditing(true);
    setAuditResult(null);

    try {
      const res = await auditUrlSecurity(testUrl);
      setAuditResult(res);
    } catch {
      setAuditResult({
        isSafe: false,
        riskScore: 100,
        verdict: 'INVALID OR UNREACHABLE URL',
        issues: ['URL validation failed']
      });
    } finally {
      setIsAuditing(false);
    }
  };

  const handleBatchRecheck = async () => {
    setRechecking(true);
    setErrorMsg('');
    try {
      const res = await recheckAllTrust();
      setRecheckSummary(res);
      loadTrustData();
    } catch (err) {
      setErrorMsg('Recheck failed: ' + err.message);
    } finally {
      setRechecking(false);
    }
  };

  const layers = [
    { num: 1, title: 'Protocol & SSL Security', desc: 'Enforces HTTPS and rejects unencrypted or suspicious application forms.', icon: Lock },
    { num: 2, title: 'Official Career Domain Match', desc: 'Verifies corporate IT career portals and rejects disguised affiliate redirects.', icon: Globe },
    { num: 3, title: 'Private-Sector IT Enforcement', desc: 'Allows only software, IT, AI/Data, Cloud, QA, and Cybersecurity roles; blocks government/non-IT listings.', icon: ShieldCheck },
    { num: 4, title: 'Anti-Scam NLP Screening', desc: 'Flags advance-fee requests, crypto deposits, and messaging-only interview traps.', icon: ShieldAlert },
    { num: 5, title: 'Vacancy Freshness Monitor', desc: 'Automatically marks expired job deadlines inactive out of candidate search.', icon: Server },
    { num: 6, title: 'IT Employer Identity Audit', desc: 'Verifies employer corporate domain consistency before listing vacancies.', icon: CheckCircle2 },
    { num: 7, title: 'Deduplication Fingerprint', desc: 'Removes duplicate reposts across company, title, and location keys.', icon: Cpu }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#315EF4]/20 border border-[#6D91FF]/40 text-[#DCE3ED] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#16A36A]" /> Verified Private-Sector IT Sources Only
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F7F9FC] tracking-tight">
              Trust, Verification &amp; 24/7 AI Monitoring
            </h1>
            <p className="text-xs sm:text-sm text-[#DCE3ED] leading-relaxed">
              Every IT vacancy is screened for official employer domains, scam patterns, active deadlines, and strict software/technology eligibility.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-[#0B1220]/70 border border-white/15 rounded-xl p-3.5 text-center">
              <span className="text-2xl font-extrabold text-[#F7F9FC] block">{metrics.verifiedVacanciesCount}</span>
              <span className="text-[11px] text-[#DCE3ED] font-semibold">Verified IT Jobs</span>
            </div>
            <div className="bg-[#0B1220]/70 border border-white/15 rounded-xl p-3.5 text-center">
              <span className="text-2xl font-extrabold text-[#E9A23B] block">{metrics.scamAttemptsBlocked}</span>
              <span className="text-[11px] text-[#DCE3ED] font-semibold">Quarantined</span>
            </div>
            <div className="bg-[#0B1220]/70 border border-white/15 rounded-xl p-3.5 text-center">
              <span className="text-2xl font-extrabold text-[#16A36A] block">{metrics.layersActive}</span>
              <span className="text-[11px] text-[#DCE3ED] font-semibold">Checks Active</span>
            </div>
          </div>
        </div>

        <div
          className="mt-5 pt-5 flex flex-wrap items-center gap-3"
          style={{ borderTop: '1px solid rgba(220, 227, 237, 0.14)' }}
        >
          <button
            type="button"
            onClick={handleBatchRecheck}
            disabled={rechecking}
            className="px-4 py-2 bg-[#F7F9FC] hover:bg-[#DCE3ED] text-[#0B1220] rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-[#315EF4] ${rechecking ? 'animate-spin' : ''}`} />
            <span>Re-Verify All Active IT Vacancies</span>
          </button>
          {recheckSummary && (
            <span className="text-xs text-[#16A36A] font-medium">
              Audited {recheckSummary.totalAudited} jobs: {recheckSummary.passedVerified} verified, {recheckSummary.markedExpired} expired, {recheckSummary.flaggedForReview} flagged.
            </span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {monitor && (
        <div className="premium-card rounded-2xl p-6 space-y-5">
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold premium-text-primary">24/7 AI IT Job Market Monitor</h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${monitor.isActive ? 'badge-success' : 'badge-warning'}`}>
                  {monitor.status}
                </span>
              </div>
              <p className="text-xs premium-text-muted mt-1">{monitor.note}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs premium-input rounded-xl px-3 py-1.5">
                <Clock className="w-3.5 h-3.5 premium-text-muted" />
                <label htmlFor="monitor-interval" className="font-semibold">Schedule:</label>
                <select
                  id="monitor-interval"
                  value={monitor.intervalMinutes}
                  disabled={monitorBusy}
                  onChange={(e) => handleIntervalChange(e.target.value)}
                  className="bg-transparent font-bold focus:outline-none cursor-pointer"
                >
                  <option value={15}>Every 15 min</option>
                  <option value={30}>Every 30 min</option>
                  <option value={45}>Every 45 min</option>
                  <option value={60}>Every 60 min</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleToggleMonitor}
                disabled={monitorBusy}
                className="px-3.5 py-2 rounded-xl btn-secondary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {monitor.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{monitor.isActive ? 'Pause' : 'Resume'}</span>
              </button>

              <button
                type="button"
                onClick={handleRunMonitorCycle}
                disabled={monitorBusy}
                className="px-3.5 py-2 rounded-xl btn-royal text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${monitorBusy ? 'animate-spin' : ''}`} />
                <span>Run Check Now</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Last Run</span>
              <strong className="premium-text-primary font-mono">
                {monitor.lastRunAt ? new Date(monitor.lastRunAt).toLocaleTimeString() : 'Pending'}
              </strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Verified Matches For You</span>
              <strong className="premium-text-link">{monitor.stats?.matchingJobsFound ?? 0}</strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Expired / Duplicates</span>
              <strong className="premium-text-primary">{monitor.stats?.expiredDetected ?? 0} / {monitor.stats?.duplicatesRemoved ?? 0}</strong>
            </div>
            <div className="p-3 rounded-xl premium-subtle">
              <span className="premium-text-muted block">Worker Queue (DLQ)</span>
              <strong className="text-[#16A36A] font-mono">
                {monitor.queue?.stats?.completed ?? 0} done · {monitor.queue?.deadLetterCount ?? 0} DLQ
              </strong>
            </div>
          </div>

          {monitor.sources?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold premium-text-muted uppercase tracking-wider mb-2">
                Permitted IT Employer &amp; Career Sources ({monitor.sources.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                {monitor.sources.map((src) => (
                  <div key={src.id} className="p-3 rounded-xl premium-subtle flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="premium-text-primary block truncate">{src.name}</strong>
                      <span className="text-[11px] premium-text-muted font-mono truncate block">{src.domain}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded badge-success text-[10px] font-bold shrink-0">
                      {src.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* URL Security Auditor */}
      <div className="premium-card rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold premium-text-primary">Application URL Security Auditor</h2>
          <p className="text-xs premium-text-muted mt-0.5">
            Check any IT job application link for HTTPS security, domain trust, and reachability before you apply.
          </p>
        </div>

        <form onSubmit={handleRunAudit} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 premium-input rounded-xl">
            <Search className="w-4 h-4 premium-text-muted shrink-0" />
            <input
              type="url"
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              placeholder="https://careers.google.com/..."
              className="w-full bg-transparent text-xs focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isAuditing}
            className="px-5 py-2.5 btn-royal rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAuditing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>Audit URL</span>
          </button>
        </form>

        {auditResult && (
          <div className="premium-subtle rounded-xl p-4 space-y-3 text-xs">
            <div
              className="flex flex-wrap items-center justify-between gap-2 pb-2.5"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <span className="font-mono premium-text-secondary break-all">{auditResult.auditedUrl || testUrl}</span>
              <span className={`px-3 py-1 rounded-lg font-bold ${auditResult.isSafe ? 'badge-success' : 'badge-error'}`}>
                {auditResult.verdict} (Risk Score: {auditResult.riskScore}/100)
              </span>
            </div>
            {auditResult.domainDetails && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl premium-card">
                  <span className="text-[11px] premium-text-muted block font-semibold">Domain</span>
                  <strong className="premium-text-primary">{auditResult.domainDetails.domain}</strong>
                </div>
                <div className="p-3 rounded-xl premium-card">
                  <span className="text-[11px] premium-text-muted block font-semibold">Protocol Security</span>
                  <strong style={{ color: auditResult.domainDetails.sslSecured ? 'var(--status-success)' : 'var(--status-error)' }}>
                    {auditResult.domainDetails.sslSecured ? 'HTTPS Secured' : 'Non-HTTPS Warning'}
                  </strong>
                </div>
                <div className="p-3 rounded-xl premium-card">
                  <span className="text-[11px] premium-text-muted block font-semibold">Live Probe</span>
                  <strong className="premium-text-link">
                    {auditResult.domainDetails.networkProbed
                      ? `HTTP ${auditResult.domainDetails.httpStatus}`
                      : 'Structural Check Complete'}
                  </strong>
                </div>
              </div>
            )}
            {auditResult.issues?.length > 0 && (
              <ul className="list-disc ml-4 text-[#DC5353] space-y-1">
                {auditResult.issues.map((issue, idx) => <li key={idx}>{issue}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* 7-Layer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {layers.map((l) => {
          const Icon = l.icon;
          return (
            <div key={l.num} className="premium-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg premium-subtle text-xs font-bold">
                  Layer {l.num}
                </span>
                <Icon className="w-5 h-5 text-[#6D91FF]" />
              </div>
              <h3 className="font-bold premium-text-primary text-sm">{l.title}</h3>
              <p className="text-xs premium-text-muted leading-relaxed">{l.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Quarantined Scam Attempts Log */}
      <div className="premium-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-bold premium-text-primary flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#E9A23B]" /> Quarantined Suspicious Listings
            </h3>
            <p className="text-xs premium-text-muted mt-0.5">
              Automatically blocked for upfront fees, messaging-app-only interviews, or untrusted domains.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full badge-warning text-xs font-bold">
            {quarantinedJobs.length} Blocked
          </span>
        </div>

        <div className="space-y-3">
          {quarantinedJobs.length === 0 ? (
            <p className="text-xs premium-text-muted">No quarantined submissions recorded right now.</p>
          ) : (
            quarantinedJobs.map((q) => (
              <div key={q.id} className="p-4 rounded-xl badge-error text-xs space-y-1.5">
                <div className="flex justify-between items-start gap-2">
                  <span className="font-bold line-through">{q.title}</span>
                  <span className="px-2 py-0.5 rounded bg-black/20 text-[10px] font-bold">
                    RISK {q.scamRiskScore}/100
                  </span>
                </div>
                <p className="premium-text-secondary">Claimed Entity: {q.company}</p>
                <ul className="list-disc ml-4 space-y-0.5">
                  {(q.scamReasons || []).map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
