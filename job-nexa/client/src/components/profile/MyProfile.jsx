import React, { useState, useEffect } from 'react';
import {
  Mail, MapPin, Briefcase, Plus, Save, FileText, Check, AlertCircle, Download, Trash2
} from 'lucide-react';
import { getCurrentUser, updateProfile, exportUserData, deleteAccount } from '../../utils/api.js';
import { SpatialModal } from '../../spatial/SpatialUI.jsx';

export default function MyProfile({ onNavigate = () => {} }) {
  const [profile, setProfile] = useState({
    name: '',
    headline: '',
    email: '',
    location: '',
    targetSalary: '',
    experienceYears: 0,
    academic: {
      college: '',
      degree: '',
      branch: '',
      cgpa: '',
      marksPercentage: '',
      graduationYear: '',
      backlogs: ''
    },
    skills: []
  });
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [newSkillInput, setNewSkillInput] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getCurrentUser();
      if (data.user) {
        const u = data.user;
        setProfile({
          name: u.name || '',
          headline: u.headline || '',
          email: u.email || '',
          location: u.location || '',
          targetSalary: u.targetSalary || '',
          experienceYears: u.experienceYears ?? 0,
          academic: {
            college: u.academic?.college || '',
            degree: u.academic?.degree || '',
            branch: u.academic?.branch || '',
            cgpa: u.academic?.cgpa || '',
            marksPercentage: u.academic?.marksPercentage || '',
            graduationYear: u.academic?.graduationYear || '',
            backlogs: u.academic?.backlogs || ''
          },
          skills: Array.isArray(u.skills?.technical) ? u.skills.technical : []
        });
      }
    } catch (err) {
      setErrorMsg('Failed to load profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const s = newSkillInput.trim();
    if (!s) return;
    if (!profile.skills.includes(s)) {
      setProfile(prev => ({ ...prev, skills: [...prev.skills, s] }));
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skill) => {
    setProfile(prev => ({ ...prev, skills: prev.skills.filter(x => x !== skill) }));
  };

  const handleSave = async () => {
    setErrorMsg('');
    try {
      await updateProfile({
        name: profile.name,
        headline: profile.headline,
        location: profile.location,
        targetSalary: profile.targetSalary,
        experienceYears: Number(profile.experienceYears) || 0,
        academic: profile.academic,
        educationLevel: [profile.academic.degree, profile.academic.branch].filter(Boolean).join(' '),
        skills: { technical: profile.skills, soft: ['Collaboration', 'Problem Solving'] }
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      setErrorMsg('Failed to save profile: ' + err.message);
    }
  };

  const handleExportMyData = async () => {
    setErrorMsg('');
    try {
      const payload = await exportUserData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexcareer-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg('Data export failed: ' + err.message);
    }
  };

  const handleConfirmDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAccount(deletePassword);
      setDeleteModalOpen(false);
      onNavigate('home');
      window.location.reload();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F7F9FC]">Profile &amp; Academic Preferences</h1>
          <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1">
            Used by our AI matching engine to recommend suitable private-sector IT jobs.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="px-4 py-2 bg-[#0B1220]/70 hover:bg-[#0B1220] border border-white/15 text-[#F7F9FC] rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#6D91FF]" /> My Resume
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 btn-royal rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {isSaved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Saved!' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="premium-card rounded-2xl p-8 text-center text-xs premium-text-muted">Loading profile...</div>
      ) : (
        <div className="space-y-6 text-xs">
          <div className="premium-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-extrabold premium-text-primary">Personal &amp; Career Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Target Role Headline</label>
                <input
                  type="text"
                  value={profile.headline}
                  onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email</label>
                <input type="email" value={profile.email} readOnly className="w-full premium-input rounded-xl p-2.5 opacity-75" />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Preferred Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1 flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> Salary Expectation</label>
                <input
                  type="text"
                  value={profile.targetSalary}
                  onChange={(e) => setProfile({ ...profile, targetSalary: e.target.value })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">IT Experience (Years — 0 for Fresher)</label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={profile.experienceYears}
                  onChange={(e) => setProfile({ ...profile, experienceYears: e.target.value })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
            </div>
          </div>

          <div className="premium-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-extrabold premium-text-primary">Academic Details (College, Marks &amp; CGPA)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold premium-text-secondary block mb-1">College / University</label>
                <input
                  type="text"
                  value={profile.academic.college}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, college: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Degree</label>
                <input
                  type="text"
                  value={profile.academic.degree}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, degree: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Branch / Specialization</label>
                <input
                  type="text"
                  value={profile.academic.branch}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, branch: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">CGPA</label>
                <input
                  type="text"
                  value={profile.academic.cgpa}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, cgpa: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Graduation Year</label>
                <input
                  type="text"
                  value={profile.academic.graduationYear}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, graduationYear: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Backlogs (Voluntary)</label>
                <input
                  type="text"
                  value={profile.academic.backlogs}
                  onChange={(e) => setProfile({ ...profile, academic: { ...profile.academic, backlogs: e.target.value } })}
                  className="w-full premium-input rounded-xl p-2.5"
                />
              </div>
            </div>
          </div>

          <div className="premium-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold premium-text-primary">Technical Skills ({profile.skills.length})</h2>
                <p className="premium-text-muted">Add programming languages, frameworks, SQL/databases, cloud, or security skills.</p>
              </div>
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  placeholder="Add skill (e.g. FastAPI)"
                  className="premium-input rounded-xl px-3 py-1.5"
                />
                <button type="submit" className="px-3 py-1.5 btn-royal rounded-xl font-bold flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.skills.map(skill => (
                <span key={skill} className="px-3 py-1 rounded-xl badge-brand font-bold flex items-center gap-2">
                  <span>{skill}</span>
                  <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:opacity-70 cursor-pointer">×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Data Export & Account Deletion (Privacy Controls) */}
          <div className="premium-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold premium-text-primary">Data Privacy &amp; Account Controls</h2>
              <p className="premium-text-muted mt-0.5">
                Download a complete copy of your resumes, applications, and profile records, or permanently delete your registered account.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportMyData}
                className="px-4 py-2 btn-secondary rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export My Data (JSON)
              </button>
              <button
                type="button"
                onClick={() => { setDeleteError(''); setDeletePassword(''); setDeleteModalOpen(true); }}
                className="px-4 py-2 badge-error rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      <SpatialModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Permanently Delete Account"
        subtitle="This removes your user record, uploaded resumes, saved jobs, applications, and notifications."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmDeleteAccount} className="space-y-4 text-xs">
          {deleteError && (
            <div className="p-3 rounded-xl badge-error font-semibold">{deleteError}</div>
          )}
          <div>
            <label className="font-bold premium-text-secondary block mb-1">
              Confirm Password (required for password-protected accounts)
            </label>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full premium-input rounded-xl p-2.5"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 btn-secondary rounded-xl font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleting}
              className="px-4 py-2 bg-[#DC5353] hover:opacity-90 text-white rounded-xl font-bold cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Confirm Account Deletion'}
            </button>
          </div>
        </form>
      </SpatialModal>
    </div>
  );
}
