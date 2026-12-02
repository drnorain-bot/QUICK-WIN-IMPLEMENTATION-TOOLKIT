# Development database connection check

This is a local-only, command-line connectivity check. It is not an HTTP route and is not a shared assessment backend.

Use a dedicated, disposable test PostgreSQL database containing no real hospital or patient data. Confirm its owner, isolation, region, plan and connection string through the approved provider. Do not use a production database. The environment name is a guardrail, not proof that a database is safe.

In a trusted local development environment, install locked dependencies with `npm ci --ignore-scripts` in this folder. Run `npm test` for mocked checks. Configure `QUICKWIN_ENV` as `development` or `test` and `QUICKWIN_TEST_DATABASE_URL` through a secure local secret mechanism. Do not paste credentials into chat, source files or GitHub. Run `npm run check` locally. The command prints only a generic success or failure message.

The check executes SELECT 1 inside a read-only transaction and rolls it back. It only accepts the named test endpoint, database and role, and requires TLS certificate verification. The role name alone does not prove its database privileges; verify those separately. A real connection was verified before the read-only transaction change. The revised script has been checked with mocked tests; a fresh real connection and independent review of the changes remain outstanding. Remove the test database and revoke its credentials through the provider when it is no longer needed.
