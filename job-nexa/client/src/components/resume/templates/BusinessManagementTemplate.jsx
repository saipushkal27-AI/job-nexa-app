import React from 'react';
import { TrendingUp, Users, DollarSign, Award } from 'lucide-react';

export default function BusinessManagementTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#0f766e'; // teal-700

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* Executive Header */}
      <div className="flex justify-between items-end border-b-2 pb-5 mb-6" style={{ borderColor: primaryColor }}>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{p.fullName || 'Business Leader'}</h1>
          <p className="text-sm font-semibold mt-1 uppercase tracking-wide" style={{ color: primaryColor }}>{resume.targetRole || 'VP of Operations / Business Manager'}</p>
        </div>
        <div className="text-right text-xs text-slate-600 font-medium space-y-0.5">
          {p.email && <p>{p.email}</p>}
          {p.phone && <p>{p.phone}</p>}
          {p.location && <p>{p.location}</p>}
          {p.linkedinUrl && <p className="text-teal-800 font-semibold">{p.linkedinUrl}</p>}
        </div>
      </div>

      {/* Leadership Profile */}
      {p.summary && (
        <section className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <TrendingUp className="w-3.5 h-3.5" /> Executive Summary & Value Proposition
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Experience with Business KPIs */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-3" style={{ color: primaryColor, borderColor: primaryColor }}>
            Leadership & Management Career History
          </h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx} className="border-l-2 pl-3 border-teal-600">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900 uppercase">{exp.role}</h3>
                  <span className="text-[11px] font-semibold text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-slate-700">{exp.company} — <span className="font-normal text-slate-500">{exp.location}</span></p>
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

      {/* Core Competencies Matrix */}
      {resume.skills && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 mb-2.5" style={{ color: primaryColor, borderColor: primaryColor }}>
            Strategic Competencies & Functional Expertise
          </h2>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {(resume.skills.technical || []).map((sk, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 p-1.5 rounded text-center font-medium text-slate-800">
                {sk}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Credentials */}
      <div className="grid grid-cols-2 gap-4 text-xs border-t border-slate-200 pt-4">
        {resume.education && (
          <div>
            <h3 className="font-bold text-slate-900 uppercase text-[11px] mb-1">Academic Credentials</h3>
            {resume.education.map((edu, idx) => (
              <p key={idx} className="text-slate-700 text-xs">{edu.degree} in {edu.fieldOfStudy} — {edu.institution}</p>
            ))}
          </div>
        )}
        {resume.certifications && (
          <div>
            <h3 className="font-bold text-slate-900 uppercase text-[11px] mb-1">Executive Certifications</h3>
            {resume.certifications.map((c, idx) => (
              <p key={idx} className="text-slate-700 text-xs">• {c.name} ({c.issuer})</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
