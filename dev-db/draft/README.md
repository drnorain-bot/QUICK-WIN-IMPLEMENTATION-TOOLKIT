# Draft schema — not for use

This is a first implementation draft for review. It has not been applied to a database or verified against PostgreSQL. Do not use it for real data, production or shared access.

The draft has proposed relationships, score constraints, a nullable total view and same-assessment references. Further work must implement and test immutable decision/score history, snapshot accuracy, preventing movement/deletion of decided issues, atomic decision changes, lifecycle, stale updates and error handling. Database and application validation must reject fractional scores rather than relying on PostgreSQL casts alone.

Before migration, record Ticket 02 reviewer outcomes, confirm methodology and field decisions, prepare an isolated branch with an appropriately scoped role, and ensure its parent has no real or sensitive data. Create versioned migrations and meaningful database tests. No user authentication or authorisation is provided here.
