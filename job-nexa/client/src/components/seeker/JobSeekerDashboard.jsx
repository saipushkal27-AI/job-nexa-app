import React, { useState, useEffect } from 'react';
import {
  Briefcase, CheckCircle2, Clock, Bookmark, Sparkles, TrendingUp,
  MapPin, DollarSign, ExternalLink, ChevronRight, FileText,
  UserCheck, AlertCircle, ArrowUpRight
} from 'lucide-react';
import {
  getMyApplications, getSavedJobs, getJobs, getResumes,
  updateProfile, getCurrentUser
} from '../../utils/api.js';

export default function JobSeekerDashboard({ onNavigate }) {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [primaryResume, setPrimaryResume] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile Edit State
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    headline: '',
    targetSalary: '',
    experienceYears: 5,
    location: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [userRes, appsRes, savedRes, jobsRes, resumesRes] = await Promise.all([
        getCurrentUser(),
        getMyApplications(),
        getSavedJobs(),
        getJobs({ sort: 'match' }),
        getResumes()
      ]);

      if (userRes.user) {
        setUser(userRes.user);
        setProfileForm({
          headline: userRes.user.headline || '',
          targetSalary: userRes.user.targetSalary || '$145k - $175k',
          experienceYears: userRes.user.experienceYears || 5,
          location: userRes.user.location || ''
        });
      }

      if (appsRes.applications) setApplications(appsRes.applications);
      if (savedRes.savedJobs) setSavedJobs(savedRes.savedJobs);
      if (jobsRes.jobs) setRecommendedJobs(jobsRes.jobs.slice(0, 4));

      if (resumesRes.resumes && resumesRes.resumes.length > 0) {
        setPrimaryResume(resumesRes.resumes[0]);
      }
    } catch (err) {
      console.error("Failed to load seeker dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile(profileForm);
      if (res.user) {
        setUser(res.user);
        setEditingProfile(false);
        alert("Career profile preferences updated!");
      }
    } catch (err) {
      alert("Profile update failed: " + err.message);
    }
  };

  const scheduledCount = applications.filter(a => a.status === 'interview_scheduled').length;
  const underReviewCount = applications.filter(a => a.status === 'under_review' || a.status === 'submitted').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
            alt={user?.name || "User"}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500 shadow-xs"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-extrabold text-slate-900">Welcome back, {user?.name || "Candidate"}!</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Active Job Seeker
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">{user?.headline || "Senior Software Engineer"}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{user?.location} • Target: {user?.targetSalary}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            {editingProfile ? 'Close Editor' : 'Edit Preferences'}
          </button>
          <button
            onClick={() => onNavigate('resume')}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition shadow-xs flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" /> AI Resume Studio
          </button>
        </div>
      </div>

      {/* Edit Profile Form Drawer */}
      {editingProfile && (
        <form onSubmit={handleSaveProfile} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 uppercase text-[11px]">Update Career Target Preferences</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-slate-600 block mb-1 font-semibold">Target Headline</label>
              <input
                type="text"
                value={profileForm.headline}
                onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 block mb-1 font-semibold">Target Salary Band</label>
              <input
                type="text"
                value={profileForm.targetSalary}
                onChange={(e) => setProfileForm({ ...profileForm, targetSalary: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 block mb-1 font-semibold">Years of Experience</label>
              <input
                type="number"
                value={profileForm.experienceYears}
                onChange={(e) => setProfileForm({ ...profileForm, experienceYears: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 block mb-1 font-semibold">Location / Relocation</label>
              <input
                type="text"
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
            >
              Save Profile Settings
            </button>
          </div>
        </form>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Applications</span>
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{applications.length}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">{underReviewCount} currently in review</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Interviews</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-600">{scheduledCount}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Scheduled this month</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Saved Jobs</span>
            <Bookmark className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{savedJobs.length}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Bookmarked vacancies</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">ATS Readiness</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-indigo-600">92%</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Optimal screening score</span>
        </div>
      </div>

      {/* Main Split: Recommended Jobs (60%) & Application Tracker (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: AI Recommended Jobs */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" /> AI Recommended for You
            </h2>
            <button
              onClick={() => onNavigate('jobs')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Explore All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recommendedJobs.map(job => (
              <div
                key={job.id}
                onClick={() => onNavigate('jobs')}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition cursor-pointer space-y-2.5"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <img
                      src={job.companyLogo}
                      alt={job.company}
                      className="w-10 h-10 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 hover:text-blue-600">{job.title}</h3>
                      <p className="text-xs text-slate-500">{job.company} • {job.location}</p>
                    </div>
                  </div>

                  {job.match && (
                    <span className="px-2.5 py-1 text-xs font-extrabold rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {job.match.matchScore}% Match
                    </span>
                  )}
                </div>

                {job.match?.explanation && (
                  <p className="text-[11px] text-indigo-950/80 bg-indigo-50/50 p-2 rounded-xl">
                    <strong className="text-indigo-900">Why you match: </strong>
                    {job.match.explanation}
                  </p>
                )}

                <div className="flex justify-between items-center text-xs text-slate-500 pt-1 border-t border-slate-100">
                  <span className="font-semibold text-slate-700">
                    {job.salaryCurrency === 'INR' ? '₹' : '$'}{job.salaryMin?.toLocaleString()} ({job.jobType})
                  </span>
                  <span className="text-[10px] text-slate-400">Deadline: {job.applicationDeadline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Applications Tracker & Quick Links */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" /> Active Applications Tracker
            </h2>

            {applications.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No active applications submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {applications.map(app => {
                  const statusColors = {
                    interview_scheduled: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    shortlisted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                    under_review: 'bg-amber-50 text-amber-800 border-amber-200',
                    submitted: 'bg-blue-50 text-blue-800 border-blue-200',
                    rejected: 'bg-slate-50 text-slate-600 border-slate-200',
                    offered: 'bg-purple-50 text-purple-800 border-purple-200'
                  };

                  return (
                    <div key={app.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{app.job?.title}</h4>
                          <p className="text-[11px] text-slate-500">{app.job?.company}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColors[app.status] || 'bg-slate-100 text-slate-700'}`}>
                          {app.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                        <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                        {app.matchScore && <span className="font-semibold text-indigo-600">{app.matchScore}% Match</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Tools Box */}
          <div className="bg-gradient-to-br from-indigo-900 to-blue-900 text-white p-6 rounded-3xl shadow-md space-y-3">
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-300" /> AI Career Preparation Toolkit
            </h3>
            <p className="text-xs text-indigo-200">
              Run an ATS scan on your resume before submitting to high-volume corporate portals, or practice role-specific technical questions.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => onNavigate('ats')}
                className="px-3.5 py-2 text-xs font-bold rounded-xl bg-white text-indigo-950 hover:bg-indigo-50 transition"
              >
                Run ATS Check
              </button>
              <button
                onClick={() => onNavigate('interview')}
                className="px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-800/80 hover:bg-indigo-700 text-white transition border border-indigo-600"
              >
                Mock Interview
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
