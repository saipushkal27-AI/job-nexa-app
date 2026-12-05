import React from 'react';
import { Target, Zap, BookOpen } from 'lucide-react';

export default function InternshipTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#ea580c'; // orange-600

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* Header with vibrant accent bar */}
      <div className="border-l-4 pl-4 py-1 mb-6" style={{ borderColor: primaryColor }}>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{p.fullName || 'Student Applicant'}</h1>
        <p className="text-sm font-semibold mt-0.5" style={{ color: primaryColor }}>Internship Candidate — {resume.targetRole || 'Software Engineering Intern'}</p>
        
        <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-2">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.githubUrl && <span>• GitHub</span>}
          {p.linkedinUrl && <span>• LinkedIn</span>}
        </div>
      </div>

      {/* Target Focus */}
      {p.summary && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <Target className="w-3.5 h-3.5" /> Target Internship Objective
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Education & Relevant Coursework */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <BookOpen className="w-3.5 h-3.5" /> Current Degree & Coursework
          </h2>
          <div className="space-y-3">
            {resume.education.map((edu, idx) => (
              <div key={idx} className="bg-orange-50/40 p-3 rounded-lg border border-orange-100">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</h3>
                  <span className="text-[11px] text-slate-500">{edu.startDate} – {edu.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-slate-700">{edu.institution} {edu.gpa ? `| GPA: ${edu.gpa}` : ''}</p>
                {edu.highlights && (
                  <p className="text-[11px] text-slate-600 mt-1"><span className="font-semibold text-slate-700">Coursework:</span> {edu.highlights}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Prior Internships or Projects */}
      {(resume.internships || resume.experience) && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <Zap className="w-3.5 h-3.5" /> Hands-On Internships & Experience
          </h2>
          <div className="space-y-3">
            {[...(resume.internships || []), ...(resume.experience || [])].slice(0, 3).map((item, idx) => (
              <div key={idx} className="border-l-2 border-slate-200 pl-3">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{item.role}</h3>
                  <span className="text-[10px] text-slate-500">{item.startDate} – {item.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-orange-950">{item.company}</p>
                <ul className="mt-1.5 space-y-1">
                  {(item.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-600 list-disc ml-3 leading-relaxed">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Showcase Projects</h2>
          <div className="space-y-2">
            {resume.projects.map((proj, idx) => (
              <div key={idx} className="border border-slate-200 p-2.5 rounded-lg">
                <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                <p className="text-[11px] text-slate-600 mt-0.5">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-orange-700 font-medium mt-1">Stack: {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {resume.skills && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Technical Skills & Tools</h2>
          <div className="flex flex-wrap gap-1.5">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-slate-100 text-slate-800 text-[10px] font-medium px-2 py-0.5 rounded">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
