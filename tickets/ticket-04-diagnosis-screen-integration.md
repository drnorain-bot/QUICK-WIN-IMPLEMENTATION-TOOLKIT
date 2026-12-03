# Ticket 04: Connect diagnosis and prioritisation screens to a test backend

**Status:** Draft; design and implementation dependencies outstanding.
**Dependencies:** Ticket 00 shared-access design; Ticket 02 data design; Ticket 03 database schema and safeguards. Ticket 03 remains a draft.
**User story:** As a hospital improvement team member exploring a fictional example, I want to record and reopen an assessment with multiple issues and team perspectives, so I can follow the prototype's diagnosis and prioritisation process.

## Scope

Design and implement a small server-mediated, fictional-data-only vertical slice for creating, saving, reopening and updating assessments through diagnosis and prioritisation. Keep assessment data and database credentials on the server; the browser must never connect directly to Neon.

- Select a fictional facility and create a service-specific assessment. One facility may have multiple assessments.
- Add multiple candidate issues with observations, suspected/confirmed cause status and structural constraints.
- Record separate optional patient and staff summary perspectives, evidence availability and sources, using fictional non-identifiable text only.
- Enter the five selected prototype criteria as integers 1–5 or unknown. Display a total only when all five are complete; show ties and evidence gaps. Never automatically choose a priority.
- Record one current team priority, rationale and decision history. On a stale save, preserve unsaved input and give a clear recovery path.
- Reopen the saved assessment and confirm its issue, scoring, perspective and decision context persist. Provide clear loading, saved, unsaved and failure states.

## Safety and dependencies

The existing browser-local demonstration remains available. This ticket must not turn unfinished schema safeguards into a public shared service. Before deploying any connected route or enabling access by more than an isolated developer/test user, obtain technical review and implement and test appropriate server-side authentication and assessment-scoped authorisation, least-privilege database access, safe environment separation and error handling. Define and test protections against unauthorised reads and writes and direct database bypass. If those protections are not ready, limit work to local or isolated server-side development and keep connected routes unavailable to external users.

Ticket 03 has unresolved concurrency, direct-write, lifecycle and review items. Record the exact tested database revision and resolve relevant dependencies before integrating against it. The five-criterion method is illustrative and still requires stakeholder validation, including the evidence-strength weighting. No real patient or sensitive hospital data.

## Out of scope

Real patient records, formal pilot approval, real-time co-editing, hospital-system integrations, quick-win matching, readiness, implementation, evaluation and production use. Ticket 04 does not itself complete clinical, methodology or user validation.

## Acceptance tests

- [ ] A fictional facility can have two independent assessments; each can have several issues.
- [ ] Patient and staff perspectives can be entered separately, and missing feedback remains an evidence gap.
- [ ] Scores 1 and 5 are accepted; 0, 6, fractional and malformed inputs are rejected on the server. A missing score produces no complete total.
- [ ] Ties remain visible, users select the priority, and the reason and correct assessment linkage are retained.
- [ ] Save, reload and reopen a fictional assessment with its issues, perspectives, scores and decision unchanged.
- [ ] Show a safe, clear error on validation, save or connection failure; retain unsaved input where feasible and do not expose credentials.
- [ ] Detect a stale update without overwriting another user's newer work; preserve unsaved input for review. Verify with genuinely overlapping sessions before team use.
- [ ] Before any shared or externally accessible connected route, test unauthenticated and unauthorised access, assessment isolation and direct-write restrictions.
- [ ] Verify the full browser → server → test database → response flow and a failure path; record the source commit, environment and results. Do not infer success from deployment status alone.
- [ ] Record human technical review, hospital-user feedback, methodology limitations and remaining validation work. Do not present this as hospital-pilot approval.

## Approach and decisions

Inventory the existing screens and browser-local logic first; identify one source of truth before changing the UI. Specify the minimum server contracts and validation, use the reviewed Ticket 03 migration and a designated test environment, then implement and test one vertical slice. Decide how existing browser-local drafts and fictional examples are handled without silently losing data. Any migration or deployment outside the approved test environment requires a separate reviewed decision.
