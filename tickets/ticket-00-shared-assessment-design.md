# Ticket 00: Design the shared assessment workflow

**Status:** Design approach approved by project owner; stakeholder and technical validation pending  
**Phase:** Future team-based version; design only  
**References:** [Project brief](../brief.md) · [System architecture](../architecture.md)

## Problem and goal

The Phase 1 prototype stores one assessment in one browser. A hospital improvement team needs a way for authorised members to contribute to and review the same assessment across sessions and devices. Design a small, understandable shared workflow before choosing or implementing a database, identity provider or server.

**User story:** As an assessment coordinator, I want authorised team members to contribute to one shared assessment, so that the team can document its evidence, implementation and decision in a single record.

The design supports team judgement. Recording a decision does not constitute formal institutional approval.

## Scope and outputs

Produce a reviewable workflow, role and permission model, conceptual data model, conflict and recovery approach, security and access boundaries, and a list of decisions for hospital and technical stakeholders. Use fictional or non-sensitive information.

No login, database, API, deployment, production migration, automated decisions, AI recommendations, real-time co-editing, notifications, or institutional approval feature is built by this ticket. The Phase 1 prototype remains independently usable.

## Proposed team workflow

1. An authorised coordinator creates a shared assessment, identifies its service area and is assigned responsibility for coordination.
2. The coordinator requests or assigns access for identified contributors and a reviewer through an approved future access process. Identity verification, provisioning and invitations remain to be designed.
3. Contributors document observations, candidate bottlenecks, prioritisation, initiative options, readiness, pilot plan and evaluation. The team agrees its working responsibilities locally.
4. The coordinator records the team's decision, rationale, limitations and any relevant conditions after team discussion.
5. An authorised reviewer reads the assessment and summary. The initial proposal is read-only; feedback and formal approval occur outside the system until requirements are agreed.
6. Team members may revisit and revise earlier stages. Earlier changes must not silently overwrite later work; users should be prompted to review potentially affected decisions.

The system must support missing information and clearly mark suspected causes, illustrative scores and unvalidated criteria. A shared record is not evidence that an initiative is effective or ready for scale-up.

## Proposed roles and permission boundaries

These are a starting proposal, subject to hospital governance and technical validation.

| Action | Coordinator | Assigned contributor | Assigned reviewer | Unauthorised user |
|---|---|---|---|---|
| Create an assessment | Yes, where creation is permitted | Not in initial proposal | No | No |
| Read assigned assessment and summary | Yes | Yes | Yes | No |
| Edit assessment content | Yes | Yes | No | No |
| Record team decision and rationale | Yes | No; may contribute evidence and recommendations | No | No |
| Manage assessment membership | Yes, within approved assignment rules | No | No | No |
| Give formal institutional approval | Outside the system | Outside the system | Outside the system | No |

Access is assessment-specific and must be enforced on the server for every read and write. Being signed in alone is insufficient. Deny access by default. Role assignment, membership revocation, coordinator replacement and emergency recovery require further governance design.

## Conceptual assessment data

Each assessment needs a stable identity and links to its authorised members. Conceptual information groups are:

| Group | Examples |
|---|---|
| Assessment | Title, hospital/unit, coordinator, status and timestamps. |
| Journey and bottlenecks | Journey steps, observations, evidence sources, affected groups and multiple candidate bottlenecks. |
| Priority and causes | Selected bottleneck, criteria and rationale, suspected versus confirmed causes, constraints and evidence gaps. |
| Initiative | Relevant options, relevance rationale, illustrative comparison and team selection. |
| Readiness | Domain findings, evidence, gaps, risks and actions. |
| Implementation | Pilot scope, owners, actions, timeline, baseline, targets and measurement methods. |
| Evaluation and decision | Follow-up, data sources, feedback, lessons, limitations, team decision and rationale. |
| Membership and change history | Assessment-specific access and proportionate records of consequential changes. |

This is a conceptual model, not an approved database schema. Unknown or not-yet-measured values must stay distinct from zero and demonstrated results. Scores and decision criteria require stakeholder validation.

## Concurrent changes and history

Use an initial **save-conflict warning** design, not live co-editing:

1. The user opens an assessment at a known saved version.
2. The server checks the saved version atomically when receiving an authorised update.
3. If another user has saved a newer version, the server rejects the stale update without overwriting the newer data.
4. The interface retains the user's unsaved input, explains the conflict and offers a way to review or copy it before reloading; automatic merging is not assumed.
5. Test both a successful save and a conflict. Define usability details during implementation.

Propose a proportionate audit trail showing who changed key assessment decisions and membership, when, and what changed or a reference to a prior version. Agree scope, access, retention, privacy, correction and recovery requirements before implementation; an audit trail alone is not a backup.

## Security, storage and operational boundaries

- Authorise each request server-side using the verified identity and the specific assessment's membership and role.
- Validate incoming data on the server and return useful, non-sensitive errors.
- Keep credentials and secrets out of source code, browser code, logs and GitHub.
- Use fictional or non-sensitive data for development and testing. Real patient-identifiable or sensitive hospital data requires appropriate authorisation and safeguards before any use.
- Establish environment separation, restricted access, backup, restore testing, retention and incident responsibilities before a pilot.
- Record meaningful failures without logging assessment content or personal data unnecessarily.
- Select authentication provider, database, hosting region, data classification and organisational approvals only after requirements are agreed; no vendor choice is approved here.

## Scenarios to validate with stakeholders

1. A coordinator creates one fictional assessment and grants a contributor access.
2. The contributor records two bottlenecks; the coordinator chooses one with a rationale.
3. The team records an initiative, readiness gaps, pilot plan and measures.
4. A reviewer can view the summary but cannot modify content.
5. A signed-in person who is not a member cannot read or change the assessment.
6. Two contributors edit the same saved version; the second save is rejected as stale, and unsaved input is retained for review.
7. A coordinator records a team decision without presenting it as formal approval.
8. Follow-up remains unknown until entered; no automatic scale-up decision is made.

These are proposed acceptance scenarios for subsequent implementation, not tests already passed.

## Definition of done

- [ ] The workflow and proposed role/action matrix are understandable to a hospital team.
- [ ] The conceptual data groups and links across the six modules are documented.
- [ ] Assessment-specific server-side access rules and unauthorised access are addressed.
- [ ] Conflict handling and preservation of unsaved work are described.
- [ ] Change history, backup and recovery are distinguished and their open requirements recorded.
- [ ] The illustrative-data boundary and pilot governance questions are documented.
- [ ] Stakeholder feedback and outstanding decisions are recorded.
- [ ] The design is reviewed against the brief and architecture before implementation tickets begin.

## Open decisions and owners to identify

- Who can create assessments, grant or remove access, and replace a coordinator?
- How are identities verified and members provisioned, and can external partners participate?
- Who may record the final team decision, and is in-system review or approval ever required?
- Which fields and records are sensitive; what storage location, retention, audit access and backup requirements apply?
- What level of version history and conflict-resolution support is proportionate?
- How should earlier-stage changes affect downstream records?
- Which authentication and database services meet the eventual organisational, cost and operational requirements?
- Which hospital, subject-matter, IT, privacy, security and governance stakeholders must review the design?
- How will shared-access validation relate to the continuing Phase 1 browser-local prototype?

## Dependencies and next steps

Complete Phase 1 stabilisation and browser journey testing. Review this design with prospective hospital users and appropriate technical and governance stakeholders. Then break implementation into small, testable tickets for environment setup, schema, identity and permissions, assessment persistence, conflict handling, and end-to-end security and recovery verification. The sequence and number of tickets remain subject to the reviewed requirements.
