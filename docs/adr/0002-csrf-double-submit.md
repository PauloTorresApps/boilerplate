# ADR 0002: CSRF Double-Submit Token

## Status

Accepted

## Context

Cookie-based auth requires request-forgery mitigation for state-changing operations.

## Decision

Use double-submit cookie (`csrf_token`) plus `X-CSRF-Token` header on mutating API requests.

## Consequences

- Clients must bootstrap token via `/api/v1/auth/csrf`
- Backend can enforce CSRF without server-side csrf session store
