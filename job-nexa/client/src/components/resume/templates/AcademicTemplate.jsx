import React from 'react';
import { BookMarked, GraduationCap, FileText } from 'lucide-react';

export default function AcademicTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#831843'; // pink-900 / wine

  return (
    <div className="bg-white text-slate-900 p-8 min-h-[1050px] shadow-sm print:p-0 font-serif">
      {/* Formal Academic Header */}
      <div className="text-center border-b pb-5 mb-6 border-slate-300">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">{p.fullName || 'Dr. Candidate Name'}</h1>
        <p className="text-sm font-sans font-medium mt-1 uppercase tracking-wider text-slate-700">{resume.targetRole || 'Postdoctoral Researcher / Assistant Professor'}</p>
        
        <div className="flex justify-center flex-wrap gap-4 text-xs font-sans text-slate-600 mt-3">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.portfolioUrl && <span>• ORCID / Google Scholar</span>}
        </div>
      </div>

      {/* Academic Profile */}
      {p.summary && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2 font-serif">Research Interests & Focus</h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Higher Education */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">Academic Degrees</h2>
          <div className="space-y-3 font-sans">
            {resume.education.map((edu, idx) => (
              <div key={idx} className="flex justify-between items-baseline text-xs">
                <div>
                  <p className="font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</p>
                  <p className="text-slate-600 font-serif italic">{edu.institution}</p>
                  {edu.highlights && <p className="text-[11px] text-slate-500 mt-0.5">{edu.highlights}</p>}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Academic Appointments & Research Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3 font-serif">Research & Teaching Appointments</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                  <span className="text-[11px] text-slate-500 font-mono">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs text-slate-700 font-serif italic">{exp.company}, {exp.location}</p>
                <ul className="mt-1.5 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-600 list-disc ml-4 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Research Publications & Grants */}
      <section className="mb-6 font-sans">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2 font-serif">Selected Publications & Conferences</h2>
        <div className="space-y-2 text-xs text-slate-700">
          <p className="pl-4 -indent-4">
            1. <strong>{p.fullName || 'Author'}</strong>, et al. "High-Throughput Distributed Microservices and Semantic Inference in Neural Query Systems." <em>Proceedings of IEEE International Conference on Systems & Software</em>, 2024.
          </p>
          <p className="pl-4 -indent-4">
            2. <strong>{p.fullName || 'Author'}</strong>, et al. "Optimizing Vector Embeddings and Quantized Graph Search in Latency-Constrained Environments." <em>Journal of Systems Engineering</em>, 2023.
          </p>
        </div>
      </section>

      {/* Core Methodologies & Languages */}
      {resume.skills && (
        <section className="font-sans text-xs border-t border-slate-300 pt-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-1 font-serif">Core Research Methodologies & Tooling</h2>
          <p className="text-slate-700 leading-relaxed">
            {(resume.skills.technical || []).join(' • ')}
          </p>
        </section>
      )}
    </div>
  );
}
