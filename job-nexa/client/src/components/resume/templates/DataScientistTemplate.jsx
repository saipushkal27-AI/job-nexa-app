import React from 'react';
import { BarChart3, Database, FileSpreadsheet } from 'lucide-react';

export default function DataScientistTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#0d9488'; // teal-600

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 pb-5 mb-5" style={{ borderColor: primaryColor }}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{p.fullName || 'Data Scientist'}</h1>
          <p className="text-base font-semibold mt-1" style={{ color: primaryColor }}>{resume.targetRole || 'Data Scientist & Quantitative Analyst'}</p>
        </div>
        <div className="text-right text-xs text-slate-600 space-y-0.5">
          {p.email && <p>{p.email}</p>}
          {p.phone && <p>{p.phone}</p>}
          {p.location && <p>{p.location}</p>}
          {p.githubUrl && <p className="font-medium text-teal-700">GitHub: {p.githubUrl}</p>}
        </div>
      </div>

      {/* Quantitative Summary */}
      {p.summary && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: primaryColor }}>Analytical Profile</h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Analytics Stack & Tooling */}
      {resume.skills && (
        <section className="mb-6 bg-teal-50/50 p-3.5 rounded-lg border border-teal-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-teal-900 mb-2 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-teal-600" /> Statistical Modeling, SQL & Data Pipelines
          </h2>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-white border border-teal-200 text-teal-900 px-2 py-0.5 rounded text-[11px] font-medium">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-3" style={{ color: primaryColor, borderColor: primaryColor }}>Data Science & Analytics Experience</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{exp.role} <span className="font-semibold text-slate-600">| {exp.company}</span></h3>
                  <span className="text-[11px] font-medium text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                {exp.technologies && (
                  <p className="text-[10px] text-teal-800 mt-0.5 font-medium">Tooling: {exp.technologies}</p>
                )}
                <ul className="mt-1.5 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-700 list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Data Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-3" style={{ color: primaryColor, borderColor: primaryColor }}>Featured Machine Learning & Analytics Projects</h2>
          <div className="space-y-2.5">
            {resume.projects.map((proj, idx) => (
              <div key={proj.id || idx} className="border border-slate-200 p-2.5 rounded-lg">
                <div className="flex justify-between">
                  <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                  {proj.liveUrl && <span className="text-[10px] text-teal-700 font-medium">Demo Available</span>}
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-teal-800 font-semibold mt-1">Tech: {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education && (
        <section className="border-t pt-3 text-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Quantitative Education & Degrees</h2>
          {resume.education.map((edu, idx) => (
            <p key={idx} className="text-slate-700">
              <strong className="text-slate-900">{edu.degree} in {edu.fieldOfStudy}</strong> — {edu.institution} ({edu.startDate} – {edu.endDate}) {edu.gpa ? `| GPA: ${edu.gpa}` : ''}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
