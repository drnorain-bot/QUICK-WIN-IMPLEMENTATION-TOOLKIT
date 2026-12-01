# Ticket 01: Development-only database connection

**Status:** Prepared; implementation blocked pending a usable development environment and test database.  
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

- [ ] The selected resource is explicitly identified as a dedicated test database.
- [ ] Connection succeeds from the intended development environment.
- [ ] Missing or invalid configuration fails safely without exposing credentials.
- [ ] No credentials or connection strings are committed, printed or sent to the browser.
- [ ] Setup and teardown are documented; tests and review results are recorded.
- [ ] Changes are reviewed before any future deployment.

## Open items

Database provider, plan and region; development environment availability; account linking; and completion of relevant Ticket 00 stakeholder and technical review. Current Vercel account inspection found no installed integrations; no database connection has been verified.
