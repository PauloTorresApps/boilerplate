# Corporate Boilerplate Base

Containerized baseline for enterprise web systems using React (Vite), Node.js (Express), PostgreSQL (Prisma), and Nginx reverse proxy.

## Services

- `nginx`: gateway on port `80`
- `web`: React + Vite
- `api`: Express + Prisma
- `db`: PostgreSQL 16
- `mailhog`: local SMTP and inbox UI on `8026`

## Security/Observability Endpoints

- `GET /healthz` (Nginx health)
- `GET /api/health` (API liveness)
- `GET /ready` (API readiness)
- `GET /api/metrics` (Prometheus metrics)

## Quick Start

1. Copy env file:

```bash
cp .env.example .env
```

2. Build and start:

```bash
docker compose up --build
```

3. Validate:

- Nginx health: `http://localhost/healthz`
- API health (via Nginx): `http://localhost/api/health`
- Web app: `http://localhost/`
- Mailhog UI: `http://localhost:8026`

## Notes

- Sprint 1 ships baseline infra + API hardening foundation + Prisma base schema and RBAC seed.
- Sprint 2 includes signup, email verification, login with secure cookies, refresh rotation, forgot/reset password, and profile endpoints.

## Auth Endpoints

- `GET /api/v1/auth/csrf`
- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/me`
- `PATCH /api/v1/me`

## RBAC Endpoints

- `GET /api/v1/admin/dashboard` (ADMIN, MANAGER)
- `GET /api/v1/users/dashboard` (authenticated users)

## CSRF Rules

- Required on mutating API routes (`POST`, `PUT`, `PATCH`, `DELETE`) except selected public auth bootstrap routes.
- Client should fetch `GET /api/v1/auth/csrf` and send `X-CSRF-Token` header with the `csrf_token` cookie value.

## CI and Operations

- CI workflow: `.github/workflows/ci.yml`
- Threat model: `docs/security/threat-model.md`
- Backup/restore runbook: `docs/runbook/backup-restore.md`
- Incident response runbook: `docs/runbook/incidents.md`
- ADRs: `docs/adr/*.md`
