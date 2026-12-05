import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateSeedData } from './makeSeed.js';
import { realJobs, quarantinedScamJobs } from './realJobsData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { seedUsers, seedCompanies } = generateSeedData();

// Read existing resumes, applications, notifications, mock interviews from current seedData.js
import { seedResumes, seedApplications, seedNotifications, seedMockInterviews } from './seedData.js';

const targetFile = path.join(__dirname, 'seedData.js');

const fileContent = `/**
 * Comprehensive Authentic Seed Data for NexCareer AI Platform
 * 100% Real, Traceable Official Career Portal & Government Gazette Vacancies
 * Zero Fake Jobs — Quarantined Scam Quarantine Sandbox Included
 */

export const seedUsers = ${JSON.stringify(seedUsers, null, 2)};

export const seedCompanies = ${JSON.stringify(seedCompanies, null, 2)};

export const seedJobs = ${JSON.stringify(realJobs, null, 2)};

export const quarantinedScamJobs = ${JSON.stringify(quarantinedScamJobs, null, 2)};

export const seedResumes = ${JSON.stringify(seedResumes, null, 2)};

export const seedApplications = ${JSON.stringify(seedApplications, null, 2)};

export const seedNotifications = ${JSON.stringify(seedNotifications, null, 2)};

export const seedMockInterviews = ${JSON.stringify(seedMockInterviews, null, 2)};
`;

fs.writeFileSync(targetFile, fileContent, 'utf-8');
console.log("Successfully compiled updated seedData.js with", realJobs.length, "real authentic jobs!");

// Also reset data.json so it immediately takes effect!
const dataFile = path.join(__dirname, 'data.json');
const newDbData = {
  users: seedUsers,
  companies: seedCompanies,
  jobs: realJobs,
  quarantinedJobs: quarantinedScamJobs,
  resumes: seedResumes,
  applications: seedApplications,
  notifications: seedNotifications,
  mockInterviews: seedMockInterviews,
  atsAnalyses: [],
  savedJobs: [
    { id: "saved_1", userId: "user_cand_1", jobId: "job_it_01", savedAt: "2026-11-02T10:00:00Z" },
    { id: "saved_2", userId: "user_cand_1", jobId: "job_gov_01", savedAt: "2026-11-03T14:30:00Z" }
  ]
};

fs.writeFileSync(dataFile, JSON.stringify(newDbData, null, 2), 'utf-8');
console.log("Successfully updated and reset data.json!");
