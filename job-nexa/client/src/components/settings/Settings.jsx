import React, { useState, useEffect } from 'react';
import {
  Globe, HardDrive, ShieldCheck, Check, RefreshCw,
  LogOut, CheckCircle2, KeyRound, Database, Activity,
  AlertCircle, ExternalLink, Download, RotateCcw
} from 'lucide-react';
import {
  getGoogleStatus,
  verifyGoogleToken,
  verifyGeminiKey,
  disconnectGoogleAccount,
  getGoogleDriveFiles,
  importResumeFromDrive,
  exportResumeToDrive,
  getGoogleDiscovery,
  getServerMetrics,
  triggerDbBackup,
  getDbBackups,
  restoreDbBackup
} from '../../utils/api.js';

export default function Settings({ onNavigate = () => {} }) {
  const [googleStatus, setGoogleStatus] = useState(null);
  const [geminiApiKeyInput, setGeminiApiKeyInput] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-1.5-flash');
  const [oauthTokenInput, setOauthTokenInput] = useState('');
  const [driveFiles, setDriveFiles] = useState([]);
  const [discoveryPortals, setDiscoveryPortals] = useState([]);
  const [serverTelemetry, setServerTelemetry] = useState(null);
  const [backups, setBackups] = useState([]);

  const [busyAction, setBusyAction] = useState(null);
  const [statusFeedback, setStatusFeedback] = useState(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [gStatus, disc, metrics, bkups] = await Promise.all([
        getGoogleStatus().catch(() => null),
        getGoogleDiscovery().catch(() => null),
        getServerMetrics().catch(() => null),
        getDbBackups().catch(() => null)
      ]);
      if (gStatus) {
        setGoogleStatus(gStatus);
        if (gStatus.hasDriveAccess) {
          fetchDriveFiles();
        }
      }
      if (disc?.portals) setDiscoveryPortals(disc.portals.slice(0, 6));
      if (metrics) setServerTelemetry(metrics);
      if (bkups?.backups) setBackups(bkups.backups);
    } catch (err) {
      flash('error', 'Failed to load settings: ' + err.message);
    }
  };

  const flash = (type, msg) => {
    setStatusFeedback({ type, msg });
    setTimeout(() => setStatusFeedback(null), 5000);
  };

  const fetchDriveFiles = async () => {
    try {
      const res = await getGoogleDriveFiles();
      if (res.files) setDriveFiles(res.files);
    } catch {
      setDriveFiles([]);
    }
  };

  const handleVerifyGemini = async (e) => {
    e.preventDefault();
    if (!geminiApiKeyInput.trim()) return;
    setBusyAction('gemini');
    try {
      const res = await verifyGeminiKey(geminiApiKeyInput.trim(), geminiModel);
      if (res.success) {
        setGoogleStatus(res.status);
        setGeminiApiKeyInput('');
        flash('success', `Gemini API Key verified live (${res.availableModelsCount} models available).`);
      }
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerifyOAuthToken = async (e) => {
    e.preventDefault();
    if (!oauthTokenInput.trim()) return;
    setBusyAction('oauth');
    try {
      const res = await verifyGoogleToken({ accessToken: oauthTokenInput.trim() });
      if (res.success) {
        setGoogleStatus(res.status);
        setOauthTokenInput('');
        flash('success', res.message);
        fetchDriveFiles();
      }
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleDisconnect = async () => {
    setBusyAction('disconnect');
    try {
      const res = await disconnectGoogleAccount();
      setGoogleStatus(res.status);
      setDriveFiles([]);
      flash('success', 'Google OAuth session disconnected.');
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleImportDriveFile = async (fileId) => {
    setBusyAction(`import_${fileId}`);
    try {
      const parsed = await importResumeFromDrive(fileId);
      sessionStorage.setItem('nexcareer_pending_resume_review', JSON.stringify(parsed));
      flash('success', `Imported "${parsed.fileName}" from Google Drive for review.`);
      onNavigate('resume');
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportDrive = async () => {
    setBusyAction('drive_export');
    try {
      const res = await exportResumeToDrive();
      flash('success', res.message);
      fetchDriveFiles();
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleTriggerBackup = async () => {
    setBusyAction('backup');
    try {
      const res = await triggerDbBackup();
      if (res.success) {
        flash('success', `Database backup snapshot created: ${res.backupFile}`);
        const [m, b] = await Promise.all([getServerMetrics(), getDbBackups()]);
        setServerTelemetry(m);
        if (b?.backups) setBackups(b.backups);
      }
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleRestoreBackup = async (fileName) => {
    setBusyAction(`restore_${fileName}`);
    try {
      const res = await restoreDbBackup(fileName);
      if (res.success) {
        flash('success', `Database restored from ${res.restoredFile}`);
        const m = await getServerMetrics();
        setServerTelemetry(m);
      }
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#6D91FF]">
            Account Integrations &amp; System Health
          </span>
          <h1 className="text-2xl font-extrabold text-[#F7F9FC] tracking-tight mt-1">
            Platform Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1">
            Connect optional Google OAuth / Gemini API credentials and inspect backend database health &amp; backups.
          </p>
        </div>

        {statusFeedback && (
          <div
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
              statusFeedback.type === 'success' ? 'badge-success' : 'badge-error'
            }`}
          >
            {statusFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusFeedback.msg}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="premium-card rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl badge-brand flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold premium-text-primary">Google Ecosystem &amp; Gemini API</h2>
                  <span className="text-xs premium-text-muted">
                    Verified strictly against live Google OAuth2 and Generative Language endpoints
                  </span>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  googleStatus?.isConnected
                    ? 'badge-success'
                    : googleStatus?.geminiConfigured
                    ? 'badge-brand'
                    : 'premium-subtle'
                }`}
              >
                {googleStatus?.isConnected
                  ? 'OAuth Connected'
                  : googleStatus?.geminiConfigured
                  ? 'Gemini Key Active'
                  : 'Not Connected'}
              </span>
            </div>

            <div className="p-4 rounded-xl premium-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <strong className="premium-text-primary block">
                  {googleStatus?.isConnected
                    ? `Signed in: ${googleStatus.googleEmail}`
                    : 'No Live Google OAuth Session Active'}
                </strong>
                <span className="text-[11px] premium-text-muted">
                  {googleStatus?.isConnected
                    ? `Scopes: ${(googleStatus.scopes || []).join(', ')}`
                    : 'Optional: supply a verified Google OAuth token or Gemini API key below. Local IT AI engines remain active either way.'}
                </span>
              </div>

              {googleStatus?.isConnected && (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={busyAction === 'disconnect'}
                  className="px-3.5 py-2 badge-error rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" /> Disconnect
                </button>
              )}
            </div>

            <form
              onSubmit={handleVerifyGemini}
              className="space-y-3 pt-5"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold premium-text-primary flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-[#6D91FF]" />
                  <span>Google Gemini API Key</span>
                </label>
                <span className="text-[11px] font-mono premium-text-muted">
                  Mode: {googleStatus?.geminiConfigured ? 'Gemini Live' : 'Deterministic Local AI'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={geminiApiKeyInput}
                  onChange={(e) => setGeminiApiKeyInput(e.target.value)}
                  placeholder="AIzaSy... (Verified live against Google Gemini)"
                  className="flex-1 premium-input rounded-xl px-3.5 py-2.5 text-xs"
                />
                <select
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  className="premium-input rounded-xl px-3 py-2 text-xs"
                >
                  <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                </select>
                <button
                  type="submit"
                  disabled={busyAction === 'gemini' || !geminiApiKeyInput.trim()}
                  className="px-4 py-2.5 btn-royal disabled:opacity-40 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  {busyAction === 'gemini' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Verify Key</span>
                </button>
              </div>
            </form>

            <form
              onSubmit={handleVerifyOAuthToken}
              className="space-y-3 pt-5"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <label className="text-xs font-bold premium-text-primary flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-[#6D91FF]" />
                <span>Google OAuth 2.0 Access Token (Drive Resume Import &amp; Backup)</span>
              </label>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={oauthTokenInput}
                  onChange={(e) => setOauthTokenInput(e.target.value)}
                  placeholder="ya29... (Validated against oauth2/v3/userinfo)"
                  className="flex-1 premium-input rounded-xl px-3.5 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={busyAction === 'oauth' || !oauthTokenInput.trim()}
                  className="px-4 py-2.5 btn-royal disabled:opacity-40 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  {busyAction === 'oauth' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>Verify OAuth</span>
                </button>
              </div>

              {googleStatus?.hasDriveAccess && (
                <div className="p-3 premium-subtle rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#16A36A]">Google Drive Files ({driveFiles.length})</span>
                    <button
                      type="button"
                      onClick={handleExportDrive}
                      className="premium-text-link hover:underline font-bold cursor-pointer"
                    >
                      Upload Primary Resume JSON
                    </button>
                  </div>
                  {driveFiles.map((f) => (
                    <div
                      key={f.id}
                      className="text-[11px] premium-text-secondary flex justify-between items-center pt-1.5 gap-2"
                      style={{ borderTop: '1px solid var(--border-subtle)' }}
                    >
                      <span className="truncate">{f.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="premium-text-muted">{f.modifiedTime?.slice(0, 10)}</span>
                        <button
                          type="button"
                          onClick={() => handleImportDriveFile(f.id)}
                          disabled={busyAction === `import_${f.id}`}
                          className="px-2 py-0.5 rounded btn-royal text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> Import
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <div className="pt-5 space-y-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold premium-text-primary">Verified IT Employer Portals</span>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="text-xs premium-text-link hover:underline font-bold cursor-pointer"
                >
                  Browse Recommended Jobs →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {discoveryPortals.map((p, idx) => (
                  <a
                    key={idx}
                    href={p.officialCareerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl premium-subtle hover:opacity-90 flex items-center justify-between transition"
                  >
                    <div className="truncate pr-2">
                      <strong className="premium-text-primary block truncate">{p.company}</strong>
                      <span className="text-[11px] premium-text-muted font-mono">{p.officialDomain}</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#6D91FF] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Server Telemetry & Backup Recovery */}
        <div className="lg:col-span-5 space-y-6">
          <div className="premium-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold premium-text-primary flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#6D91FF]" />
                <span>Backend &amp; Database Health</span>
              </h2>
              <button
                type="button"
                onClick={handleTriggerBackup}
                disabled={busyAction === 'backup'}
                className="px-3 py-1.5 btn-royal rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5" /> Backup DB
              </button>
            </div>

            {serverTelemetry ? (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl premium-subtle">
                  <span className="text-[11px] premium-text-muted block font-semibold">API Latency (p95)</span>
                  <strong className="premium-text-primary font-mono text-sm">
                    {serverTelemetry.server?.latencyMs?.p95} ms
                  </strong>
                </div>
                <div className="p-3.5 rounded-xl premium-subtle">
                  <span className="text-[11px] premium-text-muted block font-semibold">Cache Hit Rate</span>
                  <strong className="text-[#6D91FF] font-mono text-sm">
                    {serverTelemetry.server?.cache?.hitRate}%
                  </strong>
                </div>
                <div className="p-3.5 rounded-xl premium-subtle">
                  <span className="text-[11px] premium-text-muted block font-semibold">Heap Memory</span>
                  <strong className="premium-text-primary font-mono text-sm">
                    {serverTelemetry.server?.memoryMb?.heapUsed} MB
                  </strong>
                </div>
                <div className="p-3.5 rounded-xl premium-subtle">
                  <span className="text-[11px] premium-text-muted block font-semibold">Verified IT Records</span>
                  <strong className="text-[#16A36A] font-mono text-sm">
                    {serverTelemetry.database?.collections?.jobs || 0} Jobs
                  </strong>
                </div>
              </div>
            ) : (
              <p className="text-xs premium-text-muted">Loading server telemetry...</p>
            )}

            {backups.length > 0 && (
              <div className="pt-3 space-y-2 text-xs" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <span className="font-bold premium-text-secondary block">Database Backup Snapshots ({backups.length})</span>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {backups.map(b => (
                    <div key={b.fileName} className="p-2 rounded-lg premium-subtle flex justify-between items-center gap-2 text-[11px]">
                      <span className="font-mono truncate">{b.fileName}</span>
                      <button
                        type="button"
                        onClick={() => handleRestoreBackup(b.fileName)}
                        disabled={busyAction === `restore_${b.fileName}`}
                        className="px-2 py-0.5 rounded btn-secondary font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" /> Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="premium-card rounded-2xl p-6 space-y-2 text-xs premium-text-muted">
            <h3 className="text-sm font-bold premium-text-primary">Privacy &amp; Safety Principles</h3>
            <ul className="list-disc ml-4 space-y-1.5 leading-relaxed">
              <li>Only software, IT, AI, cloud, QA, data, and cybersecurity private-sector jobs are permitted.</li>
              <li>Resume parsing extracts only facts present in your file without inventing skills or grades.</li>
              <li>Applications open directly on the employer website; no automated spam submissions occur.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
