/**
 * Resilience primitives: Circuit Breaker + Bounded Exponential Backoff Retry
 * Protects request paths from cascading failures when external APIs degrade.
 */

export class CircuitBreaker {
  constructor(name, { failureThreshold = 3, resetTimeoutMs = 30000 } = {}) {
    this.name = name;
    this.failureThreshold = failureThreshold;
    this.resetTimeoutMs = resetTimeoutMs;
    this.state = 'CLOSED'; // CLOSED | OPEN | HALF_OPEN
    this.failures = 0;
    this.lastFailureAt = null;
    this.totalSuccesses = 0;
    this.totalFailures = 0;
  }

  canAttempt() {
    if (this.state === 'CLOSED') return true;
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureAt >= this.resetTimeoutMs) {
        this.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }
    return true;
  }

  async execute(fn) {
    if (!this.canAttempt()) {
      const err = new Error(`CircuitBreaker "${this.name}" is OPEN`);
      err.circuitOpen = true;
      throw err;
    }

    try {
      const result = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      this.totalSuccesses++;
      return result;
    } catch (err) {
      this.failures++;
      this.totalFailures++;
      this.lastFailureAt = Date.now();
      if (this.failures >= this.failureThreshold) {
        this.state = 'OPEN';
      }
      throw err;
    }
  }

  status() {
    return {
      name: this.name,
      state: this.state,
      failures: this.failures,
      totalSuccesses: this.totalSuccesses,
      totalFailures: this.totalFailures,
      lastFailureAt: this.lastFailureAt ? new Date(this.lastFailureAt).toISOString() : null
    };
  }
}

export async function withRetry(fn, { maxAttempts = 2, baseDelayMs = 150 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw lastErr;
}

export const geminiCircuitBreaker = new CircuitBreaker('google_gemini_api', {
  failureThreshold: 3,
  resetTimeoutMs: 30000
});
