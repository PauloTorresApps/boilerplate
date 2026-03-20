# PostgreSQL Backup and Restore Runbook

## Backup (Logical)

```bash
docker compose exec db pg_dump -U postgres -d boilerplate -Fc -f /tmp/boilerplate.dump
docker compose cp db:/tmp/boilerplate.dump ./backups/boilerplate.dump
```

## Restore (Logical)

```bash
docker compose cp ./backups/boilerplate.dump db:/tmp/boilerplate.dump
docker compose exec db dropdb -U postgres --if-exists boilerplate
docker compose exec db createdb -U postgres boilerplate
docker compose exec db pg_restore -U postgres -d boilerplate /tmp/boilerplate.dump
docker compose exec api npm run prisma:deploy
docker compose exec api npm run prisma:seed
```

## Post-Restore Validation

- `curl http://localhost/api/health`
- `docker compose exec api npm run test:integration`
- Verify admin and user login workflows

## Retention Guidance

- Daily backup, 14-day retention (minimum)
- Weekly full backup, 8-week retention
- Encrypted offsite copy for disaster recovery
