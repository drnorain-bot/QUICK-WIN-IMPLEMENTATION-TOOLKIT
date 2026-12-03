# Draft schema — not for use

This is a first implementation draft for review. It was applied only to the isolated `ticket-03-schema-test` branch for initial PostgreSQL checks; it is incomplete and not an approved migration. Do not use it for real data, production or shared access.

The draft has proposed relationships, score constraints, a nullable total view and same-assessment references. Further work must implement and test immutable decision/score history, snapshot accuracy, preventing movement/deletion of decided issues, atomic decision changes, lifecycle, stale updates and error handling. Database and application validation must reject fractional scores rather than relying on PostgreSQL casts alone.

Before migration, record Ticket 02 reviewer outcomes, confirm methodology and field decisions, prepare an isolated branch with an appropriately scoped role, and ensure its parent has no real or sensitive data. Create versioned migrations and meaningful database tests. No user authentication or authorisation is provided here.

## Initial isolated test

The draft was applied on the isolated test branch and populated with fictional examples on 3 December 2026. Three fictional facilities, four assessments, six issues, two perspectives and two score revisions were inserted. A complete score returned 23; a score with one missing criterion returned null. Attempts to insert a score of 6 and a cross-assessment priority returned connector errors; the connector reported only INVALID_ARGUMENT, so the specific constraints responsible remain unverified. These are exploratory checks, not a complete automated test suite. The branch contains fictional data and needs an owner and retirement plan.

## Follow-up draft and limitations

Draft 002 adds guards for score and decision history, issue movement/deletion and snapshot checks, together with an optimistic-revision decision function. Draft 003 marks decisions for review after related issue or score changes. On 3 December 2026, a fictional score change retained the prior decision snapshot and marked it for review. An outdated decision attempt and a direct history edit returned generic connector errors; the original rationale and revision were unchanged. Error codes were not detailed enough to prove the precise rejection cause.

A transactional regression script (010) passed when run against the existing isolated test branch using a rollback; a subsequent query confirmed its fixture was removed. It checked the example total, one invalid score, a stale attempt, and a changed score's retained snapshot and review flag. It was subsequently run on a freshly migrated branch, but it does not yet cover every acceptance case or prove overlapping concurrent sessions.

Security limitations: these database functions do not provide identity or assessment-specific authorisation, and direct database writes could bypass the intended transaction workflow unless future database privileges enforce it. Draft 001 now uses numeric score fields with whole-number and range constraints; fractional and boundary cases were tested on the latest fresh branch. Separate application-layer validation is still required. Snapshot tie status and full equality with scoring revisions need further review; historical protection, lifecycle enforcement and concurrency must be reviewed under adversarial tests. Do not use for real data or shared access.

## Fresh reproduction and targeted checks

On 3 December 2026, draft 001–003 were applied to a fresh isolated branch `ticket-03-final-repro` initially containing zero user tables. The transactional regression passed and rolled back its fixtures, including rejection of 0, 6, 1.5 and a cross-assessment score. Two decision attempts using the same assessment revision were submitted concurrently through the connector: one succeeded and one returned a generic error; the database showed one current decision and one recorded decision. Connector scheduling and generic errors do not prove overlapping database sessions or the precise error cause. A controlled two-session test remains required.

The earlier attempt to alter score types in place on a separate disposable branch returned a generic INVALID_ARGUMENT; the revised schema was instead applied from scratch. Test branches `ticket-03-schema-test`, `ticket-03-repro-test`, and `ticket-03-final-repro` remain present and need a cleanup decision. These are test branches and contain fictional fixtures only where inserted; lifecycle permissions and real-data access remain unimplemented.
