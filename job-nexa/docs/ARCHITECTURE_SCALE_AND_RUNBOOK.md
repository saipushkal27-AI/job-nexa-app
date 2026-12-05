# NexCareer IT — 1M-User Scaling Architecture, Cost Model & Incident Runbook

## 1. Honest Single-Node vs 1,000,000-User Topology
- **Current Verified Runtime:** Express v4 (Node.js 20) + Vite React 19 SPA + Indexed JSON store (`server/src/db/data.json`) with `O(1)` primary/secondary hash indexes, TTL response caching, and idempotent in-process worker queue. Suitable for single-node beta/staging workloads up to several thousand concurrent cached API reads.
- **Target Public 1M-User Production Topology:**
  1. **Edge & Static Assets:** Cloud CDN (Cloudflare / CloudFront) serving Vite static bundles (`dist/assets/*` with `immutable, max-age=31536000`).
  2. **Stateless API Tier:** Autoscaling container replicas (`2` to `12` Node.js containers behind HTTPS ALB + `deploy/nginx.conf`), sharing HMAC `SESSION_SECRET` / Redis sessions.
  3. **Relational Database Tier:** Managed PostgreSQL 16 (`server/db/postgres_schema.sql`) with PgBouncer connection pooling + read replica(s) for candidate job-feed reads (`GET /api/jobs`) and GIN-indexed skill matching.
  4. **Cache & Worker Tier:** Managed Redis 7 for shared rate limits, shared response cache, and BullMQ job queues (offloading PDF parsing, scheduled IT feed verification, and notification batching onto dedicated worker pods).
  5. **Document Object Storage:** Private S3 / GCS / R2 bucket with SSE-KMS encryption at rest and presigned short-lived URLs for uploaded PDF/DOCX resumes.

---

## 2. Estimated Infrastructure Operating Costs (Monthly Estimates)
> These figures are **cloud architecture estimates**, not measured billing receipts.

| Scale Tier | Registered Users | Peak Concurrent Users (Assumed) | Recommended Infrastructure | Estimated Monthly USD |
| :--- | :--- | :--- | :--- | :--- |
| **Beta / MVP** | up to `10,000` | `50 – 250` | `1–2` App instances (`1 vCPU / 1 GB`), Managed Starter Postgres + Redis, CDN | `~$35 – $75 / mo` |
| **Growth** | `100,000` | `1,000 – 3,000` | `3–4` Autoscaled App containers (`2 vCPU / 4 GB`), Postgres (`4 vCPU / 16 GB` + 1 Read Replica + PgBouncer), Redis Cluster, S3 + Monitoring | `~$350 – $650 / mo` |
| **Scale Target** | `1,000,000` | `10,000 – 25,000` | `8–16` App & Worker Pods behind ALB, Multi-AZ Postgres Primary + `2` Read Replicas, HA Redis, CDN bandwidth, S3 + Log/APM retention | `~$1,800 – $3,800 / mo` |

---

## 3. Incident Response & Rollback Runbook

### Readiness & Health Checks
- Liveness: `GET /api/health` (`200 OK`)
- Readiness: `GET /api/health/ready` (`200 OK` when DB integrity is healthy; `503` otherwise; reports monitor worker state, queue DLQ count, circuit breakers, and Redis config state).

### Backup & Recovery Drill
1. Create snapshot before any schema/deploy change:
   `cd server && node scripts/backupRestore.js backup`
2. List snapshots and verify integrity:
   `cd server && node scripts/backupRestore.js list`
3. Restore specific snapshot:
   `cd server && node scripts/backupRestore.js restore backup-<timestamp>.json`

### Deployment Rollback Procedure
1. **Container Rollback:** Re-point load balancer / orchestrator (`docker-compose` / Render / ECS) to the previous immutable release tag (`nexcareer-it-platform:<prev-sha>`).
2. **Database Recovery:** Restore pre-deployment snapshot via `scripts/backupRestore.js restore` (or managed PostgreSQL point-in-time recovery snapshot).
3. **Verify Recovery:** Poll `/api/health/ready`, run `node scripts/migrate.js`, and run smoke tests (`node --test tests/platform.test.js`).
