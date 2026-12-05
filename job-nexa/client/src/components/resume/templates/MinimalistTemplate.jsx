import React from 'react';

export default function MinimalistTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const fontFamily = styling.fontFamily || 'Merriweather, serif';

  return (
    <div className="bg-white text-neutral-900 p-10 min-h-[1050px] print:p-0 print:shadow-none" style={{ fontFamily }}>
      {/* Centered Minimalist Header */}
      <div className="text-center pb-6 border-b border-neutral-300">
        <h1 className="text-2xl tracking-widest uppercase font-normal text-neutral-900">{p.fullName || 'Candidate Name'}</h1>
        <p className="text-xs tracking-wider text-neutral-500 uppercase mt-1">{resume.targetRole || 'Professional'}</p>
        
        <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-600 mt-3 font-sans">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.linkedinUrl && <span>• LinkedIn</span>}
          {p.portfolioUrl && <span>• Portfolio</span>}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <div className="my-6">
          <p className="text-xs leading-relaxed text-neutral-700 italic text-center max-w-2xl mx-auto">{p.summary}</p>
        </div>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs uppercase tracking-widest text-neutral-900 font-bold border-b border-neutral-200 pb-1 mb-3">Experience</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline font-sans">
                  <span className="text-xs font-bold text-neutral-900">{exp.role} — <span className="font-normal italic text-neutral-700">{exp.company}</span></span>
                  <span className="text-[10px] text-neutral-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                {exp.technologies && (
                  <p className="text-[10px] text-neutral-500 font-mono mt-0.5">Stack: {exp.technologies}</p>
                )}
                <ul className="mt-1.5 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-neutral-600 list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs uppercase tracking-widest text-neutral-900 font-bold border-b border-neutral-200 pb-1 mb-3">Education</h2>
          <div className="space-y-2">
            {resume.education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline font-sans">
                <div>
                  <span className="text-xs font-semibold text-neutral-900">{edu.degree} in {edu.fieldOfStudy}</span>
                  <span className="text-xs text-neutral-600">, {edu.institution}</span>
                </div>
                <span className="text-[10px] text-neutral-500">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {resume.skills && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs uppercase tracking-widest text-neutral-900 font-bold border-b border-neutral-200 pb-1 mb-2 font-serif">Skills</h2>
          <p className="text-xs text-neutral-700 leading-relaxed">
            <strong className="text-neutral-900">Technical: </strong>
            {(resume.skills.technical || []).join(', ')}
          </p>
          {resume.skills.soft && (
            <p className="text-xs text-neutral-700 leading-relaxed mt-1">
              <strong className="text-neutral-900">Soft Skills: </strong>
              {resume.skills.soft.join(', ')}
            </p>
          )}
        </section>
      )}

      {/* Certifications & Projects */}
      {resume.certifications && resume.certifications.length > 0 && (
        <section className="font-sans">
          <h2 className="text-xs uppercase tracking-widest text-neutral-900 font-bold border-b border-neutral-200 pb-1 mb-2 font-serif">Certifications</h2>
          <div className="flex flex-wrap gap-x-4 text-xs text-neutral-700">
            {resume.certifications.map((c, idx) => (
              <span key={idx}>• {c.name} ({c.issuer})</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
