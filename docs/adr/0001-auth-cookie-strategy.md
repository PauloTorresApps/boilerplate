# ADR 0001: Cookie-Based Session Tokens

## Status

Accepted

## Context

Need to prevent token exfiltration from browser storage while maintaining SPA UX.

## Decision

Use JWT access and refresh tokens in HttpOnly cookies with `SameSite` and `Secure` controls.

## Consequences

- Stronger resistance to XSS token theft
- Requires CSRF protection on mutating routes
