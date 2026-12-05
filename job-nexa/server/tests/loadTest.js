import http from 'node:http';
import { createApp } from '../src/server.js';

/**
 * Progressive HTTP Load & Stress Benchmark Runner
 * Measures actual throughput, byte bandwidth, error rate, latency percentiles (avg/p50/p95/p99/max),
 * and server memory usage across 100, 500, 1,000, 5,000, and 10,000 concurrent requests.
 */

function makeRequest(agent, urlPath, port) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    let bytes = 0;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method: 'GET',
        agent,
        timeout: 20000
      },
      (res) => {
        res.on('data', (chunk) => {
          bytes += chunk.length;
        });
        res.on('end', () => {
          const ms = Number(process.hrtime.bigint() - start) / 1e6;
          resolve({ status: res.statusCode, ms, bytes, ok: res.statusCode >= 200 && res.statusCode < 400 });
        });
      }
    );

    req.on('error', (err) => {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({ status: 0, ms, bytes, ok: false, error: err.code || err.message });
    });

    req.on('timeout', () => {
      req.destroy();
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({ status: 0, ms, bytes, ok: false, error: 'TIMEOUT' });
    });

    req.end();
  });
}

function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Math.round(sorted[idx] * 100) / 100;
}

async function runConcurrencyTier(concurrency, port, sharedAgent) {
  const endpoints = [
    '/api/jobs?page=1&limit=10',
    '/api/health',
    '/api/trust/metrics',
    '/api/monitor/status',
    '/api/career/salaries'
  ];

  const t0 = process.hrtime.bigint();
  const tasks = [];
  for (let i = 0; i < concurrency; i++) {
    tasks.push(makeRequest(sharedAgent, endpoints[i % endpoints.length], port));
  }
  const results = await Promise.all(tasks);
  const totalWallMs = Number(process.hrtime.bigint() - t0) / 1e6;

  const latencies = results.map(r => r.ms).sort((a, b) => a - b);
  const avgMs = results.reduce((sum, r) => sum + r.ms, 0) / results.length;
  const totalBytes = results.reduce((sum, r) => sum + r.bytes, 0);
  const succeeded = results.filter(r => r.ok).length;
  const failed = results.length - succeeded;
  const mem = process.memoryUsage();

  return {
    concurrency,
    completed: results.length,
    succeeded,
    failed,
    errorRatePct: Math.round((failed / results.length) * 10000) / 100,
    totalWallMs: Math.round(totalWallMs * 10) / 10,
    throughputReqPerSec: Math.round((results.length / (totalWallMs / 1000)) * 10) / 10,
    bandwidthKbPerSec: Math.round(((totalBytes / 1024) / (totalWallMs / 1000)) * 10) / 10,
    avgMs: Math.round(avgMs * 100) / 100,
    latencyMs: {
      p50: pct(latencies, 50),
      p95: pct(latencies, 95),
      p99: pct(latencies, 99),
      max: latencies.length ? Math.round(latencies[latencies.length - 1] * 100) / 100 : 0
    },
    memoryMb: {
      rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10
    },
    sampleErrors: results.filter(r => !r.ok).slice(0, 3).map(r => r.error || r.status)
  };
}

async function main() {
  const app = createApp();
  const server = app.listen(0, '127.0.0.1', 4096);
  server.maxConnections = 25000;
  await new Promise(resolve => server.once('listening', resolve));
  const { port } = server.address();

  console.log(`Benchmarking live Express app on http://127.0.0.1:${port}`);
  // Pooled keep-alive HTTP agent (simulates reverse-proxy / ALB upstream connection pool <= 160 sockets)
  const sharedAgent = new http.Agent({ keepAlive: true, maxSockets: 160 });
  await runConcurrencyTier(20, port, sharedAgent);

  const tiers = [100, 500, 1000, 5000, 10000];
  for (const tier of tiers) {
    const report = await runConcurrencyTier(tier, port, sharedAgent);
    console.log(JSON.stringify(report));
  }

  sharedAgent.destroy();
  server.close();
}

main().catch((err) => {
  console.error('Load benchmark failed:', err);
  process.exit(1);
});
