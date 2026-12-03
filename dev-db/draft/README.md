# Draft schema — not for use

This is a first implementation draft for review. It was applied only to the isolated `ticket-03-schema-test` branch for initial PostgreSQL checks; it is incomplete and not an approved migration. Do not use it for real data, production or shared access.

The draft has proposed relationships, score constraints, a nullable total view and same-assessment references. Further work must implement and test immutable decision/score history, snapshot accuracy, preventing movement/deletion of decided issues, atomic decision changes, lifecycle, stale updates and error handling. Database and application validation must reject fractional scores rather than relying on PostgreSQL casts alone.

Before migration, record Ticket 02 reviewer outcomes, confirm methodology and field decisions, prepare an isolated branch with an appropriately scoped role, and ensure its parent has no real or sensitive data. Create versioned migrations and meaningful database tests. No user authentication or authorisation is provided here.

## Initial isolated test

The draft was applied on the isolated test branch and populated with fictional examples on 3 December 2026. Three fictional facilities, four assessments, six issues, two perspectives and two score revisions were inserted. A complete score returned 23; a score with one missing criterion returned null. Attempts to insert a score of 6 and a cross-assessment priority returned connector errors; the connector reported only INVALID_ARGUMENT, so the specific constraints responsible remain unverified. These are exploratory checks, not a complete automated test suite. The branch contains fictional data and needs an owner and retirement plan.
