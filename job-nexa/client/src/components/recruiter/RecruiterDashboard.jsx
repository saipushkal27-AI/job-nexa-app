import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Plus, Users, AlertTriangle, Eye, CheckCircle2
} from 'lucide-react';
import {
  getRecruiterCompany, registerRecruiterCompany, getRecruiterJobs,
  postRecruiterJob, getRecruiterApplications, updateApplicationStatus
} from '../../utils/api.js';
import { SpatialModal } from '../../spatial/SpatialUI.jsx';

export default function RecruiterDashboard() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [company, setCompany] = useState(null);
  const [myJobs, setMyJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCandidateResume, setSelectedCandidateResume] = useState(null);
  const [bannerMsg, setBannerMsg] = useState(null);

  const [postJobData, setPostJobData] = useState({
    title: '',
    department: 'Engineering',
    sector: 'Private IT',
    industry: 'Software Engineering',
    jobType: 'Full-time',
    experienceLevel: 'Fresher / Entry Level (0-2 yrs)',
    location: 'Bengaluru, India / Remote',
    isRemote: true,
    salaryMin: '600000',
    salaryMax: '1000000',
    salaryCurrency: 'INR',
    salaryPeriod: 'annual',
    applicationDeadline: '2026-12-31',
    requiredSkills: 'Python, SQL, React, Git',
    requiredQualifications: 'B.Tech / B.E. / MCA in Computer Science or IT',
    description: 'We are seeking a motivated IT/software engineer to build and test production applications.',
    responsibilities: 'Develop backend APIs and responsive frontend components.\nWrite unit tests and participate in code reviews.',
    eligibilityCriteria: 'Strong foundation in programming and problem solving.'
  });
  const [postingJob, setPostingJob] = useState(false);
  const [jobPostError, setJobPostError] = useState('');

  const [verifyData, setVerifyData] = useState({
    name: 'Apex Cloud Solutions',
    website: 'https://apexcloud.io',
    industry: 'Cloud Infrastructure & AI',
    companySize: '500-1,000 employees',
    headquarters: 'Austin, TX, USA',
    taxOrRegNumber: 'EIN-84-9281920',
    verificationDocUrl: 'https://apexcloud.io/verify/corp-reg-2026.pdf',
    description: 'Enterprise multi-cloud orchestration and software provider.'
  });

  useEffect(() => {
    loadRecruiterData();
  }, []);

  const flashBanner = (type, text) => {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const loadRecruiterData = async () => {
    try {
      const [compRes, jobsRes, appsRes] = await Promise.all([
        getRecruiterCompany(),
        getRecruiterJobs(),
        getRecruiterApplications()
      ]);
      if (compRes.company) setCompany(compRes.company);
      if (jobsRes.jobs) setMyJobs(jobsRes.jobs);
      if (appsRes.applications) setApplications(appsRes.applications);
    } catch (err) {
      flashBanner('error', err.message || 'Recruiter portal requires an IT Employer account.');
    }
  };

  const handleUpdateAppStatus = async (appId, newStatus, interviewDate) => {
    try {
      const res = await updateApplicationStatus(appId, { status: newStatus, interviewDate });
      if (res.application) {
        setApplications(applications.map(a => a.id === appId ? { ...a, status: newStatus, interviewDate } : a));
        flashBanner('success', `Applicant status updated to ${newStatus.replace('_', ' ')}.`);
      }
    } catch (err) {
      flashBanner('error', 'Status update failed: ' + err.message);
    }
  };

  const handlePublishJob = async (e) => {
    e.preventDefault();
    setPostingJob(true);
    setJobPostError('');
    try {
      const payload = {
        ...postJobData,
        requiredSkills: postJobData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        responsibilities: postJobData.responsibilities.split('\n').filter(Boolean),
        eligibilityCriteria: postJobData.eligibilityCriteria.split('\n').filter(Boolean)
      };

      const res = await postRecruiterJob(payload);
      if (res.job) {
        setMyJobs([res.job, ...myJobs]);
        setActiveTab('jobs');
        flashBanner('success', `Published verified IT vacancy "${res.job.title}".`);
      }
    } catch (err) {
      setJobPostError(err.message);
    } finally {
      setPostingJob(false);
    }
  };

  const handleSaveCompanyVerification = async (e) => {
    e.preventDefault();
    try {
      const res = await registerRecruiterCompany(verifyData);
      if (res.company) {
        setCompany(res.company);
        flashBanner('success', 'Company verification profile updated.');
      }
    } catch (err) {
      flashBanner('error', 'Verification update failed: ' + err.message);
    }
  };

  const filteredApps = statusFilter === 'all'
    ? applications
    : applications.filter(a => a.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <img
            src={company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80'}
            alt={company?.name || 'Company'}
            className="w-14 h-14 rounded-2xl object-cover border border-white/20 bg-white"
          />
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h1 className="text-xl font-extrabold text-[#F7F9FC]">{company?.name || 'Verified IT Employer Portal'}</h1>
              {company?.verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold badge-success px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" /> Verified IT Employer
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold badge-warning px-2.5 py-0.5 rounded-full">
                  Verification Pending
                </span>
              )}
            </div>
            <p className="text-xs text-[#DCE3ED]">
              {company?.industry || 'Software & IT Services'} • {company?.headquarters || 'Global'} • Tax ID: {company?.taxOrRegNumber || 'Pending'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 bg-[#0B1220]/70 border border-white/15 p-1.5 rounded-xl text-xs font-bold">
          {[
            { id: 'pipeline', label: `Pipeline (${applications.length})` },
            { id: 'jobs', label: `IT Vacancies (${myJobs.length})` },
            { id: 'post_job', label: '+ Post IT Job' },
            { id: 'verification', label: 'Verification' }
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === t.id ? 'bg-[#315EF4] text-white shadow-xs' : 'text-[#DCE3ED] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {bannerMsg && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
          bannerMsg.type === 'success' ? 'badge-success' : 'badge-error'
        }`}>
          {bannerMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {activeTab === 'pipeline' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
            {[
              { id: 'all', label: 'All' },
              { id: 'submitted', label: 'Submitted' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'shortlisted', label: 'Shortlisted' },
              { id: 'interview_scheduled', label: 'Interview' },
              { id: 'offered', label: 'Offered' },
              { id: 'rejected', label: 'Rejected' }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-xl transition whitespace-nowrap cursor-pointer ${
                  statusFilter === f.id ? 'btn-royal font-bold' : 'btn-secondary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="premium-card rounded-2xl overflow-hidden divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {filteredApps.length === 0 ? (
              <div className="p-12 text-center premium-text-muted">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-60" />
                <p className="text-sm font-bold premium-text-primary">No applicants in this stage.</p>
              </div>
            ) : (
              filteredApps.map(app => (
                <div
                  key={app.id}
                  className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={app.candidate?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt={app.candidateName}
                      className="w-12 h-12 rounded-full object-cover border border-white/20"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold premium-text-primary">{app.candidateName}</h3>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full badge-brand">
                          {app.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-xs premium-text-secondary">Role: <strong>{app.job?.title}</strong></p>
                      <p className="text-[11px] premium-text-muted mt-0.5">{app.candidateEmail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {app.resume && (
                      <button
                        type="button"
                        onClick={() => setSelectedCandidateResume(app.resume)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl btn-secondary flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Resume
                      </button>
                    )}

                    <select
                      value={app.status}
                      onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                      className="text-xs font-semibold p-2 rounded-xl premium-input"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="shortlisted">Shortlist</option>
                      <option value="interview_scheduled">Interview</option>
                      <option value="offered">Offer</option>
                      <option value="rejected">Reject</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="premium-card rounded-2xl overflow-hidden">
          <div
            className="p-6 flex justify-between items-center"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h2 className="text-base font-bold premium-text-primary">Published IT Vacancies</h2>
            <button
              type="button"
              onClick={() => setActiveTab('post_job')}
              className="px-4 py-2 btn-royal rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Post IT Vacancy
            </button>
          </div>
          {myJobs.map(j => (
            <div
              key={j.id}
              className="p-5 flex justify-between items-center text-xs"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <div>
                <h3 className="text-sm font-bold premium-text-primary">{j.title}</h3>
                <p className="premium-text-muted mt-0.5">{j.department} • {j.location} • {j.experienceLevel}</p>
              </div>
              <span className="badge-success font-bold px-2.5 py-1 rounded-full">
                Active Verified IT
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'post_job' && (
        <div className="premium-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <h2 className="text-lg font-bold premium-text-primary">Publish Verified Private-Sector IT Vacancy</h2>
            <p className="text-xs premium-text-muted mt-1">
              Screened automatically for private-sector software/IT relevance, anti-scam compliance, and duplicate detection.
            </p>
          </div>

          {jobPostError && (
            <div className="p-4 badge-error rounded-xl text-xs space-y-1">
              <strong className="flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Listing Rejected:
              </strong>
              <p>{jobPostError}</p>
            </div>
          )}

          <form onSubmit={handlePublishJob} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-bold premium-text-secondary block mb-1">IT Role Title</label>
                <input
                  type="text"
                  required
                  value={postJobData.title}
                  onChange={(e) => setPostJobData({ ...postJobData, title: e.target.value })}
                  placeholder="e.g. Junior Python Backend Developer"
                  className="w-full p-2.5 rounded-xl premium-input"
                />
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">IT Sector</label>
                <select
                  value={postJobData.sector}
                  onChange={(e) => setPostJobData({ ...postJobData, sector: e.target.value })}
                  className="w-full p-2.5 rounded-xl premium-input"
                >
                  <option value="Private IT">Private IT</option>
                  <option value="IT Consulting">IT Consulting</option>
                  <option value="Cloud & SaaS">Cloud &amp; SaaS</option>
                  <option value="AI & Data">AI &amp; Data</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                </select>
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">Experience Level</label>
                <select
                  value={postJobData.experienceLevel}
                  onChange={(e) => setPostJobData({ ...postJobData, experienceLevel: e.target.value })}
                  className="w-full p-2.5 rounded-xl premium-input"
                >
                  <option value="Internship">Internship</option>
                  <option value="Fresher / Entry Level (0-2 yrs)">Fresher / Entry Level (0-2 yrs)</option>
                  <option value="Mid (3-5 yrs)">Mid (3-5 yrs)</option>
                  <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                </select>
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={postJobData.location}
                  onChange={(e) => setPostJobData({ ...postJobData, location: e.target.value })}
                  className="w-full p-2.5 rounded-xl premium-input"
                />
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">Required IT Skills</label>
                <input
                  type="text"
                  value={postJobData.requiredSkills}
                  onChange={(e) => setPostJobData({ ...postJobData, requiredSkills: e.target.value })}
                  className="w-full p-2.5 rounded-xl premium-input font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Min Salary</label>
                  <input
                    type="number"
                    value={postJobData.salaryMin}
                    onChange={(e) => setPostJobData({ ...postJobData, salaryMin: e.target.value })}
                    className="w-full p-2.5 rounded-xl premium-input"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Max Salary</label>
                  <input
                    type="number"
                    value={postJobData.salaryMax}
                    onChange={(e) => setPostJobData({ ...postJobData, salaryMax: e.target.value })}
                    className="w-full p-2.5 rounded-xl premium-input"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="font-bold premium-text-secondary block mb-1">Job Description</label>
              <textarea
                rows={3}
                required
                value={postJobData.description}
                onChange={(e) => setPostJobData({ ...postJobData, description: e.target.value })}
                className="w-full p-2.5 rounded-xl premium-input"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button type="button" onClick={() => setActiveTab('jobs')} className="px-4 py-2 btn-secondary rounded-xl font-semibold cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={postingJob}
                className="px-6 py-2.5 btn-royal rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> {postingJob ? 'Verifying...' : 'Publish Verified IT Vacancy'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'verification' && (
        <div className="premium-card rounded-2xl p-6 sm:p-8 max-w-2xl space-y-5">
          <div className="pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <h2 className="text-lg font-bold premium-text-primary">Employer Verification Credentials</h2>
            <p className="text-xs premium-text-muted mt-1">Verify corporate IT domain and registration identifiers.</p>
          </div>
          <form onSubmit={handleSaveCompanyVerification} className="space-y-4 text-xs">
            <div>
              <label className="font-bold premium-text-secondary block mb-1">Company Name</label>
              <input
                type="text"
                required
                value={verifyData.name}
                onChange={(e) => setVerifyData({ ...verifyData, name: e.target.value })}
                className="w-full p-2.5 rounded-xl premium-input"
              />
            </div>
            <div>
              <label className="font-bold premium-text-secondary block mb-1">Corporate Website URL</label>
              <input
                type="url"
                required
                value={verifyData.website}
                onChange={(e) => setVerifyData({ ...verifyData, website: e.target.value })}
                className="w-full p-2.5 rounded-xl premium-input"
              />
            </div>
            <div>
              <label className="font-bold premium-text-secondary block mb-1">Registration / Tax ID</label>
              <input
                type="text"
                required
                value={verifyData.taxOrRegNumber}
                onChange={(e) => setVerifyData({ ...verifyData, taxOrRegNumber: e.target.value })}
                className="w-full p-2.5 rounded-xl premium-input font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 btn-royal rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" /> Save Credentials
            </button>
          </form>
        </div>
      )}

      <SpatialModal
        isOpen={Boolean(selectedCandidateResume)}
        onClose={() => setSelectedCandidateResume(null)}
        title={selectedCandidateResume?.personalInfo?.fullName || 'Candidate Resume'}
        subtitle={selectedCandidateResume?.targetRole}
        maxWidth="max-w-3xl"
      >
        {selectedCandidateResume && (
          <div className="space-y-4 text-xs premium-text-secondary">
            <div className="p-4 premium-subtle rounded-xl">
              <strong className="premium-text-link block uppercase text-[11px] mb-1">Summary</strong>
              <p>{selectedCandidateResume.personalInfo?.summary}</p>
            </div>
            <div className="p-4 premium-subtle rounded-xl">
              <strong className="premium-text-link block uppercase text-[11px] mb-1">Technical Skills</strong>
              <p>{(selectedCandidateResume.skills?.technical || []).join(', ')}</p>
            </div>
          </div>
        )}
      </SpatialModal>
    </div>
  );
}
