-- Production PostgreSQL Schema for Scaling to 1,000,000+ Registered Users
-- Supports Private-Sector IT Jobs Only, Foreign-Key Integrity, JSONB Skill Indexing, and Pagination

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS users (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  role              TEXT NOT NULL CHECK (role IN ('jobseeker', 'recruiter', 'admin')),
  password_salt     TEXT,
  password_hash     TEXT,
  headline          TEXT,
  location          TEXT,
  target_salary     TEXT,
  experience_years  NUMERIC(4,1) NOT NULL DEFAULT 0,
  academic          JSONB NOT NULL DEFAULT '{}'::jsonb,
  education_level   TEXT,
  skills            JSONB NOT NULL DEFAULT '{"technical":[],"soft":[]}'::jsonb,
  primary_resume_id TEXT,
  resume_upload_status   TEXT NOT NULL DEFAULT 'not_uploaded',
  resume_analysis_status TEXT NOT NULL DEFAULT 'pending',
  company_id        TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_skills_gin ON users USING GIN (skills);

CREATE TABLE IF NOT EXISTS companies (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  website             TEXT NOT NULL,
  official_domain     TEXT NOT NULL,
  industry            TEXT NOT NULL,
  headquarters        TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  tax_or_reg_number   TEXT,
  recruiter_id        TEXT REFERENCES users(id) ON DELETE SET NULL,
  trust_score         INTEGER NOT NULL DEFAULT 80,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS jobs (
  id                       TEXT PRIMARY KEY,
  title                    TEXT NOT NULL,
  company                  TEXT NOT NULL,
  company_id               TEXT REFERENCES companies(id) ON DELETE CASCADE,
  recruiter_id             TEXT REFERENCES users(id) ON DELETE SET NULL,
  department               TEXT,
  sector                   TEXT NOT NULL CHECK (sector IN ('Private IT','IT Consulting','Cloud & SaaS','AI & Data','Cybersecurity')),
  industry                 TEXT NOT NULL,
  job_type                 TEXT NOT NULL,
  experience_level         TEXT NOT NULL,
  required_skills          TEXT[] NOT NULL DEFAULT '{}',
  required_qualifications  TEXT[] NOT NULL DEFAULT '{}',
  salary_min               INTEGER,
  salary_max               INTEGER,
  salary_currency          TEXT DEFAULT 'USD',
  location                 TEXT NOT NULL,
  is_remote                BOOLEAN NOT NULL DEFAULT FALSE,
  application_deadline     DATE,
  publication_date         DATE NOT NULL DEFAULT CURRENT_DATE,
  official_application_url TEXT NOT NULL,
  source_verification_status TEXT NOT NULL DEFAULT 'verified',
  source_name              TEXT NOT NULL,
  scam_risk_score          INTEGER NOT NULL DEFAULT 0,
  description              TEXT NOT NULL,
  applicant_count          INTEGER NOT NULL DEFAULT 0,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jobs_active_feed ON jobs (source_verification_status, sector, publication_date DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs (company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_skills_gin ON jobs USING GIN (required_skills);
CREATE INDEX IF NOT EXISTS idx_jobs_title_trgm ON jobs USING GIN (title gin_trgm_ops);

CREATE TABLE IF NOT EXISTS resumes (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  target_role     TEXT,
  template_id     TEXT NOT NULL DEFAULT 'template_fresher',
  is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
  personal_info   JSONB NOT NULL DEFAULT '{}'::jsonb,
  academic        JSONB NOT NULL DEFAULT '{}'::jsonb,
  education       JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience      JSONB NOT NULL DEFAULT '[]'::jsonb,
  internships     JSONB NOT NULL DEFAULT '[]'::jsonb,
  projects        JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills          JSONB NOT NULL DEFAULT '{}'::jsonb,
  certifications  JSONB NOT NULL DEFAULT '[]'::jsonb,
  object_storage_key TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resumes_user ON resumes (user_id, is_primary DESC);

CREATE TABLE IF NOT EXISTS saved_jobs (
  id        TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id    TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  saved_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_jobs_user ON saved_jobs (user_id, saved_at DESC);

CREATE TABLE IF NOT EXISTS applications (
  id                         TEXT PRIMARY KEY,
  job_id                     TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  candidate_id               TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id                  TEXT REFERENCES resumes(id) ON DELETE SET NULL,
  status                     TEXT NOT NULL DEFAULT 'portal_opened',
  confirmed_on_official_site BOOLEAN NOT NULL DEFAULT FALSE,
  match_score                INTEGER,
  notes                      TEXT,
  applied_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at               TIMESTAMPTZ,
  UNIQUE (candidate_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_apps_candidate ON applications (candidate_id, applied_at DESC);
CREATE INDEX IF NOT EXISTS idx_apps_job_status ON applications (job_id, status);

CREATE TABLE IF NOT EXISTS notifications (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  link       TEXT,
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications (user_id, read, created_at DESC);

CREATE TABLE IF NOT EXISTS ats_analyses (
  id               TEXT PRIMARY KEY,
  user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id        TEXT REFERENCES resumes(id) ON DELETE SET NULL,
  job_id           TEXT REFERENCES jobs(id) ON DELETE SET NULL,
  overall_score    INTEGER NOT NULL,
  keyword_score    INTEGER NOT NULL,
  format_score     INTEGER NOT NULL,
  readability_score INTEGER NOT NULL,
  payload          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ats_user ON ats_analyses (user_id, created_at DESC);
