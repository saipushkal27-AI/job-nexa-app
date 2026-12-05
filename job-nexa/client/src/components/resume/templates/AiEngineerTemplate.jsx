import React from 'react';
import { Sparkles, Brain, Cpu, Database } from 'lucide-react';

export default function AiEngineerTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#4f46e5'; // indigo
  const fontFamily = styling.fontFamily || 'Plus Jakarta Sans, sans-serif';

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0" style={{ fontFamily }}>
      {/* AI Theme Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 rounded-2xl mb-6 shadow-md" style={{ background: `linear-gradient(135deg, ${primaryColor}, #0f172a)` }}>
        <div className="flex justify-between items-start">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-2">
              <Brain className="w-3 h-3 text-indigo-300" /> AI & Neural Systems Engineering
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{p.fullName || 'AI Research Engineer'}</h1>
            <p className="text-sm font-medium text-indigo-200 mt-1">{resume.targetRole || 'Machine Learning Engineer'}</p>
          </div>
          <Sparkles className="w-8 h-8 text-indigo-300 opacity-60" />
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-indigo-200 mt-4 border-t border-indigo-700/50 pt-3">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.githubUrl && <span>• GitHub</span>}
          {p.portfolioUrl && <span>• HuggingFace / Portfolio</span>}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <section className="mb-6 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-950 mb-1 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-600" /> Research Focus & Systems Vision
          </h2>
          <p className="text-xs text-indigo-950/80 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Skills: AI Frameworks & Tooling */}
      {resume.skills && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-indigo-200 pb-1 mb-3">AI / ML Toolset & Core Stack</h2>
          <div className="grid grid-cols-3 gap-2">
            {(resume.skills.technical || []).map((sk, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-md text-xs font-medium text-slate-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                {sk}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-indigo-200 pb-1 mb-3">Industry Experience & MLOps</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx} className="pl-3 border-l-2 border-indigo-500">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                  <span className="text-xs font-medium text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-indigo-900">{exp.company} <span className="text-slate-400 font-normal">| {exp.location}</span></p>
                {exp.technologies && (
                  <p className="text-[10px] text-slate-500 mt-0.5"><span className="font-semibold text-slate-600">Architectures:</span> {exp.technologies}</p>
                )}
                <ul className="mt-2 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-600 list-disc ml-3 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-indigo-200 pb-1 mb-3">Model Architectures & Vector Systems</h2>
          <div className="space-y-3">
            {resume.projects.map((proj, idx) => (
              <div key={proj.id || idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                <p className="text-[11px] text-slate-600 mt-1">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-indigo-700 font-medium mt-1">Stack: {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Certs */}
      <div className="grid grid-cols-2 gap-4 text-xs border-t border-slate-200 pt-3">
        {resume.education && (
          <div>
            <h4 className="font-bold text-indigo-900 uppercase text-[11px] mb-1">Education</h4>
            {resume.education.map((edu, idx) => (
              <p key={idx} className="text-slate-700 text-xs">{edu.degree} in {edu.fieldOfStudy} — {edu.institution}</p>
            ))}
          </div>
        )}
        {resume.certifications && (
          <div>
            <h4 className="font-bold text-indigo-900 uppercase text-[11px] mb-1">Certifications</h4>
            {resume.certifications.map((c, idx) => (
              <p key={idx} className="text-slate-700 text-xs">• {c.name} ({c.issuer})</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
