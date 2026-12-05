# NexCareer AI — Next-Generation AI Job & Resume Intelligence Platform

> **An Autonomous Full-Stack AI Platform combining the capabilities of LinkedIn Jobs, Indeed, Naukri, ZipRecruiter, Professional AI Resume Builders, ATS Resume Checkers, and AI Career Guidance Systems.**

---

## 🌟 Executive Overview

NexCareer AI is a production-oriented, full-stack career acceleration and talent verification platform. It solves the critical breakdowns of modern job hunting—fictional vacancies, recruiter fee scams, unparseable resumes, opaque ATS screening gates, and generic chatbots—by delivering an authenticated, intelligent ecosystem.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology | Key Capabilities |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS 4, Lucide Icons | Responsive modern dashboards, live printable canvas, PDF export, zero layout shift |
| **Backend** | Node.js (v20), Express (v4), Modular Service Architecture | RESTful microservice controllers, anti-scam regex analyzers, ATS scoring engine |
| **Database** | Persistent Relational File-Backed JSON DB (`data.json`) | Atomic transaction logs, schema validation, pre-seeded with authentic vacancies |
| **AI Integration** | Google Gemini 1.5 Flash API + Expert Knowledge Fallback Engine | Multi-turn contextual advisory, STAR method bullet enhancer, model answers |
| **Verification Engine** | Autonomous Gazette & Domain Auditor | TLD risk analysis, duplicate vacancy detector, expiration monitor, official portal verification |

---

## 🚀 Core Platform Modules

### 1. Job Seeker Dashboard (`/seeker`)
- **Metrics Summary**: Active applications, interviews scheduled, saved vacancies, and estimated ATS readiness score.
- **AI Compatibility Match**: Dynamic percentage match with natural language explanation ("Why you match").
- **Live Application Tracker**: Real-time progress pills (`Under Review`, `Shortlisted`, `Interview Scheduled`, `Offered`, `Rejected`).
- **Profile Preferences**: Target salary, experience years, location, and preferred sectors.

### 2. AI Resume Studio (`/resume`)
- **15 Meticulously Styled Professional Templates**:
  1. **Modern Professional**: Clean corporate header, two-column layout, sleek badges.
  2. **Minimalist**: Typography-focused, stark monochrome lines, high readability.
  3. **Corporate**: Classic formal layout, dark navy header bar, traditional bullet hierarchy.
  4. **Software Developer**: Tech-stack matrix, GitHub/commit metrics, system architecture callouts.
  5. **AI Engineer**: Model/MLOps highlight, research papers, framework badges, project architectures.
  6. **Data Scientist**: Quantitative impacts, metrics highlights, Python/SQL/R toolkits, data pipelines.
  7. **Fresher Resume**: Education-first, coursework, academic projects, extracurriculars, internships.
  8. **Internship Resume**: Target role focus, skills, academic projects, leadership, quick learner proof.
  9. **Government Job Resume**: Strict standardized format, exam rankings, eligibility criteria, clearance/reservations, verified creds.
  10. **Business Management**: Executive summary, KPI metrics, P&L management, team leadership, strategic initiatives.
  11. **Academic Resume**: Research publications, teaching experience, citations, conferences, grant history.
  12. **International Resume**: EU/US/Global compliant formatting, visa status, multilingual fluency, cross-border projects.
  13. **Creative Resume**: Visual design flair, portfolio highlights, typography balance, design toolkit.
  14. **Executive Resume**: C-suite summary, board experience, high-impact revenue/turnaround accomplishments.
  15. **ATS-Friendly Resume**: Standard single-column, parse-optimized headings, standard system fonts, zero unparseable graphics.
- **AI Bullet Enhancer**: Converts raw bullet descriptions into high-impact STAR statements with quantified metrics.
- **AI Executive Summary Generator**: Creates targeted career summaries tailored to experience level and target role.
- **AI Job Tailoring**: Aligns headline, summary, and skills to any specific job description.
- **Styling Customizer**: Dynamic color themes (8 palettes) and typography choices (Serif, Sans, Monospace).
- **Export & Versioning**: High-resolution print/PDF export, resume duplication, version history snapshots, and raw text importer.

### 3. Real Job Verification System & Anti-Scam Engine (`/jobs`)
- **Traceable Authentic Sources Only**: Preloaded with authentic openings from Google, Microsoft, Apex Cloud, ISRO, and State Bank of India.
- **Strict Verification Badges**:
  - `Verified Source` (Verified official employer portal or gazette notification)
  - `Pending Verification`
  - `Expired / Application Closed`
  - `High Scam Risk Flagged` (Alerts candidate with detailed explanation of red flags)
- **Scam Detection Heuristics**:
  - Flags upfront registration or security deposit fees.
  - Flags suspicious TLDs (`.xyz`, `.top`, `.click`, `.buzz`).
  - Detects salary inflation anomalies (e.g. $250k for basic data entry).
  - Flags unverified disposable email domains.
- **Live URL Verification Audit**: Pings official career URL and validates SSL security, domain legitimacy, and enterprise trust score.
- **Duplicate Vacancy Detection**: Hashes title, employer, and location to prevent spam reposts.

### 4. AI ATS Resume Analyzer (`/ats`)
- **Radial Score Gauge (0-100)**: Estimates screening pass probability across Workday, Taleo, Greenhouse, and Lever.
- **Keyword & Skills Gap Analysis**:
  - Displays detected keywords with green badges.
  - Highlights critical missing keywords with 1-click addition recommendations.
- **Structural Audit**:
  - Contact information completeness check.
  - Action verb frequency analyzer.
  - Quantified metric detection (% / $ / user numbers).
  - Section header conformity.
- **Prioritized Optimization Plan**: Concrete recommendations with impact point estimates.
- **Clear Ethical Disclaimer**: Discloses ATS score heuristics vs employer human evaluation.

### 5. AI Career Intelligence Advisor (`/career`)
- **Conversational AI System**: Context-aware career mentor powered by Google Gemini API with robust intelligent fallback knowledge engine.
- **Verified Salary Benchmarks**: Realistic compensation ranges across US ($85k-$245k), India (₹7.5-₹55 LPA), and Europe (€48k-€140k).
- **Government Exam Roadmaps**: Eligibility and selection criteria for ISRO Scientist 'SC', UPSC Engineering Services, and Public Sector Banks.
- **Career Transition Pathways**: Step-by-step technical roadmaps (e.g., Full-Stack to AI/MLOps Engineer).

### 6. AI Interview Preparation Simulator (`/interview`)
- **Multiple Preparation Tracks**: Full-Stack & System Design, AI & Machine Learning, Behavioral & Leadership (STAR).
- **Interactive Simulator**: Candidate submits answers via text or simulated voice speech.
- **Real-Time 4-Dimensional Scoring**:
  - Technical Depth (0-100)
  - STAR Methodology & Structure (0-100)
  - Communication Clarity (0-100)
  - Confidence & Measurable Metrics (0-100)
- **Constructive Feedback**: Pinpoints exact strengths and concrete areas for improvement.
- **Gold-Standard Model Answers**: Study top 1% candidate answers for every question.

### 7. Recruiter Dashboard & Verification Hub (`/recruiter`)
- **Employer Verification System**: Mandatory submission of Corporate Website, Tax ID (EIN / CIN), and registration documents before job publishing.
- **Verified Vacancy Publisher**: Automatically scans new job postings with anti-scam and duplicate vacancy detectors.
- **Applicant Management Pipeline**:
  - Status management: `New Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Offered`, `Rejected`.
  - View applicant AI match percentage and candidate resume modal.
  - Schedule interviews with integrated calendar date picker.

---

## 🏃 Running the Application

### 1. Unified Production Server (Single Port)
The Express backend automatically serves both REST APIs and the pre-built React frontend:

```powershell
cd C:\Users\lenovo\.gemini\antigravity\scratch\ai-job-resume-platform
node server/src/server.js
```
Open **`http://localhost:5000`** in any web browser.

### 2. Live Development Mode (Vite + Express API Proxy)
To run frontend hot-reloading alongside the backend:

**Terminal 1 (Backend API):**
```powershell
cd C:\Users\lenovo\.gemini\antigravity\scratch\ai-job-resume-platform\server
node src/server.js
```

**Terminal 2 (Frontend Vite Dev Server):**
```powershell
cd C:\Users\lenovo\.gemini\antigravity\scratch\ai-job-resume-platform\client
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## 👤 Pre-Seeded Demo Personas

Use the **Demo Switcher** in the top navigation bar to test the platform as different personas with a single click:

| Persona | Role | Features to Explore |
| :--- | :--- | :--- |
| **Alex Morgan** | Job Seeker (Senior Full-Stack & AI) | Explore Job Engine, AI Resume Studio with 15 templates, ATS Analyzer, Mock Interview, and Seeker Dashboard |
| **Sarah Jenkins** | Enterprise Recruiter (@ Apex Cloud Solutions) | Manage Applicant Pipeline, review candidates, update interview dates, post new verified vacancies |
| **Dr. Vikram Sethi** | Government Recruiter (@ Public Service Commission) | View public sector applications, manage government apprenticeships and examination listings |
