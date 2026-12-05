/**
 * Database Backup & Recovery CLI Utility
 * Usage:
 *   node scripts/backupRestore.js backup
 *   node scripts/backupRestore.js list
 *   node scripts/backupRestore.js restore [backup-filename.json]
 */
import { db } from '../src/db/database.js';

const [, , action = 'list', target] = process.argv;

if (action === 'backup') {
  console.log(JSON.stringify(db.createBackup(), null, 2));
} else if (action === 'restore') {
  console.log(JSON.stringify(db.restoreBackup(target || null), null, 2));
} else {
  console.log(JSON.stringify({
    backups: db.listBackups(),
    integrity: db.verifyIntegrity()
  }, null, 2));
}
