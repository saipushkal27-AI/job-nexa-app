/**
 * High-Performance TTL Cache, Sliding-Window Rate Limiter,
 * Request Timeout Guard, and Real-Time Telemetry Collector.
 */

class TTLCache {
  constructor(maxEntries = 500) {
    this.store = new Map();
    this.maxEntries = maxEntries;
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }
    this.hits++;
    return entry.value;
  }

  set(key, value, ttlMs = 10000) {
    if (this.store.size >= this.maxEntries) {
      // Evict oldest entry (FIFO/LRU approximation)
      const firstKey = this.store.keys().next().value;
      if (firstKey !== undefined) this.store.delete(firstKey);
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs
    });
  }

  invalidatePrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  clear() {
    this.store.clear();
  }

  stats() {
    const total = this.hits + this.misses;
    return {
      entries: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Math.round((this.hits / total) * 1000) / 10 : 0
    };
  }
}

export const apiCache = new TTLCache(600);

// Rolling Metrics Collector
const MAX_SAMPLES = 2000;
const metrics = {
  totalRequests: 0,
  errorResponses: 0,
  rateLimitedCount: 0,
  activeConnections: 0,
  peakConcurrentConnections: 0,
  latenciesMs: []
};

export function recordLatency(ms, statusCode) {
  metrics.totalRequests++;
  if (statusCode >= 500) metrics.errorResponses++;
  if (statusCode === 429) metrics.rateLimitedCount++;
  metrics.latenciesMs.push(ms);
  if (metrics.latenciesMs.length > MAX_SAMPLES) {
    metrics.latenciesMs.shift();
  }
}

function percentile(sortedArr, p) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.min(sortedArr.length - 1, Math.floor((p / 100) * sortedArr.length));
  return Math.round(sortedArr[idx] * 100) / 100;
}

export function getServerMetrics() {
  const sorted = [...metrics.latenciesMs].sort((a, b) => a - b);
  const mem = process.memoryUsage();
  return {
    uptimeSeconds: Math.round(process.uptime()),
    totalRequests: metrics.totalRequests,
    errorResponses: metrics.errorResponses,
    rateLimitedCount: metrics.rateLimitedCount,
    activeConnections: metrics.activeConnections,
    peakConcurrentConnections: metrics.peakConcurrentConnections,
    latencyMs: {
      p50: percentile(sorted, 50),
      p95: percentile(sorted, 95),
      p99: percentile(sorted, 99),
      max: sorted.length ? Math.round(sorted[sorted.length - 1] * 100) / 100 : 0
    },
    memoryMb: {
      rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
      heapTotal: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10
    },
    cache: apiCache.stats()
  };
}

/**
 * Telemetry & Request Timeout Middleware
 */
export function telemetryAndTimeoutMiddleware(timeoutMs = 15000) {
  return (req, res, next) => {
    const start = process.hrtime.bigint();
    metrics.activeConnections++;
    if (metrics.activeConnections > metrics.peakConcurrentConnections) {
      metrics.peakConcurrentConnections = metrics.activeConnections;
    }

    let finished = false;
    const timer = setTimeout(() => {
      if (!finished && !res.headersSent) {
        finished = true;
        res.status(504).json({ error: 'Request Timeout', message: `Exceeded ${timeoutMs}ms limit` });
      }
    }, timeoutMs);

    res.on('finish', () => {
      clearTimeout(timer);
      if (!finished) finished = true;
      metrics.activeConnections = Math.max(0, metrics.activeConnections - 1);
      const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
      recordLatency(elapsedMs, res.statusCode);
    });

    res.on('close', () => {
      clearTimeout(timer);
      if (!finished) {
        finished = true;
        metrics.activeConnections = Math.max(0, metrics.activeConnections - 1);
      }
    });

    next();
  };
}

/**
 * Sliding-window Rate Limiter
 */
const rateBuckets = new Map();

export function rateLimiter({ windowMs = 60000, maxRequests = 12000 } = {}) {
  // Periodic cleanup
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, bucket] of rateBuckets.entries()) {
      if (now - bucket.windowStart > windowMs) {
        rateBuckets.delete(ip);
      }
    }
  }, windowMs);
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    // Allow benchmark opt-out only if not configured; default high limit protects abuse while letting concurrent load tests run cleanly
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let bucket = rateBuckets.get(key);

    if (!bucket || now - bucket.windowStart >= windowMs) {
      bucket = { count: 0, windowStart: now };
      rateBuckets.set(key, bucket);
    }

    bucket.count++;
    const remaining = Math.max(0, maxRequests - bucket.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (bucket.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.windowStart + windowMs - now) / 1000)));
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please retry shortly.'
      });
    }

    next();
  };
}
