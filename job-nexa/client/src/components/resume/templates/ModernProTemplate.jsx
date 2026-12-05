import React from 'react';
import { Mail, Phone, MapPin, Globe, Link } from 'lucide-react';

export default function ModernProTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#2563eb';
  const fontFamily = styling.fontFamily || 'inherit';

  return (
    <div className="bg-white text-slate-800 p-8 shadow-sm print:p-0 print:shadow-none min-h-[1050px]" style={{ fontFamily }}>
      {/* Header */}
      <div className="border-b-2 pb-6 mb-6" style={{ borderColor: primaryColor }}>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{p.fullName || 'Candidate Name'}</h1>
        <p className="text-lg font-semibold mt-1" style={{ color: primaryColor }}>{resume.targetRole || 'Software Professional'}</p>
        
        <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-3">
          {p.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{p.email}</span>}
          {p.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{p.phone}</span>}
          {p.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.location}</span>}
          {p.linkedinUrl && <span className="flex items-center gap-1"><Link className="w-3.5 h-3.5" />LinkedIn</span>}
          {p.githubUrl && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />GitHub</span>}
          {p.portfolioUrl && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />Portfolio</span>}
        </div>
      </div>

      {/* Two Column Body */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (Main Experience) */}
        <div className="col-span-8 space-y-6">
          {/* Executive Summary */}
          {p.summary && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Professional Summary</h2>
              <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
            </section>
          )}

          {/* Work Experience */}
          {resume.experience && resume.experience.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Work Experience</h2>
              <div className="space-y-4">
                {resume.experience.map((exp, idx) => (
                  <div key={exp.id || idx} className="relative pl-3 border-l-2 border-slate-200">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                      <span className="text-[11px] font-medium text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">{exp.company} <span className="text-slate-400 font-normal">| {exp.location}</span></p>
                    {exp.technologies && (
                      <p className="text-[10px] text-slate-500 mt-0.5"><span className="font-medium text-slate-600">Tech:</span> {exp.technologies}</p>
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

          {/* High-Impact Projects */}
          {resume.projects && resume.projects.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Key Projects</h2>
              <div className="space-y-3">
                {resume.projects.map((proj, idx) => (
                  <div key={proj.id || idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                      {proj.liveUrl && <span className="text-[10px] font-medium" style={{ color: primaryColor }}>Live Demo</span>}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">{proj.description}</p>
                    {proj.technologies && (
                      <p className="text-[10px] text-slate-500 mt-1"><span className="font-semibold text-slate-600">Stack:</span> {proj.technologies}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column (Skills, Education, Certs) */}
        <div className="col-span-4 space-y-6">
          {/* Skills */}
          {resume.skills && (
            <section className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: primaryColor }}>Core Competencies</h2>
              
              <div className="space-y-3">
                {resume.skills.technical && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 block mb-1">Technical Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {resume.skills.technical.map((sk, idx) => (
                        <span key={idx} className="text-[10px] bg-white border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-medium">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}

                {resume.skills.soft && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 block mb-1">Soft Skills</span>
                    <p className="text-[10px] text-slate-600 leading-relaxed">{resume.skills.soft.join(' • ')}</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Education */}
          {resume.education && resume.education.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Education</h2>
              <div className="space-y-3">
                {resume.education.map((edu, idx) => (
                  <div key={edu.id || idx} className="text-xs">
                    <p className="font-bold text-slate-800">{edu.degree} in {edu.fieldOfStudy}</p>
                    <p className="text-slate-600 text-[11px]">{edu.institution}</p>
                    <p className="text-slate-400 text-[10px]">{edu.startDate} – {edu.endDate} {edu.gpa ? `| GPA: ${edu.gpa}` : ''}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {resume.certifications && resume.certifications.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Certifications</h2>
              <div className="space-y-2">
                {resume.certifications.map((c, idx) => (
                  <div key={c.id || idx} className="text-xs">
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    <p className="text-slate-500 text-[10px]">{c.issuer} ({c.issueDate})</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages */}
          {resume.languages && resume.languages.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: primaryColor }}>Languages</h2>
              <div className="space-y-1 text-xs">
                {resume.languages.map((l, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span className="font-medium text-slate-700">{l.language}</span>
                    <span className="text-slate-500">{l.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
