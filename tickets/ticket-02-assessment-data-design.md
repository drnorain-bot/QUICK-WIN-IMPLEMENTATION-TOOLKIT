# Ticket 02: Assessment, diagnosis and prioritisation data design

**Status:** Draft; owner-selected workflow and criteria; scoring, stakeholder and technical validation outstanding. Design only.
**Depends on:** Ticket 00 stakeholder and technical review; Ticket 01 development connection.
**Purpose:** Prepare a reviewable design for a potential team-based system. No database, login, shared access or production deployment is implemented by this ticket.

## Problem and user story

A hospital improvement team needs to record multiple candidate issues, compare them transparently and document a priority. One hospital may conduct several assessments in different services or periods.

As an assessment coordinator, I want to document issues and evidence, compare them and record my team's choice, so the decision and its reasoning can be understood later.

## Scope and relationships

- **Facility:** stable identifier, fictional name, category and optional operational-bed count. Categories for the examples are state hospital, specialist hospital and district hospital. Category labels and real classifications require validation.
- **Assessment:** identifier, one facility, title, service area, start date, optional end date, status and one scoring-method version. One facility can have many assessments.
- **Issue:** identifier, exactly one assessment, short description, service/journey context, observations, causes and constraints. An assessment can contain many issues. Distinguish suspected from confirmed causes.
- **Perspectives:** zero or more patient or staff summary entries per issue, with source, collection method and evidence availability. Record patient and staff perspectives separately; a missing perspective is not evidence of no impact.
- **Scoring:** one team-agreed score per issue and criterion per scoring revision; retain prior score revisions. Record when the team agreed the scores, the responsible team or role, rationale and supporting evidence. Individual voting is out of scope.
- **Priority decision:** an assessment may have no current selection or one current selected issue belonging to that assessment. Keep previous decisions and their snapshots when the team changes, clears or re-confirms its choice. This is the team's decision, not formal institutional approval.

For prototype development, use fictional, non-sensitive data only. Team sharing requires separate authentication, assessment-specific authorisation, conflict handling, retention, backup and governance work under Ticket 00.

## Selected scoring method and validation

Dr Norain selected five equally weighted criteria, each scored as an integer 1–5: frequency, contribution to delay/waste, patient impact, staff impact and evidence strength. Sum to 5–25 only when all five scores are present. Missing is unknown, not zero. Equal totals remain tied; the team records its choice and rationale. Never automatically choose an issue.

**Draft anchors for stakeholder discussion; these are not validated standards:**

| Criterion | 1 — low | 3 — medium | 5 — high |
|---|---|---|---|
| Frequency | Rarely observed | Recurrent in the assessed service | Occurs routinely or very often |
| Delay / waste | Little observed delay or repeated work | Noticeable disruption or repetition | Major delay or repeated work |
| Patient impact | Limited reported impact | Noticeable effects on experience or access | Major effects on experience or access |
| Staff impact | Limited effect on staff work | Noticeable effect on workload or coordination | Major effect on workload or coordination |
| Evidence strength | Limited or uncorroborated evidence | Some supporting evidence with gaps | Strong, consistent evidence from suitable sources |

Scores 2 and 4 fall between the anchors. Define measurable thresholds and relevant safety and equity considerations with hospital stakeholders. Patient and staff input can inform the respective impact scores; it does not automatically determine them. Preserve evidence gaps.

**Methodological decision still requiring validation:** Equal weighting of evidence strength can lower the total for a severe but poorly documented issue. This was the owner's chosen prototype method, but the team must explicitly assess that consequence with stakeholders. Showing evidence as a separate confidence indicator is an alternative for review; do not change the approved method silently. A low evidence score must not be presented as proof of low impact.

The workbook's older Issues sheet uses four criteria and a score out of 100. Its five-criterion Diagnosis_Priority sheet uses newly constructed fictional scores. Do not convert or mix the methods. Each assessment uses one scoring-method version, and comparisons are only within that version.

## Decision and score history

When a decision is recorded, preserve a snapshot of the issue description, five scores (including missing values), total if complete, scoring-method version, tie/incomplete state, decision, rationale, time and responsible team/role. The snapshot reflects what was known at the decision, even if an issue or score later changes. Mark a decision for review when relevant inputs change; do not silently change its historic snapshot.

Proposed v1 behaviour: a team may clear a current priority, or re-confirm the same issue as a new recorded decision with a reason. A completed assessment is proposed to be read-only until explicitly reopened; reopening and permissions remain subject to stakeholder review. One current priority is the agreed initial scope; multiple simultaneous priorities require a later requirements decision.

Issues referenced by decisions should be archived instead of deleted and must not be moved to another assessment. Define correction and exceptional removal procedures before implementation. Save current-selection and history changes atomically. Detect stale concurrent edits; do not overwrite a newer decision, and retain the user's unsaved input for review.

Possible database enforcement for later technical review: a composite assessment-and-issue foreign key, a partial unique index for one current decision, and an assessment version for concurrency. These are proposals, not an implemented or fully validated schema.

## Patient and staff input and privacy

Record separate optional summary entries for patient and staff themes. Multiple summaries from different sources may be recorded for an issue. An explicit availability status can be available, partial or not yet collected; if not yet collected, no narrative is required. Define contradictions and exact validation during field review. Feedback at later evaluation will be designed in a later ticket.

Prototype text must contain no real names, identifiable patient details or raw interview transcripts. Staff and patient summaries can still identify people indirectly through a rare condition, location, role or date. Review text for re-identification and employment sensitivities before entry; in the prototype use fictional summaries only. Data classification, consent, retention, role-based access and review for real feedback require Ticket 00 governance decisions and organisational approval.

An issue is a problem the team can investigate; a constraint is a factor limiting possible action. The same topic can be both when described separately: e.g. staffing shortage as an issue, and the fixed funded-post ceiling as a constraint. Do not imply a quick win removes a fixed structural limit.

## Fictional scenarios

The owner approved H-A as a 700-bed state hospital, H-B as a 350-bed specialist hospital and H-C as a 150-bed district hospital. These figures and scores are constructed for testing, not KKM standards. H-A includes clinic crowding, discharge delay and ED pressure; H-B includes clinic/OT delays, staffing and storage; H-C includes CT referral/transport and ED crowding. Each has multiple issues and a team decision.

The scenario workbook is maintained separately in ChatGPT; it is not part of this repository. A reviewer should request the current workbook from the owner. H-B's service mix, staffing and simulated pilot results need expert validation.

## Acceptance criteria — design review

- [ ] Clearly document one facility to many assessments and one assessment to many issues.
- [ ] Confirm field definitions, required fields, lengths, allowed values, start/end dates, facility categories and optional bed count with stakeholders.
- [ ] Document five fixed criteria, illustrative anchors, consensus scoring, score revisions, method version, range, missing values and ties.
- [ ] Explicitly review the consequence of adding evidence strength to the total before database implementation.
- [ ] Represent multiple patient/staff summaries, sources and missing evidence; document privacy review and classification requirements.
- [ ] Record zero or one current priority, clear/re-confirm behaviour, immutable decision snapshots and same-assessment issue references.
- [ ] Describe archival, assessment immutability, history, atomic changes and stale-edit behaviour.
- [ ] Test design against all three fictional hospital scenarios and multiple assessments at one hospital.
- [ ] Specify future test cases for invalid scores, incomplete scores, ties, archived issues, changed scores, stale edits and cross-assessment references.
- [ ] Record hospital-user, technical and Ticket 00 governance feedback before implementation; identify any unresolved conditions.

## Out of scope and next steps

This ticket does not build schema or migration, APIs, login, team sharing, evaluation, real patient-data handling or deployment. Linking the same issue across assessments over time is a future requirement. Before schema implementation, complete field definitions and obtain appropriate technical and stakeholder review, including the evidence-strength decision. Any future migration must use an isolated test branch and fictional data.

## Change history

Initial conceptual design was expanded after owner discussion to include multiple assessments, five criteria, one current priority with history and patient/staff perspectives. An AI-assisted code/design review identified specification and history gaps; it did not replace a human or hospital-user review.

## Proposed field definitions for review

These are design proposals for a fictional-data prototype, not an implemented database schema or approved organisational data specification. Identifiers are stable generated UUIDs. Text limits below are provisional validation limits, not instructions to enter identifying information.

| Record | Field | Proposed type and validation | Required? |
|---|---|---|---|
| Facility | id | UUID | Yes |
| Facility | name | Text, 1–120 characters; fictional in development | Yes |
| Facility | type | State hospital; specialist hospital; district hospital; other | Yes |
| Facility | type detail | Text, up to 120 characters | Required if type is other |
| Facility | operational beds | Whole number greater than zero | Optional; unknown remains null |
| Assessment | id; facility id | UUIDs referencing one facility | Yes |
| Assessment | title; service area | Text, 1–120 characters each; service area is free text pending controlled vocabulary | Yes |
| Assessment | start date; end date | Dates; end date cannot precede start | Start required; end optional |
| Assessment | status | Draft, completed, reopened; lifecycle subject to governance review | Yes; draft initially |
| Assessment | method version; revision | Version identifier and non-negative integer for conflict checking | Yes |
| Issue | id; assessment id | UUIDs, immutable assessment association | Yes |
| Issue | title | Text, 1–160 characters | Yes |
| Issue | observations; cause and constraints | Text notes, up to 2,000 characters per field; cause status suspected, confirmed or unknown | Optional; confirm cause only with evidence |
| Issue | archived | Boolean; historical records retained | Yes; false initially |
| Score revision | issue id; method version | Identifier and the assessment's method version | Yes |
| Score revision | five criterion scores | Whole numbers 1–5 or null; all five needed for a total | Each may be unknown |
| Score revision | rationale; responsible team/role; recorded at | Text up to 2,000 characters; text up to 120 characters; timestamp | At least a responsible role and timestamp for a recorded scoring revision; rationale optional while draft |
| Perspective | issue id; type | UUID and patient or staff | Yes |
| Perspective | availability | Available, partial or not yet collected | Yes |
| Perspective | summary; source / method | Summarised text up to 2,000 characters; source text up to 500 characters | Summary required when available or partial; optional when not yet collected. Source may be unknown. |
| Decision | assessment id; issue id | UUIDs; issue must belong to same assessment; no issue when explicitly cleared | Assessment always required; issue required for selection or reconfirmation |
| Decision | action; rationale; responsible team/role; recorded at | Select, change, reconfirm or clear; rationale up to 2,000 characters; role up to 120; timestamp | Yes; non-empty rationale on a recorded action |
| Decision | snapshot | Issue description, score revision and method version, five scores, optional complete total, tie/incomplete state | Required when an issue is selected or reconfirmed; clear action retains prior decision through history |

### Field-design notes and safeguards

- Different sources may produce several patient and staff perspectives for one issue. An absent perspective and an explicit not-yet-collected entry are both possible; the presentation must not count absence as no impact.
- Proposed lifecycle: an assessment is initially draft; completion and explicit reopening are recorded. Who may complete or reopen it, reasons, and whether changes are permitted after completion require stakeholder approval before implementation.
- Score edits should create a new revision preserving the previous values, source/rationale where supplied, time and responsible role. The database and application design must avoid storing credentials or identifiable feedback. Identity and a full audit trail are separate requirements.
- Current-selection changes and decision history must be atomic; reject stale revisions without destroying the contributor's unsaved input. A selected issue must belong to the assessment, and a decided issue is archived rather than moved or deleted. Discuss exceptional corrections and retention with governance stakeholders.
- The five-criterion method remains owner-selected but unvalidated. In particular, review whether adding evidence strength can unfairly lower a serious issue with limited data; compare the current proposal with a separate confidence indicator before agreeing on implementation.
- Required fields, limits, vocabulary, data classification and review of potentially identifying narrative text are proposals requiring hospital-user and technical input; no claim of clinical, privacy or security approval is made.

### Additional design-review tests

1. Save two patient summaries from different sources and one staff summary under the same issue; verify their types and sources remain distinct.
2. Record not-yet-collected patient feedback with no summary; do not imply that patient impact is low or automatically populate a score.
3. Record a decision with five scores totalling 23, rescore the issue, and verify the previous decision still displays its original 23-point snapshot while the current decision is flagged for review.
4. Clear the current decision and confirm the previous decision remains in history; re-confirming an issue creates a new recorded action.
5. Reject an end date before the start date, an out-of-range score, a cross-assessment issue reference and a stale concurrent save without silently discarding a user's input.
6. Check assessment completion and reopening with authorised user roles once governance and permissions are agreed; do not assume those roles already exist.
