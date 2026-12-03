# System Architecture: Smart & Sustainable Quick-Win Toolkit

**Status:** Agreed phased system design; implementation and methodology remain subject to testing and validation.  
**Related brief:** [brief.md](brief.md)

## 1. Purpose and scope

The browser-based toolkit guides hospital managers and service teams through identifying bottlenecks, prioritising an issue, selecting and testing an initiative, evaluating results and documenting a decision. It supports professional judgement; completing the toolkit does not establish effectiveness or suitability for scale-up.

The initial demonstration is for independent use with fictional or non-sensitive examples. Real patient-identifiable or sensitive hospital information must not be entered until suitable approvals and safeguards are in place.

## 2. Agreed phased approach

| Phase | Purpose | Scope and status |
|---|---|---|
| 1. Demonstration | Test usability and the decision journey. | Eight screens, fictional example and blank assessment, with one current assessment saved in the user's browser. |
| 2. Validation and pilot preparation | Refine the workflow and content with stakeholders; define pilot, sharing and data requirements. | Criteria, examples, scoring, evidence and decision thresholds remain subject to review and validation. |
| 3. Potential team-based version | Support an approved pilot across sessions, users and devices if required. | Design and implement shared storage, user accounts and access controls only after requirements, safeguards and approvals are agreed. |

Phase 1 is not automatically ready for a hospital pilot; Phase 3 requires additional design, development, testing and approvals. Hospital Serdang remains a potential pilot subject to confirmation.

## 3. Phase 1 system and data flow

```mermaid
flowchart TD
    U["User"] --> B["Toolkit screens in browser"]
    B --> L["Application logic"]
    L --> D["Browser-local assessment"]
    L --> S["Assessment summary"]
    G["GitHub source"] --> V["Vercel hosting"]
    V --> B
```

- **Browser:** presents the eight screens, processes user input and runs prototype calculations.
- **Local storage:** keeps one current assessment in the same browser and device. Data can be lost when browser data is cleared; no automatic cross-device or team sharing is provided.
- **GitHub:** retains source files, the brief, architecture and change history.
- **Vercel:** hosts the application. Hosting and GitHub do not provide a shared assessment database.
- **Team:** interprets the evidence and makes decisions. The application never automatically approves readiness or scale-up.

**Server routes and database tables:** none in the current browser-local design. If a team-based version is required, design server-side validation, authentication, authorisation, database schema, data retention, backup and recovery before implementation.

## 4. Screens and workflow

1. **Start assessment:** Create a blank assessment or load a fictional example; enter hospital/unit, team and broad concern.
2. **Diagnose:** Map the service journey; add and edit multiple bottlenecks, observations, evidence and affected stakeholders.
3. **Prioritise and understand:** Compare bottlenecks; select an issue and document rationale, suspected and confirmed causes, modifiable factors and evidence gaps.
4. **Select a quick win:** Review relevant examples and their rationale, add an initiative, compare options and document the team’s selection.
5. **Check readiness:** Document evidence, gaps and actions across people, process, technology/data, governance, resources and risk. Highlight individual gaps.
6. **Plan and implement:** Record scope, owner, actions, timeline, progress, risks, baseline, measures and targets.
7. **Evaluate and decide:** Record follow-up results, sources, limitations, lessons and the team's decision; review effectiveness, feasibility, sustainability and replicability.
8. **Assessment summary:** Present the connected problem, initiative, actions, results, decision and missing evidence.

Users can return to prior screens and revise decisions. Prevent accidental loss of entries and surface potentially inconsistent later decisions as implementation work.

## 5. Application logic and data

One conceptual assessment contains assessment details, journey steps, multiple bottlenecks, chosen priority and causes, initiative options and selection, readiness findings, implementation actions, measures, evaluation and decision. Link later information to the selected issue and initiative.

- Allow “not yet known”; do not treat missing scores as zero.
- Distinguish observed findings and confirmed causes from suspected causes.
- Show scoring and matching transparently and label all prototype criteria and weights illustrative until validated.
- Allow team judgement and record the rationale, including when it differs from a score.
- Do not fabricate baseline or follow-up results or claim an intervention caused an outcome without sufficient evidence.
- The fictional example uses 95 minutes **before consultation** as its baseline; follow-up remains unknown until entered.
- The tool does not provide AI-generated recommendations or integrate with hospital systems in Phase 1.

## 6. Technology and source management

The current prototype uses HTML, CSS and **JavaScript**. The brief specifies TypeScript; a controlled conversion or a documented revision to the brief remains an open decision after stabilisation. No framework has been selected.

Individual files in `screens/` are the source for the eight screen blocks embedded in `index.html`. After editing a screen, run `node scripts/sync-screens.cjs` to update the embedded copies. Run `node scripts/sync-screens.cjs --check` to confirm that the screen files and embedded copies match. This helper updates only the screen blocks; it is not an automatic build or deployment process.

The currently used Vercel project is `quick_win1`; a separate earlier `quick-win-toolkit` project also exists. Confirm the intended project, source commit, deployment and audience before future changes.

## 7. Definition of done and verification

The demonstration is ready for review when a reviewer can:

1. Start a blank assessment or load the fictional example.
2. Add at least two bottlenecks, compare them and document a priority choice.
3. Follow the chosen issue through initiative selection, readiness, implementation, evaluation and summary.
4. Leave information unknown; enter baseline and follow-up only when available.
5. Record a decision and rationale, and view a coherent linked summary.
6. Save and reopen the assessment in the same browser and understand its limitations.
7. Identify illustrative and unvalidated scoring and rules.

For each change: review the relevant brief and design, make a small change, test the main path and a relevant failure path, review the changes, record the commit and verify the resulting deployment in a real browser. A Vercel READY status alone is not a functional test. A different-model code review is recommended before release; record findings and their resolution. Current browser testing has confirmed the fictional example loads and the summary displays baseline and unknown follow-up; the complete eight-screen workflow still needs end-to-end testing.

## 8. Open decisions

- Final prioritisation criteria, treatment of evidence strength and missing scores.
- Evidence sources and matching categories for the initiative library; scoring weights and feasibility/effort overlap.
- Validated readiness domains, methods and thresholds.
- Final decision labels, evidence requirements, and treatment of adapt/retest and continue locally.
- Summary export, future access and sharing requirements, security, retention and backup.
- TypeScript adoption, framework and any future automatic build process.
- Pilot setting, stakeholder validation and approvals.
