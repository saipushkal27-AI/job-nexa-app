import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  seedUsers,
  seedCompanies,
  seedJobs,
  quarantinedScamJobs,
  seedResumes,
  seedApplications,
  seedNotifications,
  seedMockInterviews
} from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = process.env.DB_DATA_FILE || path.join(__dirname, 'data.json');
const BACKUP_DIR = process.env.DB_BACKUP_DIR || path.join(__dirname, 'backups');

const SECONDARY_INDEX_SCHEMA = {
  users: ['email'],
  jobs: ['companyId', 'recruiterId', 'sector'],
  resumes: ['userId'],
  applications: ['candidateId', 'jobId'],
  savedJobs: ['userId', 'jobId'],
  notifications: ['userId'],
  atsAnalyses: ['userId'],
  mockInterviews: ['userId']
};

class Database {
  constructor() {
    this.data = {
      users: [],
      companies: [],
      jobs: [],
      quarantinedJobs: [],
      resumes: [],
      applications: [],
      notifications: [],
      mockInterviews: [],
      atsAnalyses: [],
      savedJobs: []
    };
    this.indexes = new Map(); // collectionName -> Map<id, record>
    this.secondaryIndexes = new Map(); // collectionName -> Map<field, Map<value, record[]>>
    this.saveTimer = null;
    this.isSaving = false;
    this.pendingSave = false;
    this.lastBackupAt = null;
    this.queryCount = 0;

    this.load();
    this.rebuildAllIndexes();
  }

  load() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        console.log('✅ [Database] Loaded existing database from data.json');
      } else {
        this.resetToSeed();
      }
    } catch (err) {
      console.error('⚠️ [Database] Error reading data.json, attempting backup recovery:', err.message);
      if (!this.restoreLatestBackup()) {
        this.resetToSeed();
      }
    }
  }

  rebuildAllIndexes() {
    this.indexes.clear();
    this.secondaryIndexes.clear();
    for (const [name, items] of Object.entries(this.data)) {
      if (Array.isArray(items)) {
        const map = new Map();
        const secMap = new Map();
        const secFields = SECONDARY_INDEX_SCHEMA[name] || [];
        for (const field of secFields) {
          secMap.set(field, new Map());
        }
        for (const item of items) {
          if (item && item.id) {
            map.set(item.id, item);
            for (const field of secFields) {
              const rawVal = item[field];
              if (rawVal !== undefined && rawVal !== null) {
                const key = field === 'email' ? String(rawVal).toLowerCase() : String(rawVal);
                const bucket = secMap.get(field);
                if (!bucket.has(key)) bucket.set(key, []);
                bucket.get(key).push(item);
              }
            }
          }
        }
        this.indexes.set(name, map);
        this.secondaryIndexes.set(name, secMap);
      }
    }
  }

  addToSecondaryIndexes(collectionName, item) {
    const secFields = SECONDARY_INDEX_SCHEMA[collectionName];
    if (!secFields || !item) return;
    if (!this.secondaryIndexes.has(collectionName)) {
      const m = new Map();
      for (const f of secFields) m.set(f, new Map());
      this.secondaryIndexes.set(collectionName, m);
    }
    const secMap = this.secondaryIndexes.get(collectionName);
    for (const field of secFields) {
      const rawVal = item[field];
      if (rawVal !== undefined && rawVal !== null) {
        const key = field === 'email' ? String(rawVal).toLowerCase() : String(rawVal);
        const bucket = secMap.get(field);
        if (!bucket.has(key)) bucket.set(key, []);
        bucket.get(key).push(item);
      }
    }
  }

  removeFromSecondaryIndexes(collectionName, item) {
    const secFields = SECONDARY_INDEX_SCHEMA[collectionName];
    const secMap = this.secondaryIndexes.get(collectionName);
    if (!secFields || !secMap || !item) return;
    for (const field of secFields) {
      const rawVal = item[field];
      if (rawVal !== undefined && rawVal !== null) {
        const key = field === 'email' ? String(rawVal).toLowerCase() : String(rawVal);
        const bucket = secMap.get(field);
        const arr = bucket?.get(key);
        if (arr) {
          const filtered = arr.filter(x => x.id !== item.id);
          if (filtered.length > 0) bucket.set(key, filtered);
          else bucket.delete(key);
        }
      }
    }
  }

  ensureCollectionIndex(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    if (!this.indexes.has(name)) {
      const map = new Map();
      for (const item of this.data[name]) {
        if (item && item.id) map.set(item.id, item);
      }
      this.indexes.set(name, map);
    }
    return this.indexes.get(name);
  }

  resetToSeed() {
    this.data = {
      users: [...seedUsers],
      companies: [...seedCompanies],
      jobs: [...seedJobs],
      quarantinedJobs: [...quarantinedScamJobs],
      resumes: [...seedResumes],
      applications: [...seedApplications],
      notifications: [...seedNotifications],
      mockInterviews: [...seedMockInterviews],
      atsAnalyses: [],
      savedJobs: [
        { id: "saved_1", userId: "user_cand_1", jobId: "job_it_fresher_02", savedAt: "2026-11-02T10:00:00Z" },
        { id: "saved_2", userId: "user_cand_1", jobId: "job_it_fresher_03", savedAt: "2026-11-03T14:30:00Z" }
      ]
    };
    this.rebuildAllIndexes();
    this.saveSync();
    console.log('✨ [Database] Initialized new database with authentic seed records');
  }

  ensureDataDir() {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Non-blocking debounced atomic write to disk so concurrent writes do not block the event loop
   */
  save() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flushAsync();
    }, 50);
  }

  saveSync() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
    try {
      this.ensureDataDir();
      const payload = JSON.stringify(this.data, null, 2);
      fs.writeFileSync(tmpFile, payload, 'utf-8');
      try {
        fs.renameSync(tmpFile, DATA_FILE);
      } catch (renameErr) {
        // Windows EPERM/EBUSY fallback when target file is momentarily locked
        if (renameErr.code === 'EPERM' || renameErr.code === 'EBUSY' || renameErr.code === 'EACCES') {
          fs.writeFileSync(DATA_FILE, payload, 'utf-8');
        } else {
          throw renameErr;
        }
      }
    } catch (err) {
      console.error('❌ [Database] Failed to write data.json:', err.message);
    } finally {
      try {
        if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
      } catch {}
    }
  }

  async flushAsync() {
    if (this.isSaving) {
      this.pendingSave = true;
      return;
    }
    this.isSaving = true;
    const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
    try {
      this.ensureDataDir();
      const payload = JSON.stringify(this.data, null, 2);
      await fs.promises.writeFile(tmpFile, payload, 'utf-8');
      try {
        await fs.promises.rename(tmpFile, DATA_FILE);
      } catch (renameErr) {
        if (renameErr.code === 'EPERM' || renameErr.code === 'EBUSY' || renameErr.code === 'EACCES') {
          await fs.promises.writeFile(DATA_FILE, payload, 'utf-8');
        } else {
          throw renameErr;
        }
      }
    } catch (err) {
      console.error('❌ [Database] Async flush failed:', err.message);
    } finally {
      try {
        if (fs.existsSync(tmpFile)) await fs.promises.unlink(tmpFile);
      } catch {}
      this.isSaving = false;
      if (this.pendingSave) {
        this.pendingSave = false;
        this.flushAsync();
      }
    }
  }

  /**
   * Creates an automated atomic backup snapshot and trims older backups (keeps latest 5)
   */
  createBackup() {
    try {
      if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
      }
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(BACKUP_DIR, `backup-${stamp}.json`);
      fs.writeFileSync(backupFile, JSON.stringify(this.data), 'utf-8');
      this.lastBackupAt = new Date().toISOString();

      // Rotate backups: keep newest 5
      const files = fs.readdirSync(BACKUP_DIR)
        .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
        .sort()
        .reverse();
      for (const oldFile of files.slice(5)) {
        fs.unlinkSync(path.join(BACKUP_DIR, oldFile));
      }
      return { success: true, backupFile: path.basename(backupFile), createdAt: this.lastBackupAt };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  restoreLatestBackup() {
    try {
      if (!fs.existsSync(BACKUP_DIR)) return false;
      const files = fs.readdirSync(BACKUP_DIR)
        .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
        .sort()
        .reverse();
      if (files.length === 0) return false;
      const latest = path.join(BACKUP_DIR, files[0]);
      this.data = JSON.parse(fs.readFileSync(latest, 'utf-8'));
      this.rebuildAllIndexes();
      console.log(`🔄 [Database] Restored from backup ${files[0]}`);
      return true;
    } catch {
      return false;
    }
  }

  listBackups() {
    if (!fs.existsSync(BACKUP_DIR)) return [];
    return fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
      .sort()
      .reverse()
      .map(name => {
        const stat = fs.statSync(path.join(BACKUP_DIR, name));
        return {
          fileName: name,
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString()
        };
      });
  }

  restoreBackup(backupFileName = null) {
    try {
      if (!fs.existsSync(BACKUP_DIR)) {
        return { success: false, error: 'Backup directory does not exist' };
      }
      const files = fs.readdirSync(BACKUP_DIR)
        .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
        .sort()
        .reverse();
      const targetName = backupFileName ? path.basename(backupFileName) : files[0];
      if (!targetName || !files.includes(targetName)) {
        return { success: false, error: 'Requested backup snapshot not found' };
      }
      const raw = fs.readFileSync(path.join(BACKUP_DIR, targetName), 'utf-8');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.jobs) || !Array.isArray(parsed.users)) {
        return { success: false, error: 'Backup file failed integrity validation' };
      }
      this.data = parsed;
      this.rebuildAllIndexes();
      this.saveSync();
      return { success: true, restoredFile: targetName, restoredAt: new Date().toISOString() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  verifyIntegrity() {
    const userIds = new Set(this.getCollection('users').map(u => u.id));
    const jobIds = new Set(this.getCollection('jobs').map(j => j.id));
    const resumeIds = new Set(this.getCollection('resumes').map(r => r.id));

    const brokenPrimaryResumes = this.getCollection('users').filter(
      u => u.primaryResumeId && !resumeIds.has(u.primaryResumeId)
    ).length;
    const orphanResumes = this.getCollection('resumes').filter(
      r => r.userId && !userIds.has(r.userId)
    ).length;
    const orphanApplications = this.getCollection('applications').filter(
      a => (a.candidateId && !userIds.has(a.candidateId)) || (a.jobId && !jobIds.has(a.jobId))
    ).length;

    return {
      healthy: brokenPrimaryResumes === 0 && orphanResumes === 0 && orphanApplications === 0,
      checks: {
        brokenPrimaryResumes,
        orphanResumes,
        orphanApplications
      }
    };
  }

  getStats() {
    const collections = {};
    for (const [k, v] of Object.entries(this.data)) {
      collections[k] = Array.isArray(v) ? v.length : 0;
    }
    return {
      collections,
      indexedCollections: this.indexes.size,
      totalQueriesServed: this.queryCount,
      lastBackupAt: this.lastBackupAt
    };
  }

  // --- Collection Accessors ---

  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  find(collectionName, predicate = null) {
    this.queryCount++;
    const col = this.getCollection(collectionName);
    return predicate ? col.filter(predicate) : col;
  }

  findPaginated(collectionName, { predicate = null, sortFn = null, page = 1, limit = 20 } = {}) {
    this.queryCount++;
    let items = this.getCollection(collectionName);
    if (predicate) items = items.filter(predicate);
    else items = [...items];

    if (sortFn) items.sort(sortFn);

    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 20));
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.max(1, Math.min(totalPages, Number(page) || 1));
    const start = (safePage - 1) * safeLimit;

    return {
      items: items.slice(start, start + safeLimit),
      total,
      page: safePage,
      limit: safeLimit,
      totalPages
    };
  }

  findOne(collectionName, predicate) {
    this.queryCount++;
    return this.getCollection(collectionName).find(predicate);
  }

  findById(collectionName, id) {
    this.queryCount++;
    if (!id) return undefined;
    const idx = this.ensureCollectionIndex(collectionName);
    return idx.get(id);
  }

  findByIndex(collectionName, field, value) {
    this.queryCount++;
    if (value === undefined || value === null) return [];
    this.ensureCollectionIndex(collectionName);
    const secMap = this.secondaryIndexes.get(collectionName);
    const key = field === 'email' ? String(value).toLowerCase() : String(value);
    if (secMap?.has(field)) {
      return secMap.get(field).get(key) || [];
    }
    return this.getCollection(collectionName).filter(item => {
      const v = item?.[field];
      return v !== undefined && v !== null && (field === 'email' ? String(v).toLowerCase() === key : String(v) === key);
    });
  }

  insert(collectionName, item) {
    const collection = this.getCollection(collectionName);
    const idx = this.ensureCollectionIndex(collectionName);
    if (!item.id) {
      item.id = `${collectionName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }
    if (!item.createdAt) {
      item.createdAt = new Date().toISOString();
    }
    collection.unshift(item);
    idx.set(item.id, item);
    this.addToSecondaryIndexes(collectionName, item);
    this.save();
    return item;
  }

  update(collectionName, id, updates) {
    const collection = this.getCollection(collectionName);
    const idx = this.ensureCollectionIndex(collectionName);
    const index = collection.findIndex(item => item.id === id);
    if (index === -1) return null;

    const prev = collection[index];
    this.removeFromSecondaryIndexes(collectionName, prev);
    const updated = {
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    collection[index] = updated;
    idx.set(id, updated);
    this.addToSecondaryIndexes(collectionName, updated);
    this.save();
    return updated;
  }

  delete(collectionName, id) {
    const collection = this.getCollection(collectionName);
    const idx = this.ensureCollectionIndex(collectionName);
    const index = collection.findIndex(item => item.id === id);
    if (index === -1) return false;

    const prev = collection[index];
    collection.splice(index, 1);
    idx.delete(id);
    this.removeFromSecondaryIndexes(collectionName, prev);
    this.save();
    return true;
  }
}

export const db = new Database();
