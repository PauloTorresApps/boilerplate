# Incident Runbook (Auth/Security)

## Session Token Compromise

1. Rotate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
2. Revoke all active refresh tokens:

```bash
docker compose exec api npx prisma db execute --stdin <<'SQL'
UPDATE refresh_tokens SET "revokedAt" = NOW() WHERE "revokedAt" IS NULL;
SQL
```

3. Restart API and force user reauthentication.
4. Review recent `audit_logs` for suspicious actions.

## Privilege Escalation Suspicion

1. Identify actor in `audit_logs` with admin access events.
2. Validate `user_roles` and `role_permissions` integrity.
3. Temporarily disable affected account (`users.status = BLOCKED`).
4. Run integration security test suite before reopening access.

## Recovery Criteria

- Secrets rotated and session invalidation confirmed
- Root cause documented
- Corrective action merged and deployed
