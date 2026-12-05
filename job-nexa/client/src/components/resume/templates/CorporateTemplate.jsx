import React from 'react';

export default function CorporateTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#1e3a8a'; // classic navy
  const fontFamily = styling.fontFamily || 'Georgia, serif';

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0" style={{ fontFamily }}>
      {/* Formal Corporate Header Banner */}
      <div className="bg-slate-900 text-white p-6 -mx-8 -mt-8 mb-6" style={{ backgroundColor: primaryColor }}>
        <h1 className="text-3xl font-bold uppercase tracking-wider">{p.fullName || 'Executive Candidate'}</h1>
        <p className="text-sm font-medium tracking-wide text-slate-200 mt-1">{resume.targetRole || 'Business Executive'}</p>
        
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-200 mt-3 font-sans">
          {p.email && <span>Email: {p.email}</span>}
          {p.phone && <span>Phone: {p.phone}</span>}
          {p.location && <span>Location: {p.location}</span>}
          {p.linkedinUrl && <span>LinkedIn: {p.linkedinUrl}</span>}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b-2 border-slate-300 pb-1 mb-2" style={{ color: primaryColor }}>Executive Summary</h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify font-sans">{p.summary}</p>
        </section>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b-2 border-slate-300 pb-1 mb-3" style={{ color: primaryColor }}>Professional Experience</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline font-sans">
                  <h3 className="text-xs font-bold text-slate-900 uppercase">{exp.role}</h3>
                  <span className="text-xs font-semibold text-slate-600">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-slate-700 font-sans italic">{exp.company}, {exp.location}</p>
                <ul className="mt-2 space-y-1 font-sans">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-700 list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Credentials */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {resume.education && resume.education.length > 0 && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider border-b-2 border-slate-300 pb-1 mb-2" style={{ color: primaryColor }}>Education</h2>
            <div className="space-y-2 font-sans">
              {resume.education.map((edu, idx) => (
                <div key={edu.id || idx} className="text-xs">
                  <p className="font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</p>
                  <p className="text-slate-600">{edu.institution} ({edu.startDate} – {edu.endDate})</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.certifications && resume.certifications.length > 0 && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider border-b-2 border-slate-300 pb-1 mb-2" style={{ color: primaryColor }}>Certifications & Honors</h2>
            <div className="space-y-1.5 font-sans text-xs">
              {resume.certifications.map((c, idx) => (
                <p key={idx} className="text-slate-700">• <strong className="text-slate-900">{c.name}</strong> — {c.issuer}</p>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Core Competencies */}
      {resume.skills && (
        <section className="font-sans">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b-2 border-slate-300 pb-1 mb-2 font-serif" style={{ color: primaryColor }}>Core Competencies</h2>
          <div className="grid grid-cols-3 gap-2 text-xs text-slate-700">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx}>✓ {sk}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
