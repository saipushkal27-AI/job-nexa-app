import express from 'express';
import { db } from '../db/database.js';
import { getActiveUserId } from './authRoutes.js';

const router = express.Router();

// GET /api/notifications - Get all notifications for current user (O(1) indexed)
router.get('/', (req, res) => {
  const currentUserId = getActiveUserId();
  const notifications = db.findByIndex('notifications', 'userId', currentUserId);
  const unreadCount = notifications.filter(n => !n.read).length;

  res.json({
    notifications,
    unreadCount
  });
});

// PUT /api/notifications/mark-all-read - Mark all as read (defined before parameterized routes)
router.put('/mark-all-read', (req, res) => {
  const currentUserId = getActiveUserId();
  const notifications = [...db.findByIndex('notifications', 'userId', currentUserId)];

  for (const n of notifications) {
    db.update('notifications', n.id, { read: true });
  }

  res.json({ message: "All notifications marked as read." });
});

// PUT /api/notifications/:id/read - Mark single notification as read (ownership enforced)
router.put('/:id/read', (req, res) => {
  const currentUserId = getActiveUserId();
  const notif = db.findById('notifications', req.params.id);
  if (!notif || (notif.userId && notif.userId !== currentUserId)) {
    return res.status(404).json({ error: "Notification not found" });
  }
  const updated = db.update('notifications', req.params.id, { read: true });
  res.json({ notification: updated });
});

// DELETE /api/notifications/:id - Delete notification (ownership enforced)
router.delete('/:id', (req, res) => {
  const currentUserId = getActiveUserId();
  const notif = db.findById('notifications', req.params.id);
  if (!notif || (notif.userId && notif.userId !== currentUserId)) {
    return res.status(404).json({ error: "Notification not found" });
  }
  db.delete('notifications', req.params.id);
  res.json({ message: "Notification deleted." });
});

export default router;
