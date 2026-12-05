import React from 'react';

export default function AtsFriendlyTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};

  return (
    <div className="bg-white text-black p-8 min-h-[1050px] shadow-sm print:p-0 font-sans max-w-3xl mx-auto">
      {/* ATS Header: Standard single column, zero icons, plain text */}
      <div className="text-center pb-4 mb-4 border-b border-black">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-black">{p.fullName || 'Candidate Name'}</h1>
        <p className="text-sm font-semibold mt-0.5 text-black">{resume.targetRole || 'Software Professional'}</p>
        
        <p className="text-xs text-black mt-2">
          {p.location && <span>{p.location}</span>}
          {p.phone && <span> | Phone: {p.phone}</span>}
          {p.email && <span> | Email: {p.email}</span>}
        </p>
        {(p.linkedinUrl || p.githubUrl || p.portfolioUrl) && (
          <p className="text-xs text-black mt-1">
            {p.linkedinUrl && <span>LinkedIn: {p.linkedinUrl}</span>}
            {p.githubUrl && <span> | GitHub: {p.githubUrl}</span>}
            {p.portfolioUrl && <span> | Portfolio: {p.portfolioUrl}</span>}
          </p>
        )}
      </div>

      {/* Professional Summary */}
      {p.summary && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">Professional Summary</h2>
          <p className="text-xs text-black leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Technical Skills */}
      {resume.skills && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">Technical & Professional Skills</h2>
          <p className="text-xs text-black leading-relaxed">
            <strong>Core Skills: </strong>
            {(resume.skills.technical || []).join(', ')}
          </p>
          {resume.skills.soft && (
            <p className="text-xs text-black leading-relaxed mt-1">
              <strong>Competencies: </strong>
              {resume.skills.soft.join(', ')}
            </p>
          )}
        </section>
      )}

      {/* Work Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Work Experience</h2>
          <div className="space-y-3">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-baseline text-xs">
                  <strong>{exp.role} — {exp.company}</strong>
                  <span>{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs text-black italic">{exp.location}</p>
                {exp.technologies && (
                  <p className="text-[11px] text-black">Technologies Used: {exp.technologies}</p>
                )}
                <ul className="mt-1 space-y-0.5">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-black list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Technical Projects</h2>
          <div className="space-y-2">
            {resume.projects.map((proj, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs">
                  <strong>{proj.title}</strong>
                  {proj.liveUrl && <span>URL: {proj.liveUrl}</span>}
                </div>
                <p className="text-xs text-black">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[11px] text-black">Technologies: {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">Education</h2>
          <div className="space-y-1">
            {resume.education.map((edu, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <div>
                  <strong>{edu.degree} in {edu.fieldOfStudy}</strong>, {edu.institution}
                  {edu.gpa && <span> — GPA: {edu.gpa}</span>}
                </div>
                <span>{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {resume.certifications && resume.certifications.length > 0 && (
        <section className="mb-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">Certifications</h2>
          <ul className="text-xs space-y-0.5">
            {resume.certifications.map((c, idx) => (
              <li key={idx} className="list-disc ml-4">
                <strong>{c.name}</strong> — {c.issuer} ({c.issueDate})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
