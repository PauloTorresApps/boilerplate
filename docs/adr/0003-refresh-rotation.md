# ADR 0003: Refresh Token Rotation

## Status

Accepted

## Context

Long-lived refresh tokens increase replay risk if leaked.

## Decision

Persist hashed refresh tokens and rotate each refresh call. If revoked token is reused, revoke full token family.

## Consequences

- Better replay detection
- Requires additional persistence model and audit visibility
