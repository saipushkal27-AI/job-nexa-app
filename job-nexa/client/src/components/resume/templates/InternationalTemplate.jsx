import React from 'react';
import { Globe2, CheckCircle2, Shield } from 'lucide-react';

export default function InternationalTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#0369a1'; // sky-700

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* International Header */}
      <div className="flex justify-between items-start border-b-2 pb-5 mb-5" style={{ borderColor: primaryColor }}>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{p.fullName || 'Global Professional'}</h1>
          <p className="text-sm font-semibold mt-1" style={{ color: primaryColor }}>{resume.targetRole || 'International Solutions Architect'}</p>
          
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
            <span className="flex items-center gap-1 font-medium bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full text-[10px]">
              <Globe2 className="w-3 h-3" /> Global Mobility: Remote & Relocation Ready
            </span>
            <span className="text-slate-400">•</span>
            <span>Work Authorization: Verified</span>
          </div>
        </div>

        <div className="text-right text-xs text-slate-600 space-y-0.5">
          {p.email && <p>{p.email}</p>}
          {p.phone && <p>{p.phone}</p>}
          {p.location && <p>{p.location}</p>}
          {p.linkedinUrl && <p className="text-sky-700 font-medium">LinkedIn Profile</p>}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: primaryColor }}>Global Profile & Executive Summary</h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Multilingual Fluency */}
      {resume.languages && resume.languages.length > 0 && (
        <section className="mb-6 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">Multilingual Fluency & Cultural Competence</h2>
          <div className="grid grid-cols-3 gap-3">
            {resume.languages.map((l, idx) => (
              <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200 text-xs">
                <span className="font-bold text-slate-900 block">{l.language}</span>
                <span className="text-[11px] text-sky-700 font-medium">{l.proficiency}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* International Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-3" style={{ color: primaryColor, borderColor: primaryColor }}>
            Cross-Border & Distributed Experience
          </h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={idx} className="border-l-2 pl-3 border-sky-600">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                  <span className="text-[11px] text-slate-500 font-medium">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-sky-950">{exp.company} <span className="font-normal text-slate-500">({exp.location})</span></p>
                <ul className="mt-1.5 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-600 list-disc ml-3 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills Matrix */}
      {resume.skills && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-2" style={{ color: primaryColor, borderColor: primaryColor }}>
            Global Technical Standards & Tools
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-sky-50 border border-sky-200 text-sky-900 text-[11px] px-2 py-0.5 rounded font-medium">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education && (
        <section className="border-t border-slate-200 pt-3 text-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: primaryColor }}>Education & Accreditations</h2>
          {resume.education.map((edu, idx) => (
            <p key={idx} className="text-slate-700">
              <strong className="text-slate-900">{edu.degree} in {edu.fieldOfStudy}</strong> — {edu.institution} ({edu.startDate} – {edu.endDate})
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
