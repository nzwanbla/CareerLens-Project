# CareerLens Reactivation & Quality Alignment Report

## Review basis
The system was reviewed against the uploaded Project Charter / project report and the uploaded Rencana Manajemen Kualitas. Main target criteria include: AI model accuracy >85%; inference response time <2.0 seconds (average and P95 over 50 requests); all three input methods and core features functional; public component availability >=95%; PDF email delivery 10/10 within 10 seconds; SUS >=68 from >=20 UAT participants with main flow <=6 minutes; security check with no committed secrets and basic OWASP checklist; clean dataset/no leakage; and complete documentation.

## Findings from the ZIP

| Finding | Risk / impact | Change made |
|---|---|---|
| AI Docker build context and entry point did not match package imports | AI service container could fail to start | Docker build now uses repository-root context and starts `AI_ENGINEER.api.main:app` |
| AI service looked for dataset in a generic `dataset` working directory, while dataset files were elsewhere in the repository | Model inference could fail due to missing CSVs | Added the four runtime dataset CSVs under `AI_ENGINEER/dataset` and uses paths resolved from source location |
| Backend seeder expected `backend/dataset`, which was absent in the ZIP | Fresh DB initialization could not seed records | Added required seed CSVs to `backend/dataset` |
| Seed script force-synced (dropped tables) by default in non-production | Accidental data loss on rerun | Force sync is now opt-in via `SEED_FORCE_SYNC=true`; default sync is non-destructive |
| Backend CORS allowed every origin despite a configured allowlist | Unnecessary cross-origin exposure | CORS now accepts local configured origins and `CORS_ORIGIN` entries; reject unlisted browser origins |
| DB password defaults existed in backend configuration | Risk of using weak defaults | Removed backend/seed password fallback; Compose requires environment values, example file uses placeholders |
| No backend readiness endpoint to verify DB connection | Hard to distinguish API uptime from DB readiness | Added `/health` liveness and `/ready` database readiness endpoints |
| AI service had no dedicated health endpoint | Hard to monitor deployment availability | Added `/health` endpoint |
| Streamlit analytics dashboard had no containerized local setup | Dashboard component unavailable in local full-stack test | Added dashboard Dockerfile, Compose service, and health check |
| Frontend environment template missing and README paths were inconsistent with actual `frondend` directory name | Setup and reactivation confusion | Added frontend `.env.example` and corrected root setup instructions |
| Docker Compose AI build used a context that did not include the AI package/data | Container build failure likely | Compose points AI service to repository root and updated AI Dockerfile |

## Files updated / added

- Root `README.md`: updated reactivation steps, health checks, and quality checklist.
- `FS_WEB_DEV/docker-compose.yml`: corrected AI build context, health dependencies, environment config, health checks.
- `AI_ENGINEER/Dockerfile`, `AI_ENGINEER/api/main.py`, `AI_ENGINEER/api/routes.py`, `DATA_SCIENTIST/dashboard/Dockerfile`: AI container startup, paths, and health endpoint.
- `FS_WEB_DEV/web-app/backend/app.js`: allowlisted CORS and health/readiness endpoints.
- `FS_WEB_DEV/web-app/backend/scripts/seed.js`: non-destructive default seed sync.
- `FS_WEB_DEV/web-app/backend/dataset/`: seed CSV files.
- `AI_ENGINEER/dataset/`: AI runtime CSV files.
- Frontend/backend environment templates and backend Docker healthcheck.

## Verification status

- Python syntax compilation for AI API and source modules: **passed**.
- Dataset CSV consistency checks: **passed** (68 roles, 957 learning resources, 68 dummy projects, 68 project-role mappings; role references checked).
- Docker Compose YAML parsing: **passed** after health-check syntax correction.
- Frontend production build: **not verified**; dependencies were not present, `npm ci` timed out, and the subsequent `npm run build` could not find Vite.
- Container image build/start: **not verified**; Docker CLI/daemon was unavailable for a live run.
- AI model loading/inference: **not verified** because TensorFlow is not installed in the current environment (it is declared in the AI requirements and is installed by the Docker build).
- Backend functional API/database tests: **not run**; requires Node dependencies, PostgreSQL, and AI service runtime.
- Model metrics, latency, PDF-email end-to-end, UAT SUS, and 95% availability: **not re-measured**. These are target criteria from project documents, not newly confirmed results.

## Before declaring quality acceptance

1. Start stack and confirm health endpoints return 200.
2. Seed a clean database and verify roles/skills/resources/projects exist.
3. Test minat, skill, and RIASEC flows; verify skill-gap, roadmap, dummy project, role ranking and PDF report.
4. Evaluate model on separate test set and record accuracy/precision/recall/F1.
5. Run 50 inference requests; record average and P95.
6. Run 10 email-PDF end-to-end tests; record delivery times and success count.
7. Complete secret scan and OWASP checklist; validate deployed CORS.
8. Conduct UAT with >=20 users, record SUS and main-flow duration.
9. Monitor all four components during a defined test window and calculate availability.
10. Record issues, corrective actions, retests, and evidence in the project quality records.
