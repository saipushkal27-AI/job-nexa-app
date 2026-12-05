import React from 'react';
import { Terminal, Globe, Code2, Cpu, GitFork } from 'lucide-react';

export default function SoftwareDevTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#0284c7'; // cyan/sky blue
  const fontFamily = styling.fontFamily || 'JetBrains Mono, monospace';

  return (
    <div className="bg-slate-900 text-slate-200 p-8 min-h-[1050px] shadow-sm print:bg-white print:text-slate-900" style={{ fontFamily }}>
      {/* Dev Terminal Header */}
      <div className="border border-slate-700 bg-slate-950/70 p-5 rounded-lg mb-6">
        <div className="flex items-center gap-2 mb-3 text-slate-500">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          <span className="text-xs text-slate-400 font-mono ml-2">dev@root:~/{p.fullName ? p.fullName.toLowerCase().replace(/\s+/g, '-') : 'profile'}</span>
        </div>

        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Terminal className="w-5 h-5 text-sky-400" />
          {p.fullName || 'Software Engineer'}
        </h1>
        <p className="text-sky-400 text-xs font-mono mt-1 font-semibold">&gt; {resume.targetRole || 'Full-Stack Software Engineer'}</p>

        <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-3 font-mono">
          {p.email && <span>email: "{p.email}"</span>}
          {p.phone && <span>tel: "{p.phone}"</span>}
          {p.location && <span>loc: "{p.location}"</span>}
          {p.githubUrl && <span className="text-sky-400">gh: "{p.githubUrl}"</span>}
          {p.portfolioUrl && <span className="text-emerald-400">web: "{p.portfolioUrl}"</span>}
        </div>
      </div>

      {/* Tech Stack Matrix */}
      {resume.skills && (
        <section className="mb-6 bg-slate-800/40 p-4 rounded-lg border border-slate-700">
          <h2 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2 flex items-center gap-1.5 font-mono">
            <Cpu className="w-3.5 h-3.5" /> Tech Stack Matrix
          </h2>
          <div className="flex flex-wrap gap-1.5 font-mono">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-sky-950/80 text-sky-300 border border-sky-800 text-[10px] px-2 py-0.5 rounded">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3 font-mono flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" /> Production Experience
          </h2>
          <div className="space-y-4">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx} className="border-l-2 border-sky-500/50 pl-3">
                <div className="flex justify-between items-baseline font-mono">
                  <h3 className="text-xs font-bold text-white">{exp.role} @ <span className="text-sky-300">{exp.company}</span></h3>
                  <span className="text-[10px] text-slate-400">{exp.startDate} – {exp.isCurrent ? 'HEAD' : exp.endDate}</span>
                </div>
                {exp.technologies && (
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">dependencies: [{exp.technologies}]</p>
                )}
                <ul className="mt-2 space-y-1 font-sans">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-300 list-disc ml-3 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Open Source & Key Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3 font-mono">Shipped Systems & Projects</h2>
          <div className="grid grid-cols-2 gap-4">
            {resume.projects.map((proj, idx) => (
              <div key={proj.id || idx} className="bg-slate-800/50 border border-slate-700 p-3 rounded-lg">
                <h3 className="text-xs font-bold text-white font-mono">{proj.title}</h3>
                <p className="text-[11px] text-slate-300 mt-1 font-sans">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-sky-400 font-mono mt-1">&gt; {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education & Certs */}
      <div className="grid grid-cols-2 gap-4 text-xs font-mono border-t border-slate-800 pt-4">
        {resume.education && (
          <div>
            <h4 className="text-sky-400 text-[11px] font-bold uppercase mb-1">Education</h4>
            {resume.education.map((edu, idx) => (
              <p key={idx} className="text-slate-300 text-[11px]">{edu.degree} — {edu.institution}</p>
            ))}
          </div>
        )}
        {resume.certifications && (
          <div>
            <h4 className="text-sky-400 text-[11px] font-bold uppercase mb-1">Certifications</h4>
            {resume.certifications.map((c, idx) => (
              <p key={idx} className="text-slate-300 text-[11px]">• {c.name}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
