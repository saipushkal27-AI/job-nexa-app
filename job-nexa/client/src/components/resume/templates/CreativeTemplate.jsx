import React from 'react';
import { Palette, Sparkles, ExternalLink } from 'lucide-react';

export default function CreativeTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#db2777'; // pink-600

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* Header with artistic gradient frame */}
      <div className="relative p-6 rounded-3xl bg-slate-900 text-white overflow-hidden mb-6">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-gradient-to-br from-pink-500/30 to-purple-500/20 blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

        <div className="relative z-10 flex justify-between items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-pink-500/20 text-pink-300 border border-pink-500/30 mb-2">
              <Palette className="w-3 h-3 text-pink-400" /> Creative Portfolio Resume
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">{p.fullName || 'Creative Leader'}</h1>
            <p className="text-sm font-semibold text-pink-400 mt-1">{resume.targetRole || 'Product Designer & Full-Stack Creative'}</p>
          </div>
          <Sparkles className="w-7 h-7 text-pink-400/80" />
        </div>

        <div className="relative z-10 flex flex-wrap gap-4 text-xs text-slate-300 mt-4 pt-3 border-t border-slate-800">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.portfolioUrl && (
            <span className="text-pink-400 font-semibold flex items-center gap-1">
              Portfolio <ExternalLink className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-1.5">Design Philosophy & Summary</h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Projects Showcase */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-3">Portfolio Highlights & Shipped Design Systems</h2>
          <div className="grid grid-cols-2 gap-4">
            {resume.projects.map((proj, idx) => (
              <div key={idx} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                <p className="text-[11px] text-slate-600 mt-1">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-pink-600 font-semibold mt-1">Tools: {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-3">Creative Experience</h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={idx} className="border-l-2 border-pink-500 pl-3">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                  <span className="text-[11px] text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-slate-700">{exp.company} <span className="font-normal text-slate-400">({exp.location})</span></p>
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

      {/* Creative Skills & Tools */}
      {resume.skills && (
        <section className="border-t border-slate-200 pt-3 text-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-2">Design & Technical Toolkit</h2>
          <div className="flex flex-wrap gap-1.5">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-pink-50 border border-pink-200 text-pink-900 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
