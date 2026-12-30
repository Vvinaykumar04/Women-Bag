# WOMEN production security checklist

The application uses opaque, random server-side session tokens rather than JWTs. The browser receives HTTP-only cookies; the identity service stores SHA-256 token hashes in MySQL. Checkout requires a verified customer session at both the gateway and commerce service. Demo hosting is **not** the production backend.

## Production configuration (do not use demo credentials)

1. Back up the database. Run `npm run db:migrate` on the intended database, including **011_auth_security**. Never run demo seeding on the production database.
2. Configure `.env` privately. Set:
   - `APP_ENV=production`
   - `PUBLIC_SITE_URL=https://your-real-domain.example` (exact public HTTPS origin, no path or trailing slash)
   - `COOKIE_SECURE=true`
   - `PAYMENT_MODE=cod_only` until a real payment provider is integrated
   - `DB_USER` as a dedicated runtime account, not root, and `DB_PASSWORD` as a unique strong value
   - `INTERNAL_SERVICE_KEY` and `ADMIN_MFA_ENCRYPTION_KEY` as **different** random 64-character hexadecimal values. Generate twice locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Never put keys in source control. Keep encrypted backups of the MFA key; losing it requires re-enrollment.
3. The runtime DB account should have only SELECT, INSERT, UPDATE and DELETE permissions on the application schema. Use a separate privileged migration account for schema changes; keep MySQL private. Use least-privilege credentials, encrypted backups and database access controls. Remote production DB connections require `DB_TLS=true` and `DB_TLS_CA_FILE` pointing to the trusted MySQL CA certificate; the connection verifies the certificate and host identity.
4. Change the default administrator password to a unique password of at least 14 characters using `npm run admin:password`, setting `ADMIN_PASSWORD` privately in the terminal. Use `npm run admin:create` for new administrators. Set `ADMIN_EMAIL` to the correct admin email. Do not share passwords in chat or source files.
5. With the administrator's verified strong password set privately in the terminal, run `npm run admin:mfa`. Add the generated secret in an authenticator application, enter a valid code to finish enrollment, and retain access to the authenticator. The enrollment command is restricted to authorized local server operators; it invalidates previous sessions. Production admin sign-in fails closed without enrollment. A new code is required after enrollment. Securely clear terminal environment variables when done.
6. Put the Node gateway behind a trusted HTTPS reverse proxy that forwards only the validated public host, overwrites X-Forwarded-For with the correct client IP, and never exposes service ports or MySQL externally. The gateway and microservices bind loopback. Configure TLS, certificate rotation, proxy rate limits and request size limits; do not expose a development Vite server. Build with `npm run build`, then run `npm run start:production` with the production environment. The gateway rejects unsafe production configuration.

## Application protections

- HTTP-only secure cookies; strict configured origin checking, cross-site request rejection, and signed session-bound CSRF tokens for production mutations (including login and admin uploads).
- Strong adaptive scrypt hashes with login-time upgrade of legacy hashes. New customer passwords require 12 characters in production, administrators 14; no passwords or MFA secrets are logged by authentication APIs. Local legacy demo credentials cannot authenticate in production.
- Separate customer/admin sessions and roles; administrator MFA is encrypted per account with replay prevention. Production admin sessions expire within eight hours and idle after 30 minutes; customer absolute and idle expiry, logout revocation, password/MFA change revocation.
- Login rate limits, safe error responses, request size limits, internal service keys, loopback-only microservices, parameterized SQL and content source validation.
- Production HSTS, Content Security Policy, clickjacking protection, referrer/permissions headers and no browser token storage. Deploy only with verified HTTPS.
- Online payments are disabled in production until a real gateway is integrated. Do not accept payment credentials or treat sandbox transactions as actual financial settlement.
 
## Before accepting real orders

Run the test suite and inspect dependency advisories. Verify a dedicated test MySQL database by running the guarded integration tests, including migration 011, MFA, session expiry, CSRF, order creation/payment records, and admin-role access. Run an independent penetration test with OWASP ASVS checks, dependency scanning, backup restores, and a review of reverse proxy, DNS, mail, payment webhook signing, access logs, and monitoring. Configure real payment provider and shipping separately. Configure password-reset email, abuse alerts and account recovery before opening registration to the public. Use fail-closed settings until these are verified. No software can be guaranteed 100% secure.

## Verification record (2026-12-29)

- Local storefront/admin/SSR builds passed. 28 local automated tests passed, including real gateway CSRF/origin/header and guest checkout enforcement without a database, TOTP RFC vector/encryption, legacy password hash compatibility and production fail-closed configuration.
- npm audit (including dev and runtime dependencies): zero reported known vulnerabilities at the time of the check. This is not a comprehensive vulnerability or penetration test.
- Hosted browser demo: 32 regression tests passed; isolated COD/UPI/Card/Net Banking mock checkout created four matching admin order/payment records without duplicates or actual charges.
- Live XAMPP migration 011, real user/admin login including MFA enrollment, database persistence, HTTPS reverse proxy, account recovery mail and real payment gateway remain unverified. Windows/XAMPP was disconnected.
