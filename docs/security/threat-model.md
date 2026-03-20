# Threat Model (Baseline)

## Assets

- User credentials and password hashes
- Session cookies (`access_token`, `refresh_token`)
- Verification and reset token hashes
- RBAC policy and permission assignments
- Audit logs

## Main Threats

- Credential stuffing and brute-force login attempts
- Session theft and token replay
- CSRF on authenticated mutating requests
- Privilege escalation to admin routes
- User enumeration via auth recovery flows
- Sensitive data exposure in logs

## Implemented Controls

- Argon2id hashing for passwords
- JWT in HttpOnly cookies only (no localStorage)
- Refresh token rotation with family revocation on reuse
- CSRF double-submit protection for mutating API routes
- Helmet and Nginx security headers
- RBAC checks at backend middleware level
- Neutral forgot-password response
- Structured logs with token/password redaction
- Audit log records for sensitive actions

## Residual Risks

- No MFA in current baseline
- Email channel trust depends on SMTP provider configuration
- CSP is baseline and should be tightened as frontend assets stabilize

## Next Controls

- Add MFA/TOTP or external IdP SSO
- Add anomaly detection for suspicious auth patterns
- Add signed key rotation policy for JWT secrets
