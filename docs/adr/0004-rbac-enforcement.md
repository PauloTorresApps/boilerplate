# ADR 0004: Backend-First RBAC Enforcement

## Status

Accepted

## Context

Frontend-only guards are insufficient for authorization boundaries.

## Decision

Enforce authorization in backend middleware using both role and permission checks.

## Consequences

- Route policy is explicit and testable
- Frontend guards become UX optimization, not security controls
