/**
 * 1,000,000-User Index & Memory Capacity Simulation (Data-Structure Benchmark)
 * NOTE: This simulates in-memory O(1) Map/Secondary-Index lookups across 1,000,000
 * registered accounts on a single Node heap—distinct from live distributed multi-node traffic.
 */

const USER_COUNT = 1_000_000;
const LOOKUP_SAMPLES = 10_000;

const tBuildStart = process.hrtime.bigint();
const primaryEmailIndex = new Map();
const secondaryRoleCount = { jobseeker: 0, recruiter: 0 };

for (let i = 0; i < USER_COUNT; i++) {
  const uid = `u_${i}`;
  const email = `user${i}@example.com`;
  primaryEmailIndex.set(email, uid);
  if (i % 50 === 0) secondaryRoleCount.recruiter++;
  else secondaryRoleCount.jobseeker++;
}
const buildMs = Number(process.hrtime.bigint() - tBuildStart) / 1e6;

// Measure O(1) indexed lookup latency at 1M keys
const tLookupStart = process.hrtime.bigint();
let hits = 0;
for (let j = 0; j < LOOKUP_SAMPLES; j++) {
  const idx = (j * 97) % USER_COUNT;
  if (primaryEmailIndex.get(`user${idx}@example.com`)) hits++;
}
const lookupTotalMs = Number(process.hrtime.bigint() - tLookupStart) / 1e6;
const mem = process.memoryUsage();

console.log(JSON.stringify({
  simulation: '1M_registered_user_index_model',
  note: 'Data-structure capacity simulation only; does not replace multi-node PostgreSQL/Redis cluster tests.',
  simulatedUsers: USER_COUNT,
  rolesBreakdown: secondaryRoleCount,
  indexBuildMs: Math.round(buildMs * 10) / 10,
  lookupSamples: LOOKUP_SAMPLES,
  lookupHits: hits,
  totalLookupMs: Math.round(lookupTotalMs * 100) / 100,
  avgLookupMicroseconds: Math.round(((lookupTotalMs * 1000) / LOOKUP_SAMPLES) * 1000) / 1000,
  memoryMb: {
    rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
    heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10
  }
}, null, 2));
