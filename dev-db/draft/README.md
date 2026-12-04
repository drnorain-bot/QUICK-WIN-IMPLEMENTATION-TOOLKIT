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

## Superseded score issue

Testing found that a decision could be re-confirmed against an older score revision and incorrectly clear the review flag. Draft 004 adds a score sequence and checks that the referenced score is the latest recorded version. In a fictional test on the isolated final-reproduction branch, an older score was rejected, the newer score was accepted, and prior decision records remained. The transactional regression was updated and passed on that branch. Draft 001–004 was subsequently reproduced on the fresh `ticket-03-recheck-004` branch, initially containing zero user tables, and the transactional regression passed.

The score-sequence approach, direct database access bypasses, snapshot tie values, permissions and true concurrent transactions require independent technical review. Database owners or privileged roles can bypass protections; the draft does not provide authentication or assessment-specific authorisation. No production use is supported.

## Remaining technical review

The fresh reproduction passed the scripted tests. It does not prove real overlapping-session behaviour, security against direct-write access, or validity of manually provided tie-state values. The latest-score sequence under concurrent inserts requires special review: sequence allocation order is not necessarily transaction commit order. Ensure schema permissions enforce the intended update path and test actual simultaneous sessions before shared use. Reviewer and governance validation remains outstanding. The additional test branch `ticket-03-recheck-004` remains active and must be included in the cleanup decision.

## Review response in progress

An AI-assisted review identified high-priority correctness and security gaps. Draft 005 computes a decision's tie status, total, tied issue IDs and contextual snapshot at decision time, and checks decision action against the prior current selection. A fictional tie/action regression passed. When any active issue lacks complete scoring, tie status is unknown rather than claiming a definitive tie result. The caller-supplied p_tie argument remains only for signature compatibility and is ignored by the function.

Draft 006 increments revision and flags the current decision for review on new issues, any issue edit, scores and perspectives; it rejects score revisions with all five fields empty. The 010 and 011 transactional tests passed after draft 006 was applied on the existing isolated recheck branch. Full clean reproduction 001–006, all boundary/action/status cases and controlled overlapping-session tests remain outstanding.

Crucially these changes do not satisfy the review in full: issue, score and perspective writes lack expected-revision checks; direct table writes can bypass the intended workflow; completed-assessment restrictions and verified identity/permissions are incomplete. Tie/snapshot computation and action semantics need adversarial independent technical review. These drafts are not fit for shared or real-data use. Do not treat this partial response as approval to merge.

## Revision-checked writes: draft 007

Draft 007 adds prototype functions to add and edit an issue, add a score and add a perspective while locking the assessment and checking its expected revision. The transactional test 012 passed on the existing isolated test branch: an issue edit advanced the revision, a score using the old revision was rejected, and current-revision score and perspective writes advanced the revision. Test fixtures were rolled back.

This is a limited single-session check, not proof of safe concurrent editing. The functions do not implement perspective editing/deletion, issue archival, status transitions, full audit, identity, access controls or browser-side preservation of unsaved work. Direct table writes can still bypass these functions and must be restricted in a separately reviewed permission design. Function executions and database roles must not be exposed to untrusted users. Do not treat draft functions as a complete or secure shared backend.

The complete 001–007 migration sequence was subsequently applied on the fresh `ticket-03-clean-verification` branch, initially containing zero user tables; scripts 010–012 passed with fixtures rolled back. Controlled overlapping-session tests, full acceptance coverage, technical review and stakeholder/methodology validation remain open. The prior AI review and project owner approvals do not replace human technical or hospital-user validation.

## Latest test and scope clarification

A test with one fictional issue-edit transaction holding a delay and a second attempt using the same revision yielded one accepted write, one generic connector error, and no observed waiting session in the monitoring query. Therefore lock overlap and the precise rejection reason were not verified; a controlled two-session test remains necessary.

A GitHub Actions workflow was added to apply draft 001–007 and run regression scripts 010–012 using a disposable local PostgreSQL service and fictional test credentials. Its first run has not yet been observed; do not report it as passed without checking GitHub Actions.

Ticket 03 is limited to a reviewable test schema, reproducible database checks and documented boundaries. Production identity, facility-specific authorisation, real-user access and browser conflict handling belong to subsequent work, but a design that permits direct bypass must not be described as safe for shared use. Human technical review, methodology validation and the test-environment retirement decision remain outstanding.

## Clean verification — 3 December 2026

Applied 001–007 in order on `ticket-03-clean-verification`; 010, 011 and 012 each passed in rollback transactions. This demonstrates reproduction on an isolated Neon PostgreSQL 18 branch, not access control or a production deployment.

A further two-request issue-edit experiment held the first request open with a 15-second delay. One returned success and the other a generic connector error. Monitoring observed no waiting lock, so the test does not establish simultaneous sessions or the precise cause of rejection. A controlled two-session test remains open. The branch contains fictional concurrency fixtures and remains active pending an explicit cleanup decision.
