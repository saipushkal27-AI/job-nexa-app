import React, { useState, useRef } from 'react';
import {
  Upload, CheckCircle2, AlertTriangle, RefreshCw, Sparkles, Save
} from 'lucide-react';
import { uploadResumeFile, confirmExtractedResume } from '../../utils/api.js';

export default function ResumeUploadReview({ initialData = null, onConfirmed = () => {}, onCancel = () => {} }) {
  const [parsedResult, setParsedResult] = useState(initialData);
  const [draft, setDraft] = useState(initialData?.extracted || null);
  const [skillsText, setSkillsText] = useState(
    (initialData?.extracted?.skills?.technical || []).join(', ')
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadResumeFile(file);
      setParsedResult(res);
      setDraft(res.extracted);
      setSkillsText((res.extracted?.skills?.technical || []).join(', '));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setError('');
    try {
      const technicalSkills = skillsText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const payload = {
        title: `${draft.personalInfo?.fullName || 'Candidate'} — IT Resume`,
        targetRole: draft.academic?.branch ? `${draft.academic.branch} IT Developer` : 'Software & IT Developer',
        personalInfo: draft.personalInfo,
        academic: draft.academic,
        skills: {
          ...(draft.skills || {}),
          technical: technicalSkills
        },
        projects: draft.projects || [],
        internships: draft.internships || [],
        certifications: draft.certifications || [],
        achievements: draft.achievements || []
      };

      const res = await confirmExtractedResume(payload);
      sessionStorage.removeItem('nexcareer_pending_resume_review');
      onConfirmed(res.resume);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updatePersonal = (key, val) => {
    setDraft(prev => ({
      ...prev,
      personalInfo: { ...(prev.personalInfo || {}), [key]: val }
    }));
  };

  const updateAcademic = (key, val) => {
    setDraft(prev => ({
      ...prev,
      academic: { ...(prev.academic || {}), [key]: val }
    }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className="premium-card rounded-2xl border-2 border-dashed p-6 text-center transition"
        style={{
          borderColor: dragOver ? 'var(--brand-primary)' : 'var(--border-subtle)',
          backgroundColor: dragOver ? 'var(--brand-tint)' : 'var(--bg-card)'
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />
        <Upload className="w-8 h-8 text-[#315EF4] mx-auto mb-2" />
        <h2 className="text-base font-extrabold premium-text-primary">
          {parsedResult ? `Analyzed File: ${parsedResult.fileName || 'Uploaded Resume'}` : 'Upload Resume for AI Analysis (PDF, DOCX, or TXT)'}
        </h2>
        <p className="text-xs premium-text-muted mt-1 mb-3">
          We never invent missing credentials. Review and complete any missing details below before saving to your profile.
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2 btn-royal rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
        >
          {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Extracting & Analyzing...' : parsedResult ? 'Upload Another File' : 'Select Resume File'}</span>
        </button>

        {error && (
          <p className="mt-3 text-xs font-semibold badge-error rounded-xl p-2.5">
            {error}
          </p>
        )}
      </div>

      {draft && (
        <form onSubmit={handleConfirmSave} className="space-y-6">
          {parsedResult?.agentReports && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="premium-card rounded-2xl p-4 space-y-1.5">
                <strong className="premium-text-link flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#E9A23B]" /> Agent 1: Missing Details
                </strong>
                {parsedResult.missingFields?.length > 0 ? (
                  <ul className="list-disc ml-4 premium-text-secondary space-y-0.5">
                    {parsedResult.missingFields.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                ) : (
                  <p className="text-[#16A36A] font-semibold">Core contact &amp; academic fields detected.</p>
                )}
              </div>

              <div className="premium-card rounded-2xl p-4 space-y-1.5">
                <strong className="premium-text-link flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#6D91FF]" /> Agent 2: Skill Intelligence
                </strong>
                <p className="premium-text-secondary">
                  <strong>Detected:</strong> {(parsedResult.agentReports.skillIntelligenceRobot?.strongestSkills || []).join(', ') || 'Add skills below'}
                </p>
                {parsedResult.agentReports.skillIntelligenceRobot?.recommendedSkillsToLearn?.length > 0 && (
                  <p className="premium-text-muted">
                    <strong>Suggested next:</strong> {parsedResult.agentReports.skillIntelligenceRobot.recommendedSkillsToLearn.join(', ')}
                  </p>
                )}
              </div>

              <div className="premium-card rounded-2xl p-4 space-y-1.5">
                <strong className="premium-text-link flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A]" /> Agent 5: Resume Tips
                </strong>
                <ul className="list-disc ml-4 premium-text-secondary space-y-0.5">
                  {(parsedResult.agentReports.resumeImprovementRobot?.suggestions || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="premium-card rounded-2xl p-6 space-y-6 text-xs">
            <div className="pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="text-base font-extrabold premium-text-primary">
                Step 4: Review &amp; Confirm Extracted Resume Information
              </h3>
              <p className="premium-text-muted mt-0.5">
                Please verify extracted details and fill any blank fields before updating your job matching profile.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={draft.personalInfo?.fullName || ''}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={draft.personalInfo?.email || ''}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Phone</label>
                <input
                  type="text"
                  value={draft.personalInfo?.phone || ''}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">GitHub URL</label>
                <input
                  type="url"
                  value={draft.personalInfo?.githubUrl || ''}
                  onChange={(e) => updatePersonal('githubUrl', e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={draft.personalInfo?.linkedinUrl || ''}
                  onChange={(e) => updatePersonal('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Portfolio URL</label>
                <input
                  type="url"
                  value={draft.personalInfo?.portfolioUrl || ''}
                  onChange={(e) => updatePersonal('portfolioUrl', e.target.value)}
                  className="w-full premium-input rounded-xl p-2.5 text-xs"
                />
              </div>
            </div>

            <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <h4 className="font-bold premium-text-primary mb-3">Education &amp; Academic Marks</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">College / University</label>
                  <input
                    type="text"
                    value={draft.academic?.college || ''}
                    onChange={(e) => updateAcademic('college', e.target.value)}
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Degree</label>
                  <input
                    type="text"
                    value={draft.academic?.degree || ''}
                    onChange={(e) => updateAcademic('degree', e.target.value)}
                    placeholder="e.g. B.Tech, BCA, MCA"
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Branch / Specialization</label>
                  <input
                    type="text"
                    value={draft.academic?.branch || ''}
                    onChange={(e) => updateAcademic('branch', e.target.value)}
                    placeholder="e.g. Computer Science & Engineering"
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">CGPA / Marks</label>
                  <input
                    type="text"
                    value={draft.academic?.cgpa || draft.academic?.marksPercentage || ''}
                    onChange={(e) => updateAcademic('cgpa', e.target.value)}
                    placeholder="e.g. 8.4 / 10"
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Graduation Year</label>
                  <input
                    type="text"
                    value={draft.academic?.graduationYear || ''}
                    onChange={(e) => updateAcademic('graduationYear', e.target.value)}
                    placeholder="e.g. 2026"
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold premium-text-secondary block mb-1">Backlogs (Voluntary)</label>
                  <input
                    type="text"
                    value={draft.academic?.backlogs || ''}
                    onChange={(e) => updateAcademic('backlogs', e.target.value)}
                    placeholder="Optional (e.g. 0)"
                    className="w-full premium-input rounded-xl p-2.5 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <label className="font-bold premium-text-secondary block mb-1">
                Technical Skills (Languages, Frameworks, Databases, Tools — comma separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full premium-input rounded-xl p-2.5 text-xs font-mono"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 btn-secondary rounded-xl font-bold cursor-pointer"
              >
                Switch to Builder
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 btn-royal rounded-xl font-bold flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Confirm & Save to My Profile'}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
