# Ticket 02: Facility assessment, diagnosis and prioritisation data design

**Status:** Draft for project owner and stakeholder review; no implementation authorised by this draft.
**Depends on:** Ticket 00 stakeholder and technical review; Ticket 01 development connection.
**Phase:** Preparation for a possible shared team system; fictional data only.

## Problem and outcome

A hospital team needs to record multiple candidate issues before prioritising them. A facility may run several assessments across service areas or at different times. Design the smallest coherent data model for these stages, preserving team judgement and avoiding premature assumptions about scoring.

## User story

As a hospital improvement coordinator, I want an assessment to contain multiple issues with evidence and prioritisation scores, so the team can compare them and record its choice and rationale.

## Proposed conceptual model

- **Facility:** stable identifier, fictional name and facility type.
- **Assessment:** identifier, facility reference, title, service area, assessment date or period and draft/status. One facility has many assessments.
- **Issue:** identifier, assessment reference, description, journey/service context, observations, suspected or confirmed causes, modifiable factors, constraints and evidence notes. One assessment has many issues.
- **Prioritisation:** issue-specific criteria, score and supporting rationale/evidence, with a versioned criteria set. Unknown is distinct from zero. Derive totals only when the selected method's required scores are complete.
- **Priority decision:** assessment reference, selected issue, reason, decision date and deciding team/role. Record a reason when the team chooses differently from an automatic ranking. Never select automatically.
- Evidence may initially be a text reference or note; do not upload files or sensitive data in this ticket.

A decision may reference only an issue within the same assessment. Multiple assessments at one facility remain independent. Define ties, missing scores, edit history and changed scores before implementation.

## Prioritisation method selected for the MVP

Dr Norain selected the earlier prototype's five equally weighted criteria: frequency, contribution to delay/waste, patient impact, staff impact, and evidence strength. Score each criterion from 1 (low) to 5 (high); when all five scores are available, sum them for a total out of 25. Higher totals indicate stronger priority for team discussion, not an automatic decision. Scores and method remain illustrative and require stakeholder validation.

The current simulation workbook instead uses four different criteria (impact, frequency, safety concern and equity concern) and a normalised score out of 100. Do not convert or treat those workbook scores as five-criterion scores. The Diagnosis_Priority sheet now contains fresh fictional five-criterion scores. The earlier four-criterion scores remain on the Issues sheet; the methods and derived outputs must not be confused. All new scores require expert review. Document tie handling, method versioning and evidence-quality implications with stakeholders. Do not calculate a complete total or force a rank for incomplete scoring.

## Scenario checks from Hospital_Simulation_Prototype_Data.xlsx

Dr Norain selected H-A as the fictional state referral hospital, H-B as the fictional specialist hospital, and H-C as the fictional district hospital. The workbook Summary and Facilities sheets now label H-B as a specialist hospital. Its existing capacity and service assumptions have not yet been validated for that classification.

- H-A: specialist clinic crowding, discharge delays, full beds, ED crowding and staffing constraints.
- H-B: several issues including OT capacity, parking, pharmacy storage, discharge and ED crowding.
- H-C: CT referral/transport delays and ED crowding; record external CT capacity and staffing as structural constraints.

All scenarios are fictional. Scores are illustrative, not national standards or proof of outcomes.

## Scope and delivery stages

1. Produce a reviewable conceptual model, field definitions, constraints and examples; seek owner, hospital-user and technical feedback.
2. Review the selected prioritisation method and apply the agreed facility taxonomy. Keep patient-identifiable and sensitive hospital information out of development.
3. Only after design review and required approvals, propose version-controlled schema/migrations and exercise them on a fresh isolated test branch using fictional data and appropriately scoped credentials.
4. Verify, document and seek review before merging. A schema alone provides neither login, team sharing nor authorisation.

No production migration, deployment, real patient data, patient records, external integrations, quick-win matching, readiness, implementation or evaluation features are included. Authentication, assessment-specific permissions, audit, concurrency, backup and recovery require separate design and tickets; no shared live data until those safeguards are agreed and implemented.

## Acceptance criteria

- [ ] Design explains one facility to many assessments and one assessment to many issues.
- [ ] Three fictional scenarios each contain multiple distinct issues; workbook facility types and the specialist category are explicitly reconciled.
- [ ] Scores and evidence attach to the correct issue and assessment; missing scores are not zero, and complete scores are range-validated under the agreed method.
- [ ] Team decision, reason and same-assessment issue relationship are represented; tie and incomplete-score handling are agreed.
- [ ] Calculation method and version are documented and validated by appropriate stakeholders; no automated approval or selection.
- [ ] If implementation is authorised, migration is reproducible on an isolated test database and tested for valid input, invalid scores, cross-assessment references and multiple assessments.
- [ ] Data classification, access boundaries and no-real-data restriction are clear; no user-facing shared access is claimed.
- [ ] Owner and technical review, results, unresolved questions and test environment lifecycle are documented.

## Open decisions

1. How should ties, missing values, evidence-strength interpretation and method revisions be handled?
2. Which specialist services and capacity assumptions are appropriate for fictional H-B, and where does the workbook need updating?
3. When is an assessment considered complete, who records a decision, and can it be changed?
4. What fields are required, what evidence is appropriate, and what data is prohibited?
5. When will Ticket 00 stakeholder and technical reviews be completed and who will review the model?
6. What are the retention, access-control, conflict, audit and backup requirements before shared use?
7. Who owns the isolated test environment, how long will it be kept, and how will its credentials be retired?

## Worked data-design examples (fictional; no scores inferred)

| Facility | Assessment | Candidate issues | Design check |
|---|---|---|---|
| H-A, state referral | Patient flow | Clinic crowding; discharge delay; full beds; ED crowding; staffing | Multiple issues in one assessment; later assessments can share the same facility. |
| H-B, specialist | Hospital operations | Clinic crowding; OT delays; pharmacy storage; parking; staffing | Multiple services and constraints can be described; the specialist scope, 350-bed assumption and staffing need stakeholder review. |
| H-C, district | Diagnostic and emergency flow | CT referral/transport delay; ED crowding | Multiple issues can share an assessment; off-site CT access is a constraint. |

Five-criterion scores cannot be derived directly from the workbook's four-criterion scores. New fictional scores have been supplied for demonstration and require expert review. These examples test the model, not make priority recommendations.

## Proposed scoring rules for review

- Each issue has five scores, each an integer from 1–5 or unknown. An absent score is not zero.
- Calculate a total (5–25) only when all five scores are present. Equal totals remain tied; the team documents its choice. Comparisons with incomplete issues are labelled incomplete.
- The team selects an issue and records its rationale. When scores or a selection change, flag affected decisions for review; the history mechanism remains to be designed.
- The scoring method is illustrative and awaits stakeholder validation. Evidence strength is distinct from severity; a lack of evidence does not prove an issue is unimportant.

## Owner-approved fictional scenario and data design

The project owner approved the revised fictional scenarios: H-A state hospital (700 operational beds), H-B specialist hospital (350), and H-C district hospital (150). Approval supports prototype design and testing; it does not validate these as real hospital norms or approve a hospital pilot. The owner selected five equally weighted prioritisation criteria. Hospital B's staffing, service mix, operating-theatre assumptions and illustrative pilot outcomes remain subject to expert validation.

### Conceptual relationships

1. A facility has one or more assessments. Each assessment belongs to exactly one facility.
2. An assessment has zero or more candidate issues. Each issue belongs to exactly one assessment.
3. Each issue may have one score per criterion in a named scoring-method version. Scores are integers 1–5 or missing. Record supporting evidence and its limitations separately.
4. An assessment's priority decision may identify an issue belonging to that same assessment and record the team's rationale, decision date and responsible role. A decision may be absent until the team makes it.
5. An issue with all five scores has an illustrative sum between 5 and 25. Incomplete issues have no total; equal totals are ties. The team may select a lower-scoring issue with a documented reason.

### Prototype acceptance examples

- Create two assessments for H-A (outpatient and emergency) and confirm their issues are independent.
- Add multiple issues for each of H-A, H-B and H-C. Use fictional descriptions and no patient-identifiable data.
- Enter scores 5, 5, 5, 4 and 4 for one issue; its total is 23. Remove one score and the total becomes unavailable, not 19 or zero.
- Reject scores 0, 6 and non-integer inputs; present a meaningful validation message.
- Preserve tied totals without inventing a unique winner, and record a team's rationale for choosing a different issue.
- Prevent selecting an issue from another assessment; retain decision context for later review if inputs change.

### Outstanding design and governance decisions

Tie-handling presentation, decision history, permission model, assessment lifecycle, method validation and how to reconcile or phase out legacy four-criterion outputs remain open. No schema, access control or backend has been implemented by this ticket. Expert and technical review and an isolated test environment remain required before implementation or real hospital use.

## Current priority and history — owner-agreed approach

Each assessment has at most one current priority decision. The team may revise its selection, and previous decisions must remain available with the previously selected issue, rationale, decision time and responsible identity or role when available. An assessment can exist without a priority decision. The current choice must reference an issue in the same assessment. This records the team's choice, not institutional approval.

The history and current-selection update should be saved atomically, with concurrent changes detected rather than silently overwritten. Do not assume a full audit trail, retention policy, or identity verification from this conceptual record; these remain part of Ticket 00's outstanding security and governance work.

### Review scenarios

- Record an initial priority and rationale for an assessment; another assessment for the same hospital remains unaffected.
- Change the priority and provide a reason; the new choice is current and the old choice remains visible in history.
- Reject a choice pointing to another assessment's issue and reject a second simultaneous current decision.
- Do not overwrite a newer decision with a stale concurrent change; preserve the user's unsaved entry for review.
- Present incomplete scoring and ties without an automatic winner; retain the team's rationale.

These are design acceptance scenarios, not tests already executed. Authorisation and human review remain outstanding before a shared system is used.

## Patient and staff perspectives — owner-agreed approach

Capture patient and staff perspectives at diagnosis for each candidate issue. These are optional summaries of themes, linked to the same issue and assessment, not identifiable patient records or full transcripts. Record the perspective (patient or staff), the summary, the source or collection method where known (for example, observation, survey or staff discussion), and evidence availability (available, partial or not yet collected). Patient and staff inputs are separate: either may be missing, and missing feedback is an evidence gap rather than evidence of no impact. Use fictional or non-sensitive examples during development.

During prioritisation, teams can use the summaries alongside other evidence to inform patient-impact and staff-impact scores, recording how scores were reached and where evidence is limited. The toolkit does not infer scores automatically from feedback or substitute staff views for patient views. Summarised inputs do not establish representative findings or causation.

Evaluation is a later module: design follow-up patient and staff feedback, comparable measures and unintended effects in a separate ticket. Do not imply that evaluation collection or a shared-user interface is implemented by Ticket 02.

### Acceptance examples for perspectives

- Record distinct fictional patient and staff themes for one issue, each with a source and availability; verify they stay attached to the correct issue and assessment.
- Leave one perspective not collected; display the gap without converting it to no impact or fabricating a score.
- Document how the team used available feedback in the relevant impact scores and retain any uncertainty.
- Do not require or store names, identifiable patient details, full transcripts or sensitive hospital information in prototype examples.

Retention, consent, participant selection, safeguarding, confidentiality, access and appropriate governance for any future real feedback require separate stakeholder and organisational review before collection or use.
