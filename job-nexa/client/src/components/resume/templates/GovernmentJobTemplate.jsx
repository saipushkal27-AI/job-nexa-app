import React from 'react';
import { ShieldCheck, FileText } from 'lucide-react';

export default function GovernmentJobTemplate({ resume, styling = {} }) {
  const p = resume.personalInfo || {};
  const primaryColor = styling.colorTheme || '#1e293b'; // slate-800

  return (
    <div className="bg-white text-slate-900 p-8 min-h-[1050px] shadow-sm print:p-0 font-serif">
      {/* Official Government Format Header */}
      <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
        <div className="flex items-center justify-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-slate-800" />
          <span className="text-xs uppercase tracking-widest font-sans font-bold text-slate-700">Standardized Official Curriculum Vitae / Bio-Data</span>
        </div>
        <h1 className="text-2xl font-bold uppercase tracking-wide text-slate-950">{p.fullName || 'Candidate Name'}</h1>
        <p className="text-xs font-sans text-slate-600 mt-1 uppercase">Application for Cadre / Post: <strong className="text-slate-900">{resume.targetRole || 'Gazetted Officer Grade-A'}</strong></p>
      </div>

      {/* Official Personal Particulars Table */}
      <section className="mb-5 font-sans">
        <h2 className="text-xs font-bold uppercase tracking-wider bg-slate-100 border border-slate-300 px-3 py-1 text-slate-900 mb-2 font-serif">1. Personal Particulars & Verification Details</h2>
        <div className="grid grid-cols-2 border border-slate-200 text-xs divide-x divide-y divide-slate-200">
          <div className="p-2"><strong className="text-slate-600">Full Name:</strong> {p.fullName}</div>
          <div className="p-2"><strong className="text-slate-600">Nationality:</strong> Citizen (Verified)</div>
          <div className="p-2"><strong className="text-slate-600">Email Address:</strong> {p.email}</div>
          <div className="p-2"><strong className="text-slate-600">Contact Number:</strong> {p.phone}</div>
          <div className="p-2 col-span-2"><strong className="text-slate-600">Residential Address:</strong> {p.location}</div>
        </div>
      </section>

      {/* Educational Qualifications Chronological Table */}
      {resume.education && resume.education.length > 0 && (
        <section className="mb-5 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-wider bg-slate-100 border border-slate-300 px-3 py-1 text-slate-900 mb-2 font-serif">2. Educational & Technical Qualifications</h2>
          <table className="w-full text-xs border border-slate-300 text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-300">
                <th className="p-2 border-r border-slate-300">Degree / Examination</th>
                <th className="p-2 border-r border-slate-300">Institution / Board</th>
                <th className="p-2 border-r border-slate-300">Year</th>
                <th className="p-2">Score / CGPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {resume.education.map((edu, idx) => (
                <tr key={idx}>
                  <td className="p-2 border-r border-slate-300 font-semibold">{edu.degree} ({edu.fieldOfStudy})</td>
                  <td className="p-2 border-r border-slate-300">{edu.institution}</td>
                  <td className="p-2 border-r border-slate-300">{edu.endDate}</td>
                  <td className="p-2 font-medium">{edu.gpa || 'First Class'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Employment Record */}
      {resume.experience && resume.experience.length > 0 && (
        <section className="mb-5 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-wider bg-slate-100 border border-slate-300 px-3 py-1 text-slate-900 mb-2 font-serif">3. Employment & Professional Experience</h2>
          <div className="space-y-3">
            {resume.experience.map((exp, idx) => (
              <div key={idx} className="border border-slate-200 p-3 rounded">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xs font-bold text-slate-900 uppercase">{exp.role}</h3>
                  <span className="text-[11px] font-mono text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
                </div>
                <p className="text-xs text-slate-700 font-medium">{exp.company}, {exp.location}</p>
                <ul className="mt-1.5 space-y-1">
                  {(exp.achievements || []).map((ach, aIdx) => (
                    <li key={aIdx} className="text-xs text-slate-700 list-disc ml-4">{ach}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Competencies */}
      {resume.skills && (
        <section className="mb-5 font-sans">
          <h2 className="text-xs font-bold uppercase tracking-wider bg-slate-100 border border-slate-300 px-3 py-1 text-slate-900 mb-2 font-serif">4. Technical Subject Competencies</h2>
          <p className="text-xs text-slate-800 leading-relaxed">
            <strong className="text-slate-950">Technical Skills: </strong>
            {(resume.skills.technical || []).join(', ')}
          </p>
        </section>
      )}

      {/* Statutory Declaration */}
      <section className="border-t border-slate-300 pt-3 text-[11px] font-sans text-slate-600">
        <p className="italic">
          <strong>Declaration:</strong> I hereby declare that all statements made in this bio-data are authentic, complete, and verified to the best of my knowledge and official records.
        </p>
      </section>
    </div>
  );
}
