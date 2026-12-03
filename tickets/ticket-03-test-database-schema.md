# Ticket 03: Test database structure for diagnosis and prioritisation

**Status:** Draft; implementation prerequisites outstanding.
**Dependencies:** Ticket 02 field definitions and methodology review; Ticket 00 technical and stakeholder requirements; Ticket 01 test-connection lessons.
**User story:** As a toolkit development team, we need a small, testable database structure for fictional hospital assessments so later work can persist and protect shared assessments.

## Scope

Develop a version-controlled PostgreSQL schema and migration for an isolated test database covering facilities, assessments, issues, patient and staff perspective summaries, score revisions, and priority decision history. Test with fictional data for three facilities (700, 350 and 150 beds) and multiple issues; one hospital must have multiple assessments.

The owner's five-criterion method is the prototype assumption, not a validated KKM standard. The effect of evidence strength on totals is flagged in Ticket 02 and requires stakeholder review; record the outcome before treating the method as final. Do not silently convert the workbook's older four-criterion scores.

## Prerequisites before implementing schema

- Record results of hospital-user and technical reviews, unresolved Ticket 02 field decisions and the evidence-strength methodology review. The project owner reported reviewers had reviewed the design; their feedback and scope have not yet been documented.
- Resolve assessment lifecycle, issue archival, score and decision snapshot details, and the minimum fields and data types needed by this ticket. Do not assume proposed fields are validated.
- Identify an isolated test branch and least-privilege migration and test credentials; confirm no production target, secrets in source, real patient information or sensitive hospital data. Document owner, access and retirement. Do not use the read-only Ticket 01 login for migrations.

## Functional requirements

- One facility can have multiple assessments; each issue belongs to exactly one assessment and may be archived without losing decision history.
- Record multiple separate patient and staff perspective summaries per issue, source and evidence availability. In development, use fictional, non-identifiable text only; absence does not mean no impact.
- Store versioned scoring revisions using five whole-number scores from 1 to 5 or unknown. A total is available only for complete scores; preserve ties and prior revisions.
- Permit no current priority or one current issue in the same assessment, with team rationale and immutable historical snapshots of issue description, scores, method, total if complete and decision context. Record changes, clearing and reconfirmation.
- Define an atomic approach to updating decision history and rejecting stale changes. A database schema alone cannot retain browser input; that UI and API behaviour belongs to later work.
- Use constraints and referential integrity where appropriate. Evaluate composite keys and a partial unique index with a human technical reviewer. Keep constraints compatible with historical snapshots and archived issues.

## Verification

- [ ] Apply migrations to a newly provisioned isolated test database and reproduce from an empty test database.
- [ ] Verify facilities with multiple assessments and assessments with multiple issues using fictional examples.
- [ ] Verify separate patient and staff perspectives; missing feedback remains unknown.
- [ ] Check score boundaries (1, 5, invalid 0, 6, fractional) and missing scores; five example scores 5, 5, 5, 4, 4 total 23 under the selected method. Define tests at the appropriate database or application layer.
- [ ] Verify ties, same-assessment selection, no more than one current choice, decision clear/reconfirm and retained historical snapshots after score changes.
- [ ] Exercise an atomic update and stale-write rejection in an appropriate integration test. State which concurrency and input-preservation checks need a later API/UI.
- [ ] Check migration and fixture failures do not expose secrets; record environment, commands and results without connection strings.
- [ ] Obtain technical review; record hospital-user and stakeholder feedback, methodology and outstanding governance limits before any future pilot.

## Out of scope

No real hospital or patient data, production migration, public endpoints, Vercel deployment, frontend integration, identity provider, role-based shared access, data-import automation, quick-win matching, readiness, implementation or evaluation. Database design alone does not make team sharing or clinical use safe. Auth, assessment-scoped authorisation, retention, backup, restore, audit, incident response and pilot approvals require separate work.

## Definition of done

Approved design decisions are traceable; isolated migrations and meaningful tests pass; findings are reviewed and documented; the development environment has an owner and a retirement plan. Do not report the prototype as validated or production ready.

## Human review recorded by project owner

On 3 December 2026, the project owner recorded feedback attributed to Dr Rohaizan bin Abdul Kadir Jailani in PR #3. The comment states that the data was placed in the appropriate cells and columns and that the design was approved with changes after prototyping. The owner subsequently clarified that this means the design should be reviewed again after use at the pilot stage because changes may be needed; no specific immediate changes were provided in that clarification. This is a project-owner report of feedback, not a formal GitHub approval by the reviewer. The exact revision and detailed scope reviewed are not recorded.

Record future pilot-stage feedback and any changes separately. A review after pilot use does not itself authorise a pilot or resolve the outstanding simultaneous-edit, database-access and technical testing gaps. Fictional-data prototype testing and any future pilot remain subject to appropriate safeguards and approvals.

## Automated check result

GitHub Actions run 47018738064 completed successfully for commit `2590f194f9cdb95231627f2b708e16b5b9c2c98b`. The workflow applies draft scripts 001–007 and runs regression scripts 010–012 against a disposable PostgreSQL service with fictional test credentials. This is evidence for the scripted cases only; it does not establish controlled overlapping-session behaviour, direct-write protection or assessment-specific authorisation. Later commits require their own check.
