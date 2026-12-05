/**
 * Idempotent Background Task Queue with Exponential Backoff & Dead-Letter Queue (DLQ).
 * Prevents duplicate concurrent jobs, supports single-node async offload,
 * and exposes live queue health metrics (ready for Redis/BullMQ adapter upgrade in multi-node clusters).
 */

import { logger } from '../utils/logger.js';

class TaskQueueService {
  constructor() {
    this.handlers = new Map();
    this.pending = [];
    this.activeKeys = new Set();
    this.deadLetterQueue = [];
    this.recentCompleted = [];
    this.stats = {
      enqueued: 0,
      completed: 0,
      retried: 0,
      failedToDlq: 0,
      deduplicatedSkipped: 0,
      avgDurationMs: 0
    };
    this.totalDurationMs = 0;
    this.draining = false;
  }

  registerHandler(jobType, fn) {
    this.handlers.set(jobType, fn);
  }

  enqueue(jobType, payload = {}, { idempotencyKey = null, maxRetries = 2, backoffMs = 200 } = {}) {
    if (idempotencyKey && this.activeKeys.has(idempotencyKey)) {
      this.stats.deduplicatedSkipped++;
      return { queued: false, reason: 'duplicate_in_flight', idempotencyKey };
    }

    const job = {
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: jobType,
      payload,
      idempotencyKey,
      attempt: 0,
      maxRetries,
      backoffMs,
      enqueuedAt: new Date().toISOString()
    };

    if (idempotencyKey) this.activeKeys.add(idempotencyKey);
    this.pending.push(job);
    this.stats.enqueued++;

    setImmediate(() => this.drain());
    return { queued: true, jobId: job.id };
  }

  async executeSync(jobType, payload = {}, opts = {}) {
    const handler = this.handlers.get(jobType);
    if (!handler) throw new Error(`No handler registered for queue job "${jobType}"`);
    const key = opts.idempotencyKey || `${jobType}:${Date.now()}`;
    if (opts.idempotencyKey && this.activeKeys.has(key)) {
      this.stats.deduplicatedSkipped++;
      return null;
    }
    this.activeKeys.add(key);
    const start = process.hrtime.bigint();
    try {
      const res = await handler(payload);
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      this.recordCompletion(jobType, key, ms);
      return res;
    } catch (err) {
      this.pushToDlq({ id: `sync_${Date.now()}`, type: jobType, payload, attempt: 1 }, err);
      throw err;
    } finally {
      this.activeKeys.delete(key);
    }
  }

  recordCompletion(type, id, durationMs) {
    this.stats.completed++;
    this.totalDurationMs += durationMs;
    this.stats.avgDurationMs = Math.round((this.totalDurationMs / this.stats.completed) * 100) / 100;
    this.recentCompleted = [
      { id, type, durationMs: Math.round(durationMs * 100) / 100, completedAt: new Date().toISOString() },
      ...this.recentCompleted
    ].slice(0, 10);
  }

  pushToDlq(job, err) {
    this.stats.failedToDlq++;
    this.deadLetterQueue = [
      {
        id: job.id,
        type: job.type,
        attempts: job.attempt,
        error: err?.message || 'Task failed',
        failedAt: new Date().toISOString()
      },
      ...this.deadLetterQueue
    ].slice(0, 25);
    logger.error(`Queue job ${job.id} (${job.type}) moved to DLQ`, { error: err?.message });
  }

  async drain() {
    if (this.draining) return;
    this.draining = true;
    try {
      while (this.pending.length > 0) {
        const job = this.pending.shift();
        const handler = this.handlers.get(job.type);
        if (!handler) {
          if (job.idempotencyKey) this.activeKeys.delete(job.idempotencyKey);
          this.pushToDlq(job, new Error(`Missing handler: ${job.type}`));
          continue;
        }

        const start = process.hrtime.bigint();
        try {
          job.attempt++;
          await handler(job.payload);
          const ms = Number(process.hrtime.bigint() - start) / 1e6;
          this.recordCompletion(job.type, job.id, ms);
          if (job.idempotencyKey) this.activeKeys.delete(job.idempotencyKey);
        } catch (err) {
          if (job.attempt <= job.maxRetries) {
            this.stats.retried++;
            const delay = job.backoffMs * Math.pow(2, job.attempt - 1);
            setTimeout(() => {
              this.pending.push(job);
              this.drain();
            }, delay).unref?.();
          } else {
            if (job.idempotencyKey) this.activeKeys.delete(job.idempotencyKey);
            this.pushToDlq(job, err);
          }
        }
      }
    } finally {
      this.draining = false;
    }
  }

  getMetrics() {
    return {
      backend: process.env.REDIS_URL ? 'redis_configured_with_local_worker' : 'in_process_async_queue',
      pendingCount: this.pending.length,
      inFlightCount: this.activeKeys.size,
      deadLetterCount: this.deadLetterQueue.length,
      stats: { ...this.stats },
      deadLetters: this.deadLetterQueue.slice(0, 5),
      recentCompleted: this.recentCompleted.slice(0, 5)
    };
  }
}

export const queueService = new TaskQueueService();
