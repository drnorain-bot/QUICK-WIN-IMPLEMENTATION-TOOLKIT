# Ticket 01: Development-only database connection

**Status:** Updated connection check verified locally; latest test changes await review.  
**Dependencies:** [Ticket 00](ticket-00-shared-assessment-design.md), [architecture](../architecture.md).

## User story

As a developer, I need to verify a connection to a dedicated test database so later work can safely implement shared assessments.

## Scope

- Establish an isolated development/test environment and identify the correct Vercel project and account.
- Select and configure a dedicated test database after confirming service availability and suitable conditions; never use production data or production credentials.
- Add a minimal server-side, development-only connectivity check. It must not return database details, credentials or diagnostic stack traces to the browser and must not expose a publicly accessible diagnostic endpoint.
- Document required environment variable names without values, secure local setup and cleanup.
- Test a successful connection and an unavailable or incorrectly configured database, with a helpful non-sensitive error.

## Out of scope

Assessment schema and migration, shared records, login, roles, access controls, clinical or sensitive data, production resources and production deployment. This ticket does not make the application ready for hospital use.

## Acceptance criteria

- [x] The selected resource is explicitly identified as a dedicated test database.
- [x] Connection succeeds from the intended development environment.
- [x] Missing or invalid configuration fails safely without exposing credentials.
- [ ] No credentials or connection strings are committed, printed or sent to the browser.
- [ ] Setup and teardown are documented; tests and review results are recorded.
- [ ] Changes are reviewed before any future deployment.

## Open items

Remaining decisions include database plan and suitability for a future pilot, secret lifecycle, account linking and completion of Ticket 00 stakeholder and technical review. A Neon test branch in Sydney was used for the connection check; no Vercel database integration has been configured.

## Verification record

- Separate Neon branch `ticket-01-development`; public schema contained no user tables at role review.
- Test role was created with read-only access and verified not to be superuser or have database/role creation privileges. Review and retire this credential according to the agreed access process.
- A real connection through the Ticket 01 command succeeded in a temporary Vercel development sandbox after correcting the PostgreSQL client import.
- Three mocked tests passed; invalid configuration returned a generic failure and non-zero exit. Missing configuration was checked separately.
- No schema or real hospital data was written. The sandbox was stopped.
- The driver emitted an SSL-mode compatibility warning; review pinned dependencies and explicit certificate verification before use beyond this test.
- Independent review and completion of the remaining acceptance checks are pending. This is not approval for a hospital pilot.

## Initial code review (same assistant; not independent)

- The development/test environment label alone does not prove the connection targets an isolated test branch. Confirm the target independently before running the command; add an enforceable target-verification mechanism before considering it for wider use.
- The PostgreSQL driver emitted an SSL-mode compatibility warning. Specify and verify certificate validation explicitly before broader use; do not weaken TLS to suppress warnings.
- Dependency version is pinned at the direct dependency level, but no lockfile is committed. Add and review a lockfile before reproducible installation is claimed.
- Tests mock the database; the live success and invalid-configuration checks are separate. Add a regression test for the actual CLI import path in a suitable environment.
- Independent review, role/credential lifecycle and confirmation of environment restrictions remain outstanding. The test role has not been removed.

## Follow-up verification

- The command checks the configured environment and restricts its target to the specific test branch pooled endpoint, test database and read-only role. This is a target guard, not proof of future database contents or organisational approval.
- Connection parameters are cleared and TLS `verify-full` is explicitly required. A live read-only check in an isolated Vercel sandbox passed without the earlier SSL-mode warning; no schema or real hospital data was written.
- Five local automated tests passed, including a wrong-host/role/database guard, TLS mode, safe failure and CLI missing-configuration regression.
- A dependency lockfile was added and `npm ci --ignore-scripts` completed successfully in the sandbox. The sandbox was stopped.
- Independent review remains pending. The test role remains active pending explicit cleanup; assess its lifecycle. No hospital pilot or production readiness is implied.

## Latest review and verification

- The project owner ran the revised script successfully on Windows against the isolated test branch, using the designated read-only role and a read-only transaction. The owner reported eight automated tests passed locally.
- An AI-assisted code review (Claude) reviewed commit `bc007a2` without running tests or connecting to the database. The review identified gaps in the target guard tests and real-driver configuration coverage; follow-up changes added these tests. Nine automated tests passed in the development environment. These changes received a subsequent AI-assisted review; human review remains outstanding.
- A test credential appeared in a screenshot during local setup. The project owner reported resetting that role's password. Never include connection strings or passwords in screenshots, chat, or repository files; the exposure means the credential-handling acceptance criterion needs review before it can be marked complete.
- The test role remains active. Review its privileges and arrange credential/branch retirement when no longer needed. No patient data or schema was written by the check. No production or hospital-pilot approval is implied.
- Remaining review: lifecycle of the test role and branch. The live connection verified the code before the later test-only and documentation changes.

## Configuration follow-up

- A guard now rejects non-empty inherited `PG*` variables before opening a connection. Ten automated tests passed, including a regression test of this guard. A subsequent AI-assisted code review of commit `712fdea` assessed this guard; the reviewer did not run tests or connect to Neon. Human review remains outstanding, and the earlier successful live connection predates this guard.

- The owner reported resetting the exposed credential. Invalidation of the old password has not been independently verified; the screenshot was shared in chat and its copies require review. Do not reproduce or redistribute it.

## Latest verification (3 December 2026, Sydney)

- The owner ran the revision containing the inherited `PG*` guard on Windows with Node.js 26.14.0. All 10 automated tests passed and the live connection check reported success. This was a local development test, not a production deployment.
- Read-only Neon inspection confirmed that the configured pooled endpoint belongs to `ticket-01-development`. The test role was present on the test branch and absent from the production branch at inspection.
- The test role was not a superuser, did not have database or role creation attributes or `neon_superuser` membership, and had no CREATE privilege on the current database or any non-system schema. No existing non-system relation was found on which it had INSERT, UPDATE, DELETE, or TRUNCATE. This is a point-in-time check, not proof of every possible privilege or future configuration.
- The owner reported resetting the previously exposed test password; its rejection has not been tested. The screenshot was shared in chat and copies have not all been verified or removed. Human review and the test role and branch lifecycle remain open.
