# Ticket 04: Browser-local diagnosis perspectives

**Current PR scope:** Screen mapping and optional browser-local patient and staff perspective fields only. The server-connected work described below is a future proposal, outside this PR and dependent on resolving Ticket 03. Do not treat it as completed or authorised by merging this change.

**Review status:** An AI-assisted code review identified missing browser persistence tests, privacy guidance, display of perspectives during prioritisation, and ambiguous availability mappings. Human technical review and browser verification remain outstanding. The focused renderer test does not prove edit/save/reload compatibility. Review feedback should be addressed before merge.

**Follow-up:** Display patient and staff perspectives during prioritisation, agree stable availability codes and validation, and separately plan backend integration, authentication and local-draft handling after Ticket 03 safeguards are resolved.

## Future server integration proposal (outside this PR)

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

## 4A screen-to-data review

The main-branch bundled index.html was reviewed by reading its source. This is not a live-browser or deployment test. Individual screen files and bundled screen code coexist; establish the source of truth and a repeatable build before editing.

| Capability | Current prototype | Gap against proposed data model |
|---|---|---|
| Assessment | Title, free-text hospital, unit, lead and concern; one local browser record | Facility selection, assessment dates and multiple saved assessments need UI and server work. Lead and concern have no explicit fields in the current draft schema. |
| Journey | Multiple steps with observation and evidence | No journey-step table in the draft schema. Preserve existing browser data and design storage before claiming a complete connected journey. |
| Issues | Multiple bottlenecks, names and effects | Add structured issue observations, cause status and constraints. Per-issue effects need an agreed storage field. |
| Perspectives | Combined effects text | Add separate optional patient and staff summaries, sources and evidence availability per issue; missing feedback is not no impact. |
| Scores | Five inputs, validation and complete total | Keep server-side validation and method version; incomplete scores stay unknown. |
| Selection | Name-based priority and rationale | Use stable issue IDs, retain history and guard against duplicate names or renames silently changing a selection. |
| Saving | One browser-local assessment; loading blank/demo replaces it | Design save/reopen, failure and conflict handling. Preserve existing local draft and later-stage data; never silently overwrite or migrate. |

Selected-issue causes, evidence and unknowns are currently assessment-level text in the browser, while the draft model attaches issue-specific information. Agree on a safe mapping. Existing quick-win, readiness and later-stage data share the local object and must remain accessible.

Recommended order: (1) agree screen source and protect existing drafts, (2) resolve missing field and journey mappings and add separate patient/staff controls, (3) build an isolated server-side fictional-data save/reopen path with stable IDs and validated scores, (4) verify end-to-end and failure/conflict paths. Never expose database secrets in the browser. Do not make connected routes externally accessible or shared until authentication, assessment-scoped authorisation, database privileges and concurrency safeguards are implemented and tested.

- [x] Source-level screen-to-data mapping recorded.
- [ ] Owner, hospital-user and technical review of mapping.
- [ ] Current Vercel deployment and complete flow checked in a real browser.
- [ ] Source of truth, local-draft preservation and field mappings resolved before integration.

## Small prototype change: patient and staff perspectives

A draft branch change adds optional patient and staff summaries, sources and availability per bottleneck to the browser-local diagnosis screen. The previous effects field is retained, and older records need no forced migration. Both the individual screen file and bundled index.html are updated because no repeatable source-build process exists yet. This change does not connect to a database, enable shared use, validate methodology or introduce real feedback.

A focused Node test checks that an old bottleneck remains unchanged while the six new field paths render, and that the bundled screen matches its individual source. The test passed locally. A real-browser test of entry, reload, older localStorage records, blank state, missing availability and interactions remains outstanding, as does an independent review of the ticket and code. No production deployment or merge has been performed.

## Follow-up verification (draft)

Patient and staff summaries, sources and availability are displayed on Prioritise. A Node VM test exercises the actual input handler, browser-storage interface and reload with a hand-written older record, checks escaping and removes the first of three bottlenecks. Run `node --test tests/*.test.cjs`. Three tests passed locally. These simulated checks do not replace real Chrome/Edge, mobile, accessibility, save-failure or deployed-version tests; demo-record preservation and full screen bundle consistency remain unverified. Availability validation and mapping to the future backend remain outstanding.

Vercel project `quick_win1` is linked to this GitHub repository and produced preview deployments automatically for this branch; one such preview was ready at commit `a331c4b`. The exact effect of merging on its production domain still needs confirmation. Avoid treating the separate `quick-win-toolkit` project as the same deployment.
