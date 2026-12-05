import React, { useState, useEffect } from 'react';
import {
  Search, ShieldCheck, ExternalLink, Bookmark, BookmarkCheck,
  Clock, MapPin, DollarSign, Briefcase, CheckCircle2, RefreshCw,
  ChevronLeft, ChevronRight, FileText, Bot, AlertTriangle
} from 'lucide-react';
import {
  getJobs, toggleSaveJob, applyJob, confirmExternalApplication,
  getResumes, getApplicationAssistantPlan
} from '../../utils/api.js';
import { SpatialModal } from '../../spatial/SpatialUI.jsx';

export default function JobSearchEngine({ initialSearch = {}, onNavigate = () => {} }) {
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 10;

  const [savedJobIds, setSavedJobIds] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');

  // IT-Only Filters (Zero Government Jobs)
  const [searchQuery, setSearchQuery] = useState(initialSearch.query || initialSearch.location || '');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedJobType, setSelectedJobType] = useState('All');
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortOption, setSortOption] = useState('match');

  // Job Detail Modal
  const [selectedJob, setSelectedJob] = useState(null);

  // Agent 6: AI Application Assistant Modal
  const [assistantJob, setAssistantJob] = useState(null);
  const [assistantPlan, setAssistantPlan] = useState(null);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [userResumes, setUserResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [portalOpenedApp, setPortalOpenedApp] = useState(null);
  const [applyConfirmed, setApplyConfirmed] = useState(false);
  const [applying, setApplying] = useState(false);
  const [assistantError, setAssistantError] = useState('');

  useEffect(() => {
    fetchJobs();
    loadResumes();
  }, [selectedIndustry, selectedJobType, selectedExperience, isRemoteOnly, savedOnly, sortOption, page]);

  const fetchJobs = async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const res = await getJobs({
        q: searchQuery,
        industry: selectedIndustry,
        jobType: selectedJobType,
        experienceLevel: selectedExperience,
        isRemote: isRemoteOnly ? 'true' : '',
        savedOnly: savedOnly ? 'true' : '',
        sort: sortOption,
        page,
        limit: PAGE_SIZE
      });
      if (res.jobs) {
        setJobs(res.jobs);
        setTotal(res.total || res.jobs.length);
        setTotalPages(res.totalPages || 1);
        setSavedJobIds(res.savedJobIds || []);
        setAppliedJobIds(res.appliedJobIds || []);
      }
    } catch (err) {
      setErrorBanner('Failed to fetch IT jobs: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadResumes = async () => {
    try {
      const res = await getResumes();
      if (res.resumes?.length > 0) {
        setUserResumes(res.resumes);
        setSelectedResumeId(res.resumes[0].id);
      }
    } catch {}
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const handleToggleSave = async (e, jobId) => {
    e.stopPropagation();
    setErrorBanner('');
    try {
      const res = await toggleSaveJob(jobId);
      setSavedJobIds(prev => res.saved ? [...prev, jobId] : prev.filter(id => id !== jobId));
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const closeAssistantModal = () => {
    setAssistantJob(null);
    setAssistantPlan(null);
    setPortalOpenedApp(null);
    setApplyConfirmed(false);
    setAssistantError('');
  };

  const handleOpenAssistant = async (e, job) => {
    e.stopPropagation();
    setAssistantJob(job);
    setAssistantLoading(true);
    setPortalOpenedApp(null);
    setApplyConfirmed(false);
    setAssistantError('');
    try {
      const plan = await getApplicationAssistantPlan(job.id, selectedResumeId);
      setAssistantPlan(plan);
    } catch (err) {
      setAssistantError('Assistant unavailable: ' + err.message);
    } finally {
      setAssistantLoading(false);
    }
  };

  const handleOpenOfficialSite = async () => {
    if (!assistantJob) return;
    setApplying(true);
    setAssistantError('');
    try {
      window.open(assistantJob.officialApplicationUrl, '_blank', 'noopener,noreferrer');
      const res = await applyJob(assistantJob.id, {
        resumeId: selectedResumeId,
        confirmedOnOfficialSite: false
      });
      if (res.application) {
        setPortalOpenedApp(res.application);
        setAppliedJobIds(prev => [...new Set([...prev, assistantJob.id])]);
      }
    } catch (err) {
      if (err.message?.includes('already logged')) {
        setPortalOpenedApp({ id: 'existing' });
      } else {
        setAssistantError(err.message);
      }
    } finally {
      setApplying(false);
    }
  };

  const handleConfirmSubmitted = async () => {
    if (!portalOpenedApp || portalOpenedApp.id === 'existing') {
      setApplyConfirmed(true);
      return;
    }
    setApplying(true);
    setAssistantError('');
    try {
      await confirmExternalApplication(portalOpenedApp.id);
      setApplyConfirmed(true);
    } catch (err) {
      setAssistantError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedIndustry('All');
    setSelectedJobType('All');
    setSelectedExperience('All');
    setIsRemoteOnly(false);
    setSavedOnly(false);
    setSortOption('match');
    setPage(1);
  };

  const visibleJobs = savedOnly ? jobs.filter(j => savedJobIds.includes(j.id)) : jobs;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="premium-banner rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A36A]">
              <ShieldCheck className="w-4 h-4" /> Verified Private-Sector IT &amp; Software Opportunities Only
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F7F9FC] mt-1">
              Recommended IT Jobs For Your Profile
            </h1>
            <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1">
              Every listing is matched to your resume, skills, education, marks, and experience level — with direct official company career links.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="px-4 py-2 bg-[#F7F9FC] text-[#0B1220] hover:bg-[#DCE3ED] rounded-xl text-xs font-bold cursor-pointer shrink-0"
          >
            Update My Resume
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
          <div className="flex-1 flex items-center gap-2 premium-input rounded-xl px-3.5 py-2.5">
            <Search className="w-4 h-4 premium-text-muted shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search IT roles, skills, or companies (e.g. Python, React, QA, Cybersecurity, Infosys)"
              className="w-full text-xs sm:text-sm bg-transparent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 btn-royal rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Search IT Jobs
          </button>
        </form>
      </div>

      {errorBanner && (
        <div className="p-3.5 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Clean IT Filters */}
      <div className="premium-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-bold premium-text-muted block mb-1">IT Category</label>
            <select
              value={selectedIndustry}
              onChange={(e) => { setSelectedIndustry(e.target.value); setPage(1); }}
              className="w-full premium-input rounded-xl p-2 text-xs"
            >
              <option value="All">All IT Categories</option>
              <option value="Software Development">Software Development</option>
              <option value="AI & Data">AI &amp; Data</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Cloud & Infrastructure">Cloud &amp; Infrastructure</option>
              <option value="Other IT">QA, UI/UX, DBA, Support</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold premium-text-muted block mb-1">Employment Type</label>
            <select
              value={selectedJobType}
              onChange={(e) => { setSelectedJobType(e.target.value); setPage(1); }}
              className="w-full premium-input rounded-xl p-2 text-xs"
            >
              <option value="All">All Types</option>
              <option value="Internship">Internship</option>
              <option value="Graduate Trainee">Graduate Trainee</option>
              <option value="Campus Placement">Campus Placement</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold premium-text-muted block mb-1">Experience Level</label>
            <select
              value={selectedExperience}
              onChange={(e) => { setSelectedExperience(e.target.value); setPage(1); }}
              className="w-full premium-input rounded-xl p-2 text-xs"
            >
              <option value="All">All Levels</option>
              <option value="Fresher">Fresher (0-1 yrs)</option>
              <option value="Entry">Entry (1-3 yrs)</option>
              <option value="Mid">Mid (3-5 yrs)</option>
              <option value="Senior">Senior (5+ yrs)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold premium-text-muted block mb-1">Sort By</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full premium-input rounded-xl p-2 text-xs font-semibold"
            >
              <option value="match">Best Profile Match %</option>
              <option value="recent">Most Recently Posted</option>
              <option value="salary">Highest Compensation</option>
            </select>
          </div>

          <div className="flex flex-col justify-end gap-1.5">
            <label className="flex items-center gap-2 cursor-pointer premium-input p-2 rounded-xl text-xs font-semibold">
              <input
                type="checkbox"
                checked={isRemoteOnly}
                onChange={(e) => { setIsRemoteOnly(e.target.checked); setPage(1); }}
                className="accent-[#315EF4] w-3.5 h-3.5"
              />
              <span>Remote Only</span>
            </label>
          </div>
        </div>

        <div
          className="flex flex-wrap justify-between items-center gap-2 text-xs premium-text-muted pt-2"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3 flex-wrap">
            <span>Showing <strong className="premium-text-primary">{visibleJobs.length}</strong> of <strong className="premium-text-primary">{savedOnly ? savedJobIds.length : total}</strong> verified IT openings</span>
            <button
              type="button"
              onClick={() => { setSavedOnly(prev => !prev); setPage(1); }}
              className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                savedOnly ? 'btn-royal' : 'btn-secondary'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>Saved Jobs Only ({savedJobIds.length})</span>
            </button>
          </div>
          <button type="button" onClick={handleResetFilters} className="premium-text-link font-bold hover:underline cursor-pointer">
            Reset Filters
          </button>
        </div>
      </div>

      {/* Job Cards */}
      <div className="space-y-4">
        {loading ? (
          <div className="premium-card rounded-2xl p-12 text-center premium-text-muted">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#315EF4]" />
            <p className="text-xs font-semibold">Matching verified IT vacancies against your resume...</p>
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className="premium-card rounded-2xl p-12 text-center space-y-2">
            <p className="text-sm font-bold premium-text-primary">No verified IT vacancies match your current filters.</p>
            <button type="button" onClick={handleResetFilters} className="px-4 py-2 btn-royal rounded-xl text-xs font-bold cursor-pointer">
              Show All Verified IT Jobs
            </button>
          </div>
        ) : (
          visibleJobs.map(job => {
            const isSaved = savedJobIds.includes(job.id);
            const isApplied = appliedJobIds.includes(job.id);
            const eligible = job.match?.eligible !== false;

            return (
              <div
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className="premium-card premium-card-interactive rounded-2xl p-6 cursor-pointer space-y-4"
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <img
                      src={job.companyLogo || 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80'}
                      alt={job.company}
                      loading="lazy"
                      className="w-12 h-12 rounded-xl object-contain bg-white border border-white/20 p-1 shrink-0"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold premium-text-link">{job.company}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold badge-success">
                          <ShieldCheck className="w-3 h-3" /> Verified IT Source
                        </span>
                        <span className="text-[10px] font-semibold premium-subtle px-2 py-0.5 rounded-full">
                          {job.itCategory || job.industry}
                        </span>
                      </div>

                      <h2 className="text-base sm:text-lg font-extrabold premium-text-primary">{job.title}</h2>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs premium-text-muted">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                        <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.jobType} • {job.experienceLevel}</span>
                        {job.salaryMin && (
                          <span className="flex items-center gap-1 font-semibold premium-text-primary">
                            <DollarSign className="w-3.5 h-3.5 text-[#16A36A]" />
                            {job.salaryCurrency === 'INR' ? '₹' : '$'}
                            {job.salaryMin.toLocaleString()} – {job.salaryMax?.toLocaleString()} ({job.salaryPeriod})
                          </span>
                        )}
                        {job.applicationDeadline && (
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Deadline: {job.applicationDeadline}</span>
                        )}
                      </div>

                      <p className="text-xs premium-text-muted">
                        Education: {(job.requiredQualifications || []).join('; ')}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(job.requiredSkills || []).map(skill => (
                          <span key={skill} className="px-2 py-0.5 rounded premium-subtle text-[11px] font-semibold">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Compatibility Score & Actions */}
                  <div
                    className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 shrink-0"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    {job.match && (
                      <div className="text-left md:text-right">
                        <span className={`inline-block px-3 py-1 rounded-xl text-xs font-extrabold ${
                          eligible ? 'badge-brand' : 'badge-warning'
                        }`}>
                          {job.match.matchScore}% Match ({job.match.tier})
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleToggleSave(e, job.id)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                        className={`p-2 rounded-xl cursor-pointer ${
                          isSaved ? 'badge-brand' : 'btn-secondary'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>

                      {isApplied ? (
                        <span className="px-3 py-2 text-xs font-bold rounded-xl badge-success flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Tracked
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleOpenAssistant(e, job)}
                          className="px-4 py-2 text-xs font-bold rounded-xl btn-royal transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Bot className="w-3.5 h-3.5" /> Apply with AI
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Transparent Explanation & Missing Requirements */}
                {job.match && (
                  <div
                    className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <div className="badge-brand rounded-xl p-2.5">
                      <strong className="premium-text-primary">Why this matches: </strong>
                      <span className="premium-text-secondary">{job.match.explanation}</span>
                    </div>
                    <div className="premium-subtle rounded-xl p-2.5">
                      <strong className="premium-text-primary">Missing requirements: </strong>
                      <span className="premium-text-muted">
                        {job.match.missingRequirements?.length > 0
                          ? job.match.missingRequirements.slice(0, 3).join(' • ')
                          : 'All listed criteria matched!'}
                      </span>
                    </div>
                  </div>
                )}

                <div className="text-[11px] premium-text-muted flex justify-between flex-wrap gap-2">
                  <span>Source: {job.sourceName}</span>
                  <span>Last Verified: {job.sourceVerification?.lastCheckedAt ? new Date(job.sourceVerification.lastCheckedAt).toLocaleDateString() : job.publicationDate}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-3.5 py-2 rounded-xl btn-secondary text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-xs font-semibold premium-text-muted">Page {page} of {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="px-3.5 py-2 rounded-xl btn-secondary text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Job Details Modal */}
      <SpatialModal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.title}
        subtitle={selectedJob ? `${selectedJob.company} • ${selectedJob.location}` : ''}
      >
        {selectedJob && (
          <div className="space-y-4 text-xs premium-text-secondary">
            <div className="p-3.5 rounded-xl badge-success flex justify-between flex-wrap gap-2">
              <span><strong>Verified Source:</strong> {selectedJob.sourceName}</span>
              <span><strong>Published:</strong> {selectedJob.publicationDate}</span>
            </div>
            <div>
              <strong className="premium-text-primary block mb-1">Role Description</strong>
              <p className="leading-relaxed">{selectedJob.description}</p>
            </div>
            {selectedJob.responsibilities && (
              <div>
                <strong className="premium-text-primary block mb-1">Key Responsibilities</strong>
                <ul className="list-disc ml-4 space-y-1">
                  {selectedJob.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
            <div className="pt-3 flex justify-end gap-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={(e) => { const j = selectedJob; setSelectedJob(null); handleOpenAssistant(e, j); }}
                className="px-5 py-2.5 btn-royal rounded-xl font-bold cursor-pointer"
              >
                Open AI Application Assistant
              </button>
            </div>
          </div>
        )}
      </SpatialModal>

      {/* Agent 6: AI Application Assistant Modal */}
      <SpatialModal
        isOpen={Boolean(assistantJob)}
        onClose={closeAssistantModal}
        title="AI Application Assistant"
        subtitle={assistantJob ? `${assistantJob.title} at ${assistantJob.company}` : ''}
      >
        {!assistantJob ? null : assistantError ? (
          <div className="p-4 rounded-xl badge-error text-xs font-semibold space-y-3">
            <p>{assistantError}</p>
            <button type="button" onClick={closeAssistantModal} className="px-4 py-2 btn-secondary rounded-xl cursor-pointer">
              Close
            </button>
          </div>
        ) : assistantLoading ? (
          <div className="py-10 text-center text-xs premium-text-muted">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#315EF4]" />
            Checking resume match, required documents, and application steps...
          </div>
        ) : applyConfirmed ? (
          <div className="py-6 text-center space-y-3 text-xs">
            <CheckCircle2 className="w-12 h-12 text-[#16A36A] mx-auto" />
            <h4 className="text-base font-bold premium-text-primary">Application Confirmed</h4>
            <p className="premium-text-muted">Logged in My Applications for tracking.</p>
            <button
              type="button"
              onClick={() => { closeAssistantModal(); onNavigate('applications'); }}
              className="px-4 py-2 btn-royal rounded-xl font-bold cursor-pointer"
            >
              Go to My Applications
            </button>
          </div>
        ) : portalOpenedApp ? (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl badge-warning space-y-1">
              <strong>Official Company Website Opened</strong>
              <p>Complete your submission directly on {assistantJob.company}'s site, then confirm below. We never fabricate or auto-submit applications.</p>
            </div>
            <div className="flex justify-between items-center gap-2">
              <a
                href={assistantJob.officialApplicationUrl}
                target="_blank"
                rel="noreferrer"
                className="premium-text-link underline font-bold flex items-center gap-1"
              >
                Re-open Official Site <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleConfirmSubmitted}
                disabled={applying}
                className="px-4 py-2.5 bg-[#16A36A] hover:opacity-90 text-white rounded-xl font-bold cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm Application Submitted
              </button>
            </div>
          </div>
        ) : assistantPlan && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="font-bold premium-text-secondary block mb-1">Resume Version to Use</label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full premium-input rounded-xl p-2.5 text-xs"
              >
                {userResumes.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>

            {assistantPlan.missingInformation?.length > 0 && (
              <div className="p-3 rounded-xl badge-warning space-y-1">
                <strong className="flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Check Before Applying:</strong>
                <ul className="list-disc ml-4">
                  {assistantPlan.missingInformation.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>
            )}

            <div>
              <strong className="premium-text-primary block mb-1 flex items-center gap-1"><FileText className="w-3.5 h-3.5 text-[#315EF4]" /> Required Documents</strong>
              <ul className="list-disc ml-4 premium-text-secondary space-y-0.5">
                {assistantPlan.requiredDocuments.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>

            <div>
              <strong className="premium-text-primary block mb-1">Application Steps</strong>
              <ol className="list-decimal ml-4 premium-text-secondary space-y-1">
                {assistantPlan.applicationSteps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>

            <p className="text-[11px] premium-text-muted premium-subtle p-2.5 rounded-xl">
              {assistantPlan.authorizationNotice}
            </p>

            <div className="flex justify-end gap-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button type="button" onClick={closeAssistantModal} className="px-4 py-2 btn-secondary rounded-xl font-semibold cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleOpenOfficialSite}
                disabled={applying}
                className="px-5 py-2.5 btn-royal rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Official {assistantJob.company} Website
              </button>
            </div>
          </div>
        )}
      </SpatialModal>
    </div>
  );
}
