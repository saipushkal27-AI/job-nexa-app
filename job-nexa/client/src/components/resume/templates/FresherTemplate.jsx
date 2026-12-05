import React from 'react';
import { GraduationCap, Award, BookOpen } from 'lucide-react';

export default function FresherTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#059669'; // emerald-600

  return (
    <div className="bg-white text-slate-800 p-8 min-h-[1050px] shadow-sm print:p-0">
      {/* Header */}
      <div className="text-center pb-5 border-b-2 mb-6" style={{ borderColor: primaryColor }}>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{p.fullName || 'Graduate Candidate'}</h1>
        <p className="text-sm font-semibold mt-1" style={{ color: primaryColor }}>{resume.targetRole || 'Entry-Level Software Engineer'}</p>
        
        <div className="flex justify-center flex-wrap gap-4 text-xs text-slate-600 mt-3">
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>• {p.phone}</span>}
          {p.location && <span>• {p.location}</span>}
          {p.linkedinUrl && <span>• LinkedIn</span>}
          {p.githubUrl && <span>• GitHub</span>}
        </div>
      </div>

      {/* Career Objective */}
      {p.summary && (
        <section className="mb-6 bg-emerald-50/40 p-4 rounded-xl border border-emerald-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-950 mb-1 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" /> Career Objective
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed text-justify">{p.summary}</p>
        </section>
      )}

      {/* Education First (Highlight for Freshers) */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <GraduationCap className="w-4 h-4" /> Academic Background
          </h2>
          <div className="space-y-3">
            {resume.education.map((edu, idx) => (
              <div key={edu.id || idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</h3>
                  <span className="text-xs font-medium text-slate-500">{edu.startDate} – {edu.endDate}</span>
                </div>
                <p className="text-xs font-semibold text-slate-700">{edu.institution} {edu.gpa ? `— CGPA/GPA: ${edu.gpa}` : ''}</p>
                {edu.highlights && (
                  <p className="text-[11px] text-slate-600 mt-1 italic">{edu.highlights}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Academic Capstone & Personal Projects */}
      {resume.projects && resume.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: primaryColor }}>Academic & Capstone Projects</h2>
          <div className="space-y-3">
            {resume.projects.map((proj, idx) => (
              <div key={proj.id || idx} className="border-l-2 border-emerald-500 pl-3">
                <div className="flex justify-between">
                  <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                  {proj.githubUrl && <span className="text-[10px] text-emerald-700 font-medium">Source Code</span>}
                </div>
                <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                {proj.technologies && (
                  <p className="text-[10px] text-slate-500 mt-1"><span className="font-semibold text-slate-700">Technologies:</span> {proj.technologies}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Skills */}
      {resume.skills && (
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Technical & Soft Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {(resume.skills.technical || []).map((sk, idx) => (
              <span key={idx} className="bg-slate-100 border border-slate-200 text-slate-800 text-[11px] px-2 py-0.5 rounded font-medium">
                {sk}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Honors & Extracurriculars */}
      {resume.achievements && resume.achievements.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: primaryColor }}>
            <Award className="w-3.5 h-3.5" /> Honors & Competitions
          </h2>
          <div className="space-y-1.5 text-xs">
            {resume.achievements.map((ach, idx) => (
              <p key={idx} className="text-slate-700">
                <strong className="text-slate-900">{ach.title}:</strong> {ach.description} ({ach.date})
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
