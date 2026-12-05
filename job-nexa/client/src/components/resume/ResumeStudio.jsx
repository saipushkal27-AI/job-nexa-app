import React, { useState, useEffect } from 'react';
import {
  Sparkles, Download, Copy, History, Plus, Trash2, Edit3,
  CheckCircle2, Wand2, RefreshCw, FileText, Layout, Palette,
  Type, ChevronRight, Eye, Save, AlertCircle, FileUp, Upload, FileCheck2
} from 'lucide-react';
import ResumeRenderer, { TEMPLATES_CATALOG } from './ResumeRenderer.jsx';
import ResumeUploadReview from './ResumeUploadReview.jsx';
import AtsAnalyzer from '../ats/AtsAnalyzer.jsx';
import {
  getResumes, updateResume, createResume, duplicateResume, deleteResume,
  enhanceBulletWithAI, generateSummaryWithAI, tailorResumeWithAI,
  parseRawResumeText, getJobs
} from '../../utils/api.js';

const COLOR_THEMES = [
  { name: 'Royal Blue', value: '#2563eb' },
  { name: 'Deep Indigo', value: '#4f46e5' },
  { name: 'Emerald Green', value: '#059669' },
  { name: 'Ocean Teal', value: '#0d9488' },
  { name: 'Warm Orange', value: '#ea580c' },
  { name: 'Berry Pink', value: '#db2777' },
  { name: 'Slate Charcoal', value: '#1e293b' },
  { name: 'Classic Black', value: '#09090b' }
];

const FONT_OPTIONS = [
  { name: 'Plus Jakarta Sans (Modern)', value: 'Plus Jakarta Sans, sans-serif' },
  { name: 'JetBrains Mono (Code/Tech)', value: 'JetBrains Mono, monospace' },
  { name: 'Merriweather (Classic Serif)', value: 'Merriweather, serif' },
  { name: 'Inter (Clean Neutral)', value: 'Inter, sans-serif' }
];

export default function ResumeStudio() {
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'templates' | 'styling' | 'history'
  const [editorSection, setEditorSection] = useState('personal'); // 'personal' | 'experience' | 'education' | 'skills' | 'projects' | 'certs'
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [studioMode, setStudioMode] = useState(() => {
    try {
      return sessionStorage.getItem('nexcareer_pending_resume_review') ? 'upload' : 'builder';
    } catch {
      return 'builder';
    }
  });
  const [pendingUploadData] = useState(() => {
    try {
      const raw = sessionStorage.getItem('nexcareer_pending_resume_review');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // AI Modal & Confirmation States
  const [aiLoading, setAiLoading] = useState(false);
  const [tailorModalOpen, setTailorModalOpen] = useState(false);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [selectedJobToTailor, setSelectedJobToTailor] = useState('');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [rawTextToImport, setRawTextToImport] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadResumes();
    loadJobsForTailoring();
  }, []);

  const loadResumes = async () => {
    setLoadingResumes(true);
    try {
      const data = await getResumes();
      if (data.resumes && data.resumes.length > 0) {
        setResumes(data.resumes);
        setActiveResume(data.resumes[0]);
      } else {
        setStudioMode('upload');
      }
    } catch (err) {
      console.error("Failed to load resumes:", err);
    } finally {
      setLoadingResumes(false);
    }
  };

  const loadJobsForTailoring = async () => {
    try {
      const res = await getJobs();
      if (res.jobs) setAvailableJobs(res.jobs);
    } catch (err) {
      console.error("Failed to load jobs for tailoring:", err);
    }
  };

  const handleFieldChange = (section, field, value) => {
    if (!activeResume) return;
    const updated = { ...activeResume };
    if (!updated[section]) updated[section] = {};
    updated[section][field] = value;
    setActiveResume(updated);
  };

  const handleArrayFieldChange = (section, index, field, value) => {
    if (!activeResume || !activeResume[section]) return;
    const updatedList = [...activeResume[section]];
    updatedList[index] = { ...updatedList[index], [field]: value };
    setActiveResume({ ...activeResume, [section]: updatedList });
  };

  const addItemToSection = (section, defaultItem) => {
    if (!activeResume) return;
    const updatedList = [...(activeResume[section] || []), { ...defaultItem, id: `item_${Date.now()}` }];
    setActiveResume({ ...activeResume, [section]: updatedList });
  };

  const removeItemFromSection = (section, index) => {
    if (!activeResume || !activeResume[section]) return;
    const updatedList = activeResume[section].filter((_, i) => i !== index);
    setActiveResume({ ...activeResume, [section]: updatedList });
  };

  const handleSave = async (changeNote = "Updated resume profile") => {
    if (!activeResume) return;
    setIsSaving(true);
    setSaveMessage('Saving...');
    try {
      const res = await updateResume(activeResume.id, {
        ...activeResume,
        changeSummary: changeNote
      });
      if (res.resume) {
        setActiveResume(res.resume);
        setResumes(resumes.map(r => r.id === res.resume.id ? res.resume : r));
        setSaveMessage('All changes saved to database.');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (err) {
      setSaveMessage('Save failed.');
    } finally {
      setIsSaving(false);
    }
  };

  // AI Enhancements
  const handleEnhanceBullet = async (expIndex, bulletIndex, currentBullet, role) => {
    setAiLoading(true);
    try {
      const res = await enhanceBulletWithAI({
        bullet: currentBullet,
        role: role || activeResume?.targetRole,
        context: activeResume?.personalInfo?.summary
      });
      if (res.enhanced) {
        const expList = [...activeResume.experience];
        expList[expIndex].achievements[bulletIndex] = res.enhanced;
        setActiveResume({ ...activeResume, experience: expList });
        handleSave('AI enhanced bullet point with STAR method');
      }
    } catch (err) {
      setErrorMessage('AI enhancement error: ' + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    setAiLoading(true);
    setErrorMessage('');
    try {
      const res = await generateSummaryWithAI({
        targetRole: activeResume.targetRole,
        experienceYears: activeResume.experience?.length * 2 || 3,
        topSkills: activeResume.skills?.technical || [],
        industry: 'Technology'
      });
      if (res.summary) {
        handleFieldChange('personalInfo', 'summary', res.summary);
        handleSave('AI generated professional summary');
      }
    } catch (err) {
      setErrorMessage('AI summary generator error: ' + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleTailorToJob = async () => {
    if (!selectedJobToTailor) return;
    setAiLoading(true);
    setErrorMessage('');
    try {
      const res = await tailorResumeWithAI({
        resumeId: activeResume.id,
        jobId: selectedJobToTailor
      });
      if (res.tailoredResume) {
        setActiveResume(res.tailoredResume);
        setTailorModalOpen(false);
        handleSave(`Tailored to job #${selectedJobToTailor}`);
      }
    } catch (err) {
      setErrorMessage('Tailoring failed: ' + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDuplicate = async () => {
    if (!activeResume) return;
    setErrorMessage('');
    try {
      const res = await duplicateResume(activeResume.id);
      if (res.resume) {
        setResumes([res.resume, ...resumes]);
        setActiveResume(res.resume);
        setSaveMessage(`Cloned as "${res.resume.title}"`);
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (err) {
      setErrorMessage('Duplicate failed: ' + err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!activeResume) return;
    setErrorMessage('');
    try {
      await deleteResume(activeResume.id);
      const remaining = resumes.filter(r => r.id !== activeResume.id);
      setResumes(remaining);
      setActiveResume(remaining[0] || null);
      setDeleteConfirmOpen(false);
      setSaveMessage('Resume deleted cleanly.');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setDeleteConfirmOpen(false);
      setErrorMessage('Delete failed: ' + err.message);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleImportText = async () => {
    if (!rawTextToImport.trim()) return;
    setAiLoading(true);
    setErrorMessage('');
    try {
      const res = await parseRawResumeText(rawTextToImport);
      if (res.parsed) {
        setActiveResume({
          ...activeResume,
          personalInfo: { ...activeResume.personalInfo, ...res.parsed.personalInfo },
          skills: { ...activeResume.skills, ...res.parsed.skills }
        });
        setImportModalOpen(false);
        setRawTextToImport('');
        handleSave('Imported text into resume profile');
      }
    } catch (err) {
      setErrorMessage('Parse text failed: ' + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const filteredTemplates = categoryFilter === 'All'
    ? TEMPLATES_CATALOG
    : TEMPLATES_CATALOG.filter(t => t.category.includes(categoryFilter));

  return (
    <div className="flex flex-col min-h-[calc(100vh-100px)] lg:h-[calc(100vh-100px)]" style={{ backgroundColor: 'var(--bg-app)' }}>
      {/* Clean Navy Top Studio Bar */}
      <div className="bg-[#0B1220] text-[#F7F9FC] border-b border-white/10 px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 bg-[#111C32] border border-white/10 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setStudioMode('upload')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                studioMode === 'upload' ? 'bg-[#315EF4] text-white' : 'text-[#DCE3ED] hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Upload &amp; Review (PDF/DOCX)
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('builder')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                studioMode === 'builder' ? 'bg-[#315EF4] text-white' : 'text-[#DCE3ED] hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Resume Builder &amp; PDF
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('ats')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                studioMode === 'ats' ? 'bg-[#315EF4] text-white' : 'text-[#DCE3ED] hover:text-white'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" /> ATS Resume Audit
            </button>
          </div>

          {/* Active Resume Selector */}
          {studioMode === 'builder' && (
            <select
              value={activeResume?.id || ''}
              onChange={(e) => {
                const found = resumes.find(r => r.id === e.target.value);
                if (found) setActiveResume(found);
              }}
              className="text-xs font-semibold bg-[#111C32] text-[#F7F9FC] border border-white/15 rounded-lg px-2.5 py-1.5"
            >
              {resumes.map(r => (
                <option key={r.id} value={r.id}>{r.title} ({TEMPLATES_CATALOG.find(t => t.id === r.templateId)?.name || 'Custom'})</option>
              ))}
            </select>
          )}

          {saveMessage && (
            <span className="text-xs text-[#16A36A] font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {saveMessage}
            </span>
          )}
          {errorMessage && (
            <span className="text-xs text-[#DC5353] font-semibold flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errorMessage}
            </span>
          )}
        </div>

        {/* Quick Actions */}
        {studioMode === 'builder' && activeResume && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTailorModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#111C32] text-[#DCE3ED] hover:bg-[#1a2946] border border-white/15 transition cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" /> Tailor to IT Job
            </button>

            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#111C32] text-[#DCE3ED] hover:bg-[#1a2946] border border-white/15 transition cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" /> Paste Text
            </button>

            <button
              type="button"
              onClick={handleDuplicate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#111C32] text-[#DCE3ED] hover:bg-[#1a2946] border border-white/15 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Duplicate
            </button>

            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#111C32] text-[#DC5353] hover:bg-[#DC5353]/15 border border-[#DC5353]/35 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>

            <button
              type="button"
              onClick={() => handleSave()}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#315EF4] text-white hover:bg-[#4770F7] transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> {isSaving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F7F9FC] text-[#0B1220] hover:bg-[#DCE3ED] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export PDF
            </button>
          </div>
        )}
      </div>

      {studioMode === 'upload' ? (
        <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--bg-app)' }}>
          <ResumeUploadReview
            initialData={pendingUploadData}
            onConfirmed={(newResume) => {
              if (newResume) {
                setResumes(prev => [newResume, ...prev]);
                setActiveResume(newResume);
              }
              setStudioMode('builder');
              setSaveMessage('Confirmed resume saved to your profile!');
            }}
            onCancel={() => setStudioMode('builder')}
          />
        </div>
      ) : studioMode === 'ats' ? (
        <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--bg-app)' }}>
          <AtsAnalyzer embedded />
        </div>
      ) : !activeResume ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="navy-card rounded-2xl p-8 max-w-md w-full text-center space-y-4">
            {loadingResumes ? (
              <>
                <RefreshCw className="w-7 h-7 animate-spin mx-auto text-blue-900" />
                <p className="text-sm font-bold text-slate-800">Loading your resumes...</p>
              </>
            ) : (
              <>
                <FileText className="w-8 h-8 mx-auto text-blue-900" />
                <h2 className="text-base font-extrabold text-slate-900">No Resume Saved Yet</h2>
                <p className="text-xs text-slate-600">
                  Upload your existing PDF, DOCX, or TXT resume to extract skills and academic marks automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setStudioMode('upload')}
                  className="px-4 py-2.5 bg-[#0f172a] hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" /> Upload Resume Now
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Main Studio Area */
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* Left Side Pane: Clean Editor */}
          <div className="w-full lg:w-[48%] bg-white text-slate-900 border-r border-slate-200 flex flex-col overflow-hidden no-print">
          {/* Tabs: Content Editor | 15 Templates | Styling | History */}
          <div className="flex border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition ${activeTab === 'editor' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'}`}
            >
              <Edit3 className="w-3.5 h-3.5" /> Content Editor
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition ${activeTab === 'templates' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'}`}
            >
              <Layout className="w-3.5 h-3.5" /> 15 Templates
            </button>
            <button
              onClick={() => setActiveTab('styling')}
              className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition ${activeTab === 'styling' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'}`}
            >
              <Palette className="w-3.5 h-3.5" /> Colors & Typography
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition ${activeTab === 'history' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'}`}
            >
              <History className="w-3.5 h-3.5" /> Versions
            </button>
          </div>

          {/* Tab 1: Content Editor */}
          {activeTab === 'editor' && (
            <div className="flex-1 flex flex-col sm:flex-row overflow-hidden">
              {/* Section Selector Sub-nav */}
              <div className="w-full sm:w-36 bg-slate-50 border-b sm:border-b-0 sm:border-r border-slate-200 p-2 flex sm:flex-col gap-1 text-xs font-medium text-slate-600 overflow-x-auto sm:overflow-y-auto shrink-0">
                {[
                  { id: 'personal', label: 'Personal Info' },
                  { id: 'experience', label: 'Work Experience' },
                  { id: 'education', label: 'Education' },
                  { id: 'skills', label: 'Skills' },
                  { id: 'projects', label: 'Key Projects' },
                  { id: 'certs', label: 'Certifications' }
                ].map(sec => (
                  <button
                    key={sec.id}
                    onClick={() => setEditorSection(sec.id)}
                    className={`whitespace-nowrap sm:w-full text-left px-2.5 py-2 rounded-lg transition cursor-pointer ${editorSection === sec.id ? 'bg-blue-600 text-white font-semibold shadow-xs' : 'hover:bg-slate-200 text-slate-700'}`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              {/* Section Form Content */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {/* Personal Info */}
                {editorSection === 'personal' && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Contact & Header</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Full Name</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.fullName || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'fullName', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Target Role Headline</label>
                        <input
                          type="text"
                          value={activeResume.targetRole || ''}
                          onChange={(e) => {
                            setActiveResume({ ...activeResume, targetRole: e.target.value });
                          }}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Email</label>
                        <input
                          type="email"
                          value={activeResume.personalInfo?.email || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'email', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Phone</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.phone || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'phone', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Location</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.location || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'location', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">LinkedIn URL</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.linkedinUrl || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'linkedinUrl', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">GitHub / Code URL</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.githubUrl || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'githubUrl', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Portfolio Website</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo?.portfolioUrl || ''}
                          onChange={(e) => handleFieldChange('personalInfo', 'portfolioUrl', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-semibold text-slate-600">Executive / Professional Summary</label>
                        <button
                          onClick={handleGenerateSummary}
                          disabled={aiLoading}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3 text-indigo-500" /> {aiLoading ? 'Generating...' : '✨ Write with AI'}
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={activeResume.personalInfo?.summary || ''}
                        onChange={(e) => handleFieldChange('personalInfo', 'summary', e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 leading-relaxed"
                        placeholder="Highlight your years of experience, core technical specialties, and top achievements..."
                      />
                    </div>
                  </div>
                )}

                {/* Experience */}
                {editorSection === 'experience' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Employment History</h3>
                      <button
                        onClick={() => addItemToSection('experience', {
                          role: "Software Engineer",
                          company: "Company Name",
                          location: "City, State",
                          startDate: "2023",
                          endDate: "Present",
                          isCurrent: true,
                          technologies: "React, Node.js",
                          achievements: ["Engineered scalable features delivering high performance."]
                        })}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Experience
                      </button>
                    </div>

                    {(activeResume.experience || []).map((exp, expIdx) => (
                      <div key={exp.id || expIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700">Role #{expIdx + 1}</span>
                          <button
                            onClick={() => removeItemFromSection('experience', expIdx)}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Role Title"
                            value={exp.role || ''}
                            onChange={(e) => handleArrayFieldChange('experience', expIdx, 'role', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200 font-semibold"
                          />
                          <input
                            type="text"
                            placeholder="Company"
                            value={exp.company || ''}
                            onChange={(e) => handleArrayFieldChange('experience', expIdx, 'company', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200 font-semibold"
                          />
                          <input
                            type="text"
                            placeholder="Dates (e.g. 2022 – Present)"
                            value={exp.startDate || ''}
                            onChange={(e) => handleArrayFieldChange('experience', expIdx, 'startDate', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                          />
                          <input
                            type="text"
                            placeholder="Technologies (comma separated)"
                            value={exp.technologies || ''}
                            onChange={(e) => handleArrayFieldChange('experience', expIdx, 'technologies', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                          />
                        </div>

                        {/* Bullet Points with AI Enhancement */}
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Key Achievements (STAR Method)</label>
                          <div className="space-y-2">
                            {(exp.achievements || []).map((bullet, bIdx) => (
                              <div key={bIdx} className="flex items-start gap-1.5">
                                <textarea
                                  rows={2}
                                  value={bullet}
                                  onChange={(e) => {
                                    const updatedExp = [...activeResume.experience];
                                    updatedExp[expIdx].achievements[bIdx] = e.target.value;
                                    setActiveResume({ ...activeResume, experience: updatedExp });
                                  }}
                                  className="flex-1 text-xs p-2 rounded-lg bg-white border border-slate-200 leading-relaxed"
                                />
                                <button
                                  onClick={() => handleEnhanceBullet(expIdx, bIdx, bullet, exp.role)}
                                  title="Convert to high-impact STAR method with AI"
                                  className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    const updatedExp = [...activeResume.experience];
                                    updatedExp[expIdx].achievements = updatedExp[expIdx].achievements.filter((_, i) => i !== bIdx);
                                    setActiveResume({ ...activeResume, experience: updatedExp });
                                  }}
                                  className="p-2 text-slate-400 hover:text-red-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => {
                                const updatedExp = [...activeResume.experience];
                                updatedExp[expIdx].achievements = [...(updatedExp[expIdx].achievements || []), "Architected and deployed new microservice reducing latency by 20%."];
                                setActiveResume({ ...activeResume, experience: updatedExp });
                              }}
                              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1"
                            >
                              <Plus className="w-3 h-3" /> Add Achievement Bullet
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Skills Section */}
                {editorSection === 'skills' && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Skills Matrix</h3>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Technical Skills (Comma Separated)</label>
                      <textarea
                        rows={3}
                        value={(activeResume.skills?.technical || []).join(', ')}
                        onChange={(e) => {
                          const list = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                          setActiveResume({
                            ...activeResume,
                            skills: { ...activeResume.skills, technical: list }
                          });
                        }}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Soft Skills (Comma Separated)</label>
                      <textarea
                        rows={2}
                        value={(activeResume.skills?.soft || []).join(', ')}
                        onChange={(e) => {
                          const list = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                          setActiveResume({
                            ...activeResume,
                            skills: { ...activeResume.skills, soft: list }
                          });
                        }}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                {/* Education */}
                {editorSection === 'education' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Degrees & Qualifications</h3>
                      <button
                        onClick={() => addItemToSection('education', {
                          degree: "Bachelor of Science",
                          fieldOfStudy: "Computer Science",
                          institution: "University",
                          startDate: "2020",
                          endDate: "2024",
                          gpa: "3.8"
                        })}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Degree
                      </button>
                    </div>

                    {(activeResume.education || []).map((edu, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Degree"
                            value={edu.degree || ''}
                            onChange={(e) => handleArrayFieldChange('education', idx, 'degree', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200 font-semibold"
                          />
                          <input
                            type="text"
                            placeholder="Major / Field of Study"
                            value={edu.fieldOfStudy || ''}
                            onChange={(e) => handleArrayFieldChange('education', idx, 'fieldOfStudy', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                          />
                          <input
                            type="text"
                            placeholder="Institution"
                            value={edu.institution || ''}
                            onChange={(e) => handleArrayFieldChange('education', idx, 'institution', e.target.value)}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                          />
                          <input
                            type="text"
                            placeholder="Years (e.g. 2018 – 2022)"
                            value={`${edu.startDate || ''} – ${edu.endDate || ''}`}
                            onChange={(e) => {
                              const [s, end] = e.target.value.split('–').map(v => v.trim());
                              const updated = [...activeResume.education];
                              updated[idx].startDate = s || '';
                              updated[idx].endDate = end || '';
                              setActiveResume({ ...activeResume, education: updated });
                            }}
                            className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Projects */}
                {editorSection === 'projects' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Projects</h3>
                      <button
                        onClick={() => addItemToSection('projects', {
                          title: "New Project",
                          description: "High impact technical system with verified scalability.",
                          technologies: "React, Node.js, PostgreSQL",
                          liveUrl: "https://demo.dev"
                        })}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Project
                      </button>
                    </div>

                    {(activeResume.projects || []).map((proj, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                        <input
                          type="text"
                          placeholder="Project Title"
                          value={proj.title || ''}
                          onChange={(e) => handleArrayFieldChange('projects', idx, 'title', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200 font-semibold"
                        />
                        <textarea
                          rows={2}
                          placeholder="Project Description"
                          value={proj.description || ''}
                          onChange={(e) => handleArrayFieldChange('projects', idx, 'description', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200"
                        />
                        <input
                          type="text"
                          placeholder="Tech Stack Used"
                          value={proj.technologies || ''}
                          onChange={(e) => handleArrayFieldChange('projects', idx, 'technologies', e.target.value)}
                          className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200 text-slate-600"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Certifications */}
                {editorSection === 'certs' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Certifications & Credentials</h3>
                      <button
                        onClick={() => addItemToSection('certifications', {
                          name: "AWS Certified Solutions Architect",
                          issuer: "Amazon Web Services",
                          issueDate: "2024"
                        })}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Cert
                      </button>
                    </div>

                    {(activeResume.certifications || []).map((c, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Certification Name"
                          value={c.name || ''}
                          onChange={(e) => handleArrayFieldChange('certifications', idx, 'name', e.target.value)}
                          className="text-xs p-2 rounded-lg bg-white border border-slate-200 font-semibold col-span-2"
                        />
                        <input
                          type="text"
                          placeholder="Issuer & Year"
                          value={c.issuer || ''}
                          onChange={(e) => handleArrayFieldChange('certifications', idx, 'issuer', e.target.value)}
                          className="text-xs p-2 rounded-lg bg-white border border-slate-200"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: 15 Resume Templates Catalog */}
          {activeTab === 'templates' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Select From 15 Professional Templates</h3>
                {/* Category Pills */}
                <div className="flex gap-1 text-[11px]">
                  {['All', 'Tech', 'Corporate', 'Freshers', 'C-Suite', 'ATS'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-2 py-0.5 rounded-full font-medium transition ${categoryFilter === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {filteredTemplates.map(tpl => {
                  const isSelected = activeResume?.templateId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => {
                        setActiveResume({ ...activeResume, templateId: tpl.id });
                        handleSave(`Changed template to ${tpl.name}`);
                      }}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition text-left flex flex-col justify-between ${isSelected ? 'border-blue-600 bg-blue-50/50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">{tpl.category}</span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 mt-1">{tpl.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal">{tpl.desc}</p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-blue-600">
                        <span>{isSelected ? 'Active Template' : 'Click to Apply'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Colors & Typography */}
          {activeTab === 'styling' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-6">
              {/* Color Themes */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Primary Accent Color</h3>
                <div className="grid grid-cols-4 gap-2.5">
                  {COLOR_THEMES.map(theme => (
                    <button
                      key={theme.value}
                      onClick={() => {
                        const updated = {
                          ...activeResume,
                          styling: { ...(activeResume.styling || {}), colorTheme: theme.value }
                        };
                        setActiveResume(updated);
                        handleSave(`Updated color theme to ${theme.name}`);
                      }}
                      className={`p-2 rounded-xl border flex items-center gap-2 text-xs font-medium transition ${activeResume.styling?.colorTheme === theme.value ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}
                    >
                      <span className="w-4 h-4 rounded-full shadow-xs" style={{ backgroundColor: theme.value }}></span>
                      <span className="truncate">{theme.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography Options */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Typography Family</h3>
                <div className="space-y-2">
                  {FONT_OPTIONS.map(font => (
                    <div
                      key={font.value}
                      onClick={() => {
                        const updated = {
                          ...activeResume,
                          styling: { ...(activeResume.styling || {}), fontFamily: font.value }
                        };
                        setActiveResume(updated);
                        handleSave(`Updated typography to ${font.name}`);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center transition ${activeResume.styling?.fontFamily === font.value ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}
                    >
                      <span className="text-xs font-medium text-slate-900" style={{ fontFamily: font.value }}>{font.name}</span>
                      {activeResume.styling?.fontFamily === font.value && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Version History */}
          {activeTab === 'history' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Resume Version Snapshots</h3>
              <div className="space-y-2">
                {(activeResume.versionHistory || []).map((ver, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-900">Version {ver.version}</span>
                      <span className="text-[10px] text-slate-500">{new Date(ver.updatedAt).toLocaleDateString()} {new Date(ver.updatedAt).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{ver.changeSummary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Pane: Clean Live Document Preview (52% width) */}
        <div className="flex-1 p-6 overflow-y-auto flex flex-col items-center" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <div className="w-full max-w-3xl flex justify-between items-center mb-3 no-print">
            <span className="text-xs font-bold premium-text-primary flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[#315EF4]" /> Live A4 Resume Preview
            </span>

            <div className="flex items-center gap-1 premium-card px-2.5 py-1 rounded-lg text-xs font-medium">
              <button onClick={() => setZoomLevel(Math.max(75, zoomLevel - 10))} className="px-1 hover:opacity-75 font-bold cursor-pointer">-</button>
              <span className="px-1.5 font-mono">{zoomLevel}%</span>
              <button onClick={() => setZoomLevel(Math.min(130, zoomLevel + 10))} className="px-1 hover:opacity-75 font-bold cursor-pointer">+</button>
            </div>
          </div>

          {/* Printable Resume Canvas */}
          <div
            id="printable-resume"
            className="w-full max-w-3xl resume-paper-surface shadow-lg rounded-lg overflow-hidden border border-slate-300 transition-transform origin-top"
            style={{ transform: `scale(${zoomLevel / 100})` }}
          >
            <ResumeRenderer
              resume={activeResume}
              templateId={activeResume?.templateId}
              styling={activeResume?.styling}
            />
          </div>
        </div>
      </div>
      )}

      {/* Modal: Tailor Resume to Job */}
      {tailorModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Wand2 className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-900">Tailor Resume to Verified Job</h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Select a vacancy from our verified catalog. NexCareer AI will re-align your headline, executive summary, and highlight matching technical competencies.
            </p>

            <select
              value={selectedJobToTailor}
              onChange={(e) => setSelectedJobToTailor(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 font-medium text-slate-800 mb-4"
            >
              <option value="">Select a Verified Job...</option>
              {availableJobs.map(job => (
                <option key={job.id} value={job.id}>{job.title} — {job.company} ({job.sector})</option>
              ))}
            </select>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTailorModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleTailorToJob}
                disabled={!selectedJobToTailor || aiLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Tailoring...' : 'Apply AI Tailoring'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Import Raw Text */}
      {importModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <FileUp className="w-5 h-5 text-blue-600" /> Import & Parse Resume Text
            </h3>
            <p className="text-xs text-slate-600 mb-3">
              Paste the text content of your existing resume. The parser will extract contact details, emails, phone numbers, and technical skills into the form automatically.
            </p>

            <textarea
              rows={8}
              value={rawTextToImport}
              onChange={(e) => setRawTextToImport(e.target.value)}
              placeholder="Paste existing resume text here..."
              className="w-full text-xs p-3 rounded-lg border border-slate-200 font-mono text-slate-800 mb-4"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleImportText}
                disabled={!rawTextToImport.trim() || aiLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1.5"
              >
                {aiLoading ? 'Parsing...' : 'Parse & Import'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Delete Resume */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 bg-[#0B1220]/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="premium-card rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold premium-text-primary flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-[#DC5353]" /> Confirm Delete Resume
            </h3>
            <p className="text-xs premium-text-muted">
              Are you sure you want to permanently remove <strong>{activeResume?.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold btn-secondary rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-bold bg-[#DC5353] hover:opacity-90 text-white rounded-xl cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
