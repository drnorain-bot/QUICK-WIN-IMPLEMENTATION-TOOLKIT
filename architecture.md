# Architecture: Smart & Sustainable Quick-Win Toolkit

**Status:** Draft for demonstration; methodology and rules require validation  
**Reference:** [brief.md](brief.md)

## Purpose and scope

A browser-based, guided demonstration helps hospital teams identify bottlenecks, choose and test an initiative, evaluate results and record a decision. It supports professional judgement; it does not make decisions or validate effectiveness. Use fictional or non-sensitive examples only.

## User journey and screens

1. **Start assessment:** Create a blank assessment or open the fictional specialist outpatient example; capture hospital/unit, assessment title and team.
2. **Diagnose:** Map the service journey; add and edit multiple bottlenecks, observations, evidence and affected stakeholders. Separate suspected from confirmed causes and allow unknown information.
3. **Prioritise and understand:** Compare bottlenecks using illustrative criteria; user selects a priority with rationale, investigates causes and identifies modifiable factors and evidence gaps.
4. **Select a quick win:** Review relevant example initiatives with their matching rationale, add a user-entered initiative, compare options and document the team's selection.
5. **Check readiness:** Record evidence, gaps and actions across people, process, technology/data, governance, resources and risk. Highlight individual gaps; the team decides how to proceed.
6. **Plan and implement:** Record scope, actions, owners, timelines, progress, baseline, measures, targets, risks and implementation notes.
7. **Evaluate and decide:** Record follow-up measurements, sources, limitations and lessons; review effectiveness, feasibility, sustainability and replicability; record the team's decision and rationale.
8. **Assessment summary:** Display the linked journey, missing evidence and decision. Export format remains undecided.

Navigation permits returning to earlier steps and revising choices. Later changes should not silently erase entered information; the interface must surface potentially inconsistent decisions.

## Components and data

- **Browser interface:** responsive guided screens, progress indicator, help text and user-entered records.
- **Application logic:** validate formats, manage workflow and calculate only transparent illustrative scores when their definitions are agreed. Do not infer missing results or automatically make decisions.
- **Conceptual assessment record:** assessment details; journey steps; multiple bottlenecks; priority and cause analysis; initiative options and selection; readiness findings; actions; baseline/follow-up measures; evaluation and decision. Link all to the assessment and selected bottleneck.
- **Prototype storage:** browser-local persistence is the proposed default for independent fictional demonstrations, with blank and pre-filled example assessments. It is device/browser-specific and may be lost if browser data is cleared. Shared assessments and cross-device access are not included.
- **Server routes and database:** none required for the proposed browser-local demonstration. If sharing or real-world use becomes necessary, design server-side validation, authentication, authorisation, storage, backups and retention before implementation.
- **Services:** GitHub stores source code; Vercel hosts the application. TypeScript is specified by the brief; framework remains to be chosen. No AI service, clinical system integration or shared database is included.

## Demo and safeguards

The fictional scenario concerns long waits in a specialist outpatient clinic. The example baseline is 95 minutes **before consultation**, not total patient journey time. Follow-up results remain unknown until entered. No unsubstantiated impact estimates should be presented as facts. Explain that scores, weights, matching and thresholds are illustrative and await stakeholder validation. Avoid real patient-identifiable or sensitive hospital data while approvals and safeguards are unresolved.

## Demonstration checks

- Start a blank assessment and load the fictional example.
- Add at least two bottlenecks, compare them, select one and document the reason.
- Follow the selected issue through initiative selection, readiness, implementation, evaluation and summary.
- Preserve unknown information and do not fabricate baseline or follow-up outcomes.
- Verify saved data can be reopened in the same browser and communicate storage limitations.
- Test the main journey and relevant failure cases; review changes and document verification before deployment.

## Open decisions

- Final prioritisation criteria, treatment of missing scores and evidence strength.
- Initiative library sources, matching logic, scoring weights and feasibility/effort overlap.
- Readiness domains, assessment method and thresholds; no unvalidated automatic readiness decision.
- Decision labels and evidence requirements, including adapt/retest and continue locally.
- Framework, export format, access/sharing, security and retention for any future deployment beyond fictional demonstrations.
- Pilot setting, validation method and stakeholder approvals.
