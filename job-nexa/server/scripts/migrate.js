/**
 * Non-destructive database migration & integrity verification script.
 * Ensures all required collections exist and removes any disallowed non-IT/government
 * entries without deleting user profiles, resumes, or application history.
 */
import { db } from '../src/db/database.js';
import { VerificationService } from '../src/services/verificationService.js';

const REQUIRED_COLLECTIONS = [
  'users', 'companies', 'jobs', 'quarantinedJobs', 'resumes',
  'applications', 'notifications', 'mockInterviews', 'atsAnalyses', 'savedJobs'
];

// Step 1: Create backup before migrating
const backup = db.createBackup();
console.log('[Migrate] Pre-migration backup:', backup);

// Step 2: Ensure collections exist without erasing existing data
for (const col of REQUIRED_COLLECTIONS) {
  db.ensureCollectionIndex(col);
}

// Step 3: Filter out any disallowed non-IT / government vacancies if present
const existingJobs = db.find('jobs');
let quarantinedCount = 0;
for (const job of existingJobs) {
  if (!VerificationService.isAllowedITJob(job)) {
    db.delete('jobs', job.id);
    quarantinedCount++;
  }
}

// Step 4: Clean orphaned savedJobs pointing to deleted/non-IT jobs
let removedOrphanSaved = 0;
for (const s of [...db.find('savedJobs')]) {
  if (!db.findById('jobs', s.jobId)) {
    db.delete('savedJobs', s.id);
    removedOrphanSaved++;
  }
}
if (db.findByIndex('savedJobs', 'userId', 'user_cand_1').length === 0) {
  if (db.findById('jobs', 'job_it_fresher_02')) {
    db.insert('savedJobs', { id: 'saved_1', userId: 'user_cand_1', jobId: 'job_it_fresher_02', savedAt: '2026-11-02T10:00:00Z' });
  }
  if (db.findById('jobs', 'job_it_fresher_03')) {
    db.insert('savedJobs', { id: 'saved_2', userId: 'user_cand_1', jobId: 'job_it_fresher_03', savedAt: '2026-11-03T14:30:00Z' });
  }
}

db.saveSync();
const integrity = db.verifyIntegrity();
console.log('[Migrate] Complete:', {
  removedNonItJobs: quarantinedCount,
  removedOrphanSaved,
  collections: db.getStats().collections,
  integrity
});
