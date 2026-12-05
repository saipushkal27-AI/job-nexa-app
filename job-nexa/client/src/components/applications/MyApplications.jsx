import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, ExternalLink, Plus, Search,
  Building2, MapPin, AlertCircle
} from 'lucide-react';
import {
  getMyApplications, confirmExternalApplication, updateCandidateApplicationStatus
} from '../../utils/api.js';

export default function MyApplications({ onNavigate = () => {} }) {
  const [applications, setApplications] = useState([]);
  const [filterStage, setFilterStage] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getMyApplications();
      if (data.applications) {
        setApplications(data.applications);
        if (data.applications.length > 0 && !selectedApp) {
          setSelectedApp(data.applications[0]);
        }
      }
    } catch (err) {
      setErrorMsg('Failed to load applications: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSubmission = async (appId) => {
    setErrorMsg('');
    try {
      const res = await confirmExternalApplication(appId);
      if (res.application) {
        setApplications(prev => prev.map(a => a.id === appId ? { ...a, ...res.application } : a));
        if (selectedApp?.id === appId) {
          setSelectedApp(prev => ({ ...prev, ...res.application }));
        }
      }
    } catch (err) {
      setErrorMsg('Confirmation failed: ' + err.message);
    }
  };

  const handleStageChange = async (appId, newStatus) => {
    setErrorMsg('');
    const previous = applications.find(a => a.id === appId)?.status;
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    if (selectedApp?.id === appId) {
      setSelectedApp(prev => ({ ...prev, status: newStatus }));
    }
    try {
      const res = await updateCandidateApplicationStatus(appId, { status: newStatus });
      if (res.application) {
        setApplications(prev => prev.map(a => a.id === appId ? { ...a, ...res.application } : a));
      }
    } catch (err) {
      // Revert optimistic state on genuine failure
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: previous } : a));
      if (selectedApp?.id === appId) {
        setSelectedApp(prev => ({ ...prev, status: previous }));
      }
      setErrorMsg('Unable to update application status: ' + err.message);
    }
  };

  const stagesList = [
    { key: 'all', label: 'All' },
    { key: 'portal_opened', label: 'Awaiting Confirmation' },
    { key: 'submitted', label: 'Submitted' },
    { key: 'under_review', label: 'Under Review' },
    { key: 'interview_scheduled', label: 'Interview' },
    { key: 'offered', label: 'Offer' }
  ];

  const getStageBadge = (status) => {
    switch (status) {
      case 'offered':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold badge-success">Offer Received</span>;
      case 'interview_scheduled':
      case 'interview':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold badge-brand">Interview Scheduled</span>;
      case 'under_review':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold premium-subtle">Under Review</span>;
      case 'portal_opened':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold badge-warning">Confirm Official Submit</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold badge-success">Submitted</span>;
    }
  };

  const filteredApps = applications.filter(app => {
    const title = (app.job?.title || app.jobTitle || '').toLowerCase();
    const company = (app.job?.company || app.company || '').toLowerCase();
    const status = app.status || 'submitted';
    const matchesStage = filterStage === 'all' || status === filterStage;
    const matchesSearch = !searchQuery.trim() || title.includes(searchQuery.toLowerCase()) || company.includes(searchQuery.toLowerCase());
    return matchesStage && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F7F9FC]">My IT Applications</h1>
          <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1">
            Confirm completed company portal submissions and track interview progress honestly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="px-4 py-2 bg-[#F7F9FC] text-[#0B1220] hover:bg-[#DCE3ED] rounded-xl text-xs font-bold flex items-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#315EF4]" /> Find Recommended IT Jobs
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="premium-card rounded-2xl p-3.5 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="w-full md:w-80 flex items-center gap-2 px-3 py-2 premium-input rounded-xl">
          <Search className="w-4 h-4 premium-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tracked IT roles..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto">
          {stagesList.map(s => (
            <button
              key={s.key}
              type="button"
              onClick={() => setFilterStage(s.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                filterStage === s.key ? 'btn-royal' : 'btn-secondary'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="premium-card rounded-2xl p-8 text-center text-xs premium-text-muted">Loading applications...</div>
          ) : filteredApps.length === 0 ? (
            <div className="premium-card rounded-2xl p-8 text-center space-y-2">
              <AlertCircle className="w-8 h-8 premium-text-muted mx-auto" />
              <p className="text-sm font-bold premium-text-primary">No applications in this stage</p>
              <p className="text-xs premium-text-muted">Use Recommended Jobs to apply on official IT company portals.</p>
            </div>
          ) : (
            filteredApps.map(app => {
              const title = app.job?.title || app.jobTitle || 'IT Role';
              const company = app.job?.company || app.company || 'Company';
              const location = app.job?.location || app.location || '';
              const isSelected = selectedApp?.id === app.id;
              return (
                <div
                  key={app.id}
                  onClick={() => setSelectedApp(app)}
                  className="premium-card premium-card-interactive rounded-2xl p-5 cursor-pointer transition"
                  style={isSelected ? { borderColor: 'var(--brand-primary)', boxShadow: '0 0 0 2px rgba(49, 94, 244, 0.2)' } : undefined}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-bold premium-text-primary text-sm">{title}</h3>
                      <div className="flex items-center gap-2 text-xs premium-text-muted mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-[#315EF4]" />
                        <span>{company}</span>
                        {location && (
                          <>
                            <span>•</span>
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{location}</span>
                          </>
                        )}
                      </div>
                    </div>
                    {getStageBadge(app.status)}
                  </div>
                  <div
                    className="flex justify-between text-xs premium-text-muted pt-3"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <span className="font-semibold premium-text-link">{app.matchScore || 85}% Match</span>
                    <span>Logged: {(app.appliedAt || app.createdAt || '').slice(0, 10)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-5">
          {selectedApp ? (
            <div className="premium-card rounded-2xl p-6 space-y-5 sticky top-24">
              <div
                className="flex justify-between items-start gap-2 pb-4"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}
              >
                <div>
                  <h3 className="text-base font-extrabold premium-text-primary">
                    {selectedApp.job?.title || selectedApp.jobTitle}
                  </h3>
                  <span className="text-xs font-semibold premium-text-link">
                    {selectedApp.job?.company || selectedApp.company}
                  </span>
                </div>
                <span className="text-base font-extrabold premium-text-link">{selectedApp.matchScore || 85}%</span>
              </div>

              {selectedApp.status === 'portal_opened' && (
                <div className="p-4 rounded-xl badge-warning text-xs space-y-2">
                  <strong className="block">Pending Official Portal Confirmation</strong>
                  <p>
                    Click confirm below only after you have submitted your form on the employer's website.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleConfirmSubmission(selectedApp.id)}
                    className="w-full py-2 bg-[#16A36A] hover:opacity-90 text-white rounded-xl font-bold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Confirm Application Submitted
                  </button>
                </div>
              )}

              <div>
                <label className="text-xs font-bold premium-text-secondary block mb-1.5">Application Status</label>
                <select
                  value={selectedApp.status || 'submitted'}
                  onChange={(e) => handleStageChange(selectedApp.id, e.target.value)}
                  className="w-full premium-input rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <option value="portal_opened">Portal Opened (Awaiting Confirmation)</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="interview_scheduled">Interview Scheduled</option>
                  <option value="offered">Offer Received</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl premium-subtle text-xs">
                <strong className="premium-text-primary block mb-1">Notes</strong>
                <span className="premium-text-muted">{selectedApp.notes || 'Tracked application entry.'}</span>
              </div>

              {(selectedApp.job?.officialApplicationUrl || selectedApp.officialApplicationUrl) && (
                <a
                  href={selectedApp.job?.officialApplicationUrl || selectedApp.officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 btn-royal rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Open Official Application Website
                </a>
              )}
            </div>
          ) : (
            <div className="premium-card rounded-2xl p-8 text-center text-xs premium-text-muted">
              Select an application to view details or confirm submission.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
