import React from 'react';
import ModernProTemplate from './templates/ModernProTemplate.jsx';
import MinimalistTemplate from './templates/MinimalistTemplate.jsx';
import CorporateTemplate from './templates/CorporateTemplate.jsx';
import SoftwareDevTemplate from './templates/SoftwareDevTemplate.jsx';
import AiEngineerTemplate from './templates/AiEngineerTemplate.jsx';
import DataScientistTemplate from './templates/DataScientistTemplate.jsx';
import FresherTemplate from './templates/FresherTemplate.jsx';
import InternshipTemplate from './templates/InternshipTemplate.jsx';
import BusinessManagementTemplate from './templates/BusinessManagementTemplate.jsx';
import AcademicTemplate from './templates/AcademicTemplate.jsx';
import InternationalTemplate from './templates/InternationalTemplate.jsx';
import CreativeTemplate from './templates/CreativeTemplate.jsx';
import ExecutiveTemplate from './templates/ExecutiveTemplate.jsx';
import AtsFriendlyTemplate from './templates/AtsFriendlyTemplate.jsx';

export const TEMPLATES_CATALOG = [
  { id: 'template_modern_pro', name: '1. Modern Professional', category: 'General & Tech', desc: 'Two-column layout with clean accent sidebar and structured experience flow.' },
  { id: 'template_minimalist', name: '2. Minimalist', category: 'Creative & Editorial', desc: 'Stark monochrome typography with exquisite whitespace balance.' },
  { id: 'template_corporate', name: '3. Corporate', category: 'Corporate & Finance', desc: 'Authoritative top navy banner with classic formal hierarchy.' },
  { id: 'template_software_dev', name: '4. Software Developer', category: 'Engineering & Code', desc: 'Terminal aesthetic, tech-stack chip matrix, and GitHub metrics.' },
  { id: 'template_ai_engineer', name: '5. AI Engineer', category: 'AI & Research', desc: 'Indigo gradient header, MLOps architecture focus, and neural model callouts.' },
  { id: 'template_data_scientist', name: '6. Data Scientist', category: 'Analytics & Data', desc: 'Quantitative metrics highlight, SQL/Python toolkit, and data pipeline impact.' },
  { id: 'template_fresher', name: '7. Fresher Resume', category: 'Freshers & Entry', desc: 'Education-first prominence, capstone showcase, and coursework.' },
  { id: 'template_internship', name: '8. Internship Resume', category: 'Internships', desc: 'Target objective, foundational skills, and student leadership.' },
  { id: 'template_cloud_devops', name: '9. Cloud & DevOps Engineer', category: 'Cloud & Infrastructure', desc: 'CI/CD pipelines, Kubernetes, Terraform, and production reliability metrics.' },
  { id: 'template_business_mgmt', name: '10. IT Project & Product Lead', category: 'Leadership & Agile', desc: 'Delivery metrics, sprint velocity, and cross-functional engineering leadership.' },
  { id: 'template_academic', name: '11. Academic Resume', category: 'Academia & Higher Ed', desc: 'Research publications, citations, teaching appointments, and grants.' },
  { id: 'template_international', name: '12. International Resume', category: 'Global & Remote', desc: 'Global mobility compliance, visa status, and multilingual proficiency.' },
  { id: 'template_creative', name: '13. Creative Resume', category: 'Design & UX', desc: 'Visual flair, portfolio banner link, and artistic typographic balance.' },
  { id: 'template_executive', name: '14. Executive Resume', category: 'C-Suite & Board', desc: 'C-level governance, strategic turnaround case points, and revenue scaling.' },
  { id: 'template_ats_friendly', name: '15. ATS-Friendly Resume', category: 'ATS Optimized', desc: 'Single-column universal standard, zero parsing traps, maximum parser score.' }
];

export default function ResumeRenderer({ resume, templateId, styling = {} }) {
  if (!resume) return <div className="p-8 text-center text-slate-500">No resume data loaded.</div>;

  const currentTemplate = templateId || resume.templateId || 'template_modern_pro';

  switch (currentTemplate) {
    case 'template_minimalist':
      return <MinimalistTemplate resume={resume} styling={styling} />;
    case 'template_corporate':
      return <CorporateTemplate resume={resume} styling={styling} />;
    case 'template_software_dev':
      return <SoftwareDevTemplate resume={resume} styling={styling} />;
    case 'template_ai_engineer':
      return <AiEngineerTemplate resume={resume} styling={styling} />;
    case 'template_data_scientist':
      return <DataScientistTemplate resume={resume} styling={styling} />;
    case 'template_fresher':
      return <FresherTemplate resume={resume} styling={styling} />;
    case 'template_internship':
      return <InternshipTemplate resume={resume} styling={styling} />;
    case 'template_cloud_devops':
      return <SoftwareDevTemplate resume={resume} styling={styling} />;
    case 'template_business_mgmt':
      return <BusinessManagementTemplate resume={resume} styling={styling} />;
    case 'template_academic':
      return <AcademicTemplate resume={resume} styling={styling} />;
    case 'template_international':
      return <InternationalTemplate resume={resume} styling={styling} />;
    case 'template_creative':
      return <CreativeTemplate resume={resume} styling={styling} />;
    case 'template_executive':
      return <ExecutiveTemplate resume={resume} styling={styling} />;
    case 'template_ats_friendly':
      return <AtsFriendlyTemplate resume={resume} styling={styling} />;
    case 'template_modern_pro':
    default:
      return <ModernProTemplate resume={resume} styling={styling} />;
  }
}
