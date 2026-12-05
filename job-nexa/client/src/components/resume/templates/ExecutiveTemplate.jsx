import React from 'react';
import { Briefcase, Building2, Award } from 'lucide-react';

export default function ExecutiveTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#09090b'; // dark zinc

  return (
    <div className="bg-white text-zinc-900 p-8 min-h-[1050px] shadow-sm print:p-0 font-serif">
      {/* Executive Header */}
      <div className="border-b-2 border-zinc-900 pb-6 mb-6 text-center">
        <h1 className="text-3xl font-extrabold uppercase tracking-widest text-zinc-950">{p.fullName || 'Executive Candidate'}</h1>
        <p className="text-sm font-sans tracking-wider uppercase text-zinc-600 mt-1 font-semibold">{resume.targetRole || 'Chief Technology Officer / VP of Engineering'}</p>
        
        <div className="flex justify-center flex-wrap gap-4 text-xs font-sans text-zinc-600 mt-3">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.linkedinUrl && <span>• LinkedIn Executive Profile</span>}
        </div>
      </div>

      {/* Board & Strategic Value Summary */}
      {p.summary && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-900 border-b border-zinc-300 pb-1 mb-2 font-serif">Executive Leadership & Board Mandate</h2>
          <p className="text-xs text-zinc-800 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Career Trajectory & P&L Leadership */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-900 border-b border-zinc-300 pb-1 mb-3 font-serif">Executive Experience & Corporate Achievements</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-zinc-950 uppercase">{exp.role}</h3>
                  <span className="text-xs font-semibold text-zinc-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-zinc-700 italic">{exp.company}, {exp.location}</p>
                <ul className="mt-2 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-zinc-700 list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Executive Core Competencies */}
      {resume.skills && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-900 border-b border-zinc-300 pb-1 mb-2 font-serif">Executive Capabilities & Enterprise Governance</h2>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="border border-zinc-300 p-1.5 rounded text-center font-medium text-zinc-800">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Education & Board Appointments */}
      <div className="grid grid-cols-2 gap-4 text-xs font-sans border-t border-zinc-300 pt-3">
        {resume.education && (
          <div>
            <h3 className="font-bold text-zinc-900 uppercase text-[11px] mb-1 font-serif">Education</h3>
            {resume.education.map((edu, idx) => (
              <p key={idx} className="text-zinc-700">{edu.degree} in {edu.fieldOfStudy} — {edu.institution}</p>
            ))}
          </div>
        )}
        {resume.certifications && (
          <div>
            <h3 className="font-bold text-zinc-900 uppercase text-[11px] mb-1 font-serif">Credentials</h3>
            {resume.certifications.map((c, idx) => (
              <p key={idx} className="text-zinc-700">• {c.name} ({c.issuer})</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
