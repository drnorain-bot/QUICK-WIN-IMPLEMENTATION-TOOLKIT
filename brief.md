# Project Brief: Smart & Sustainable Quick-Win Toolkit

**Status:** Draft for discussion  
**Project:** Capstone minimum viable product (MVP)  
**Working title:** From Readiness to Action: A Smart & Sustainable Quick-Win Toolkit for Existing Hospitals

## 1. Background and problem

Hospital managers and service teams implement quick wins and other initiatives to address facility and service bottlenecks. These efforts are often developed at unit or facility level without a consistent process to diagnose problems, select initiatives, assess readiness, document implementation and evaluate results. As a result, lessons and evidence may not be captured systematically, making it difficult to assess whether an initiative can be adopted or scaled up elsewhere.

## 2. Purpose and intended outcome

Develop a practical, guided toolkit that helps hospital teams move from identifying bottlenecks to implementing and evaluating a suitable initiative. The toolkit should support evidence-informed decisions and produce a structured record that can inform learning, adoption and potential scale-up.

The toolkit supports professional judgment; hospital teams remain responsible for decisions. Completing the toolkit does not by itself prove that an initiative is effective or suitable for scale-up.

## 3. Users and setting

- **Primary users:** Hospital managers and service or unit teams working on operational improvement in existing hospitals.
- **Potential secondary users:** Hospital leadership and planning or programme teams reviewing lessons and potential wider application.
- **Beneficiaries:** Patients and staff affected by the bottlenecks and resulting improvements.
- **Initial context:** Existing Ministry of Health Malaysia hospitals. Hospital Serdang is a potential pilot setting; testing and access are subject to confirmation.

## 4. MVP scope

The MVP is a browser-based, guided workflow covering six connected modules. A user can list multiple bottlenecks, compare priorities, and select an issue for assessment through the subsequent modules. The workflow should support a complete example from problem identification through a documented decision.

### Module 1: Diagnose bottlenecks

Allow users to add, view and edit multiple bottlenecks. Provide simple prompts to capture:

- Location or service area.
- Description of the problem and its effects.
- Affected stakeholders.
- Possible causes, clearly distinguished from confirmed causes.
- Available baseline data and its source, such as records, observation or staff feedback.
- Factors the team can change or influence, and constraints outside its control.

Allow users to indicate **“Not yet known”** where information is unavailable. Present entries as a list for prioritisation.

### Module 2: Prioritise issues

- Show the bottlenecks entered in Module 1.
- Guide the team to assess and compare them using clear criteria, and record their chosen priority and rationale.
- **Open decision:** Criteria, scoring, weighting and whether feasibility belongs in prioritisation. Impact, urgency and feasibility are candidate criteria, not agreed rules.

### Module 3: Match initiatives

- Present a small, curated set of example quick wins linked to relevant types of bottleneck or contributing factor.
- Let the team review options, record its chosen initiative and explain the choice; allow a user-entered initiative.
- Clearly describe the basis for any suggested match and allow the team to exercise judgment.
- **Open decision:** Matching categories, initiative sources and validation of the example library.

### Module 4: Assess readiness

- Guide users to consider conditions and resources needed for the selected initiative.
- Candidate domains include leadership support, people, resources, process and data; final criteria and scoring remain open.
- Display readiness findings and areas needing attention without presenting an unvalidated score as a definitive assessment.

### Module 5: Plan and implement

- Record an action plan for the chosen initiative, including actions, responsible persons, timelines and progress.
- Capture implementation notes, challenges and adjustments as appropriate.

### Module 6: Evaluate and decide

- Capture baseline and follow-up measures, measurement details, results and lessons learned. Examples may include waiting time, workflow steps or staff feedback, where relevant.
- Guide the team to document its decision and rationale: **adopt, stop or scale up**. An **adapt** option is proposed and remains to be confirmed.
- Allow users to record limitations or missing evidence and any conditions for further implementation or scale-up.
- Provide a structured assessment summary. Export format and availability remain to be decided.

## 5. MVP functional requirements

1. Create an assessment for a hospital or unit.
2. Add, edit and list multiple bottlenecks, including unknown information.
3. Compare bottlenecks and record a selected priority.
4. Review example initiatives and record a selected or user-entered initiative.
5. Record readiness findings, implementation actions, evaluation measures and a decision with rationale.
6. View a summary linking the selected bottleneck, initiative, implementation, results and decision.
7. Provide guidance and illustrative fictional examples throughout the workflow.

Scoring rules, mandatory fields, save/resume behaviour and export must be finalised before implementation. The toolkit must not invent results or imply that an untested initiative has demonstrated an outcome.

## 6. Example journey

A team lists several bottlenecks, including long outpatient pharmacy waits. It compares the issues, selects pharmacy waiting time and records the reason. It reviews relevant initiatives, selects one based on the suspected causes, checks readiness, creates an action plan and records baseline and follow-up measures. The team then documents its decision and rationale. Any figures used for demonstration must be labelled as fictional.

## 7. Out of scope for the MVP

- Integration with hospital clinical, operational or national systems.
- A shared database across hospitals, unless subsequently agreed.
- Advanced dashboards and automated AI recommendations.
- A comprehensive national catalogue of interventions.
- Automated final decisions or claims that an initiative is validated for scale-up.

## 8. Technology and deployment

- **Language:** TypeScript.
- **Repository:** GitHub.
- **Deployment:** Vercel.
- **Interface:** Simple browser-based application with guided steps for non-technical users.
- **Framework:** To be selected.
- **Storage and access:** To be decided based on whether users need to save and resume, share assessments or use multiple devices. The deployment platform and code repository alone do not determine how assessment data is stored.
- **Prototype data:** Use fictional or non-sensitive sample data while data handling, access controls and approval requirements remain unresolved. Do not place real patient-identifiable information or sensitive hospital information into the prototype or repository without appropriate authorisation and safeguards.

## 9. MVP review criteria

The MVP is ready for an initial demonstration when a reviewer can:

1. Enter at least two fictional bottlenecks and record a priority choice.
2. Follow one selected bottleneck through initiative selection, readiness, implementation and evaluation.
3. Record baseline and follow-up information, including when information is unknown.
4. Record a decision and rationale, and view a coherent summary of the journey.
5. Understand which scoring, matching and decision rules are illustrative or awaiting validation.

These are demonstration criteria, not evidence of clinical effectiveness or readiness for operational deployment.

## 10. Open decisions and next steps

- Agree prioritisation criteria, scoring and whether feasibility is assessed here or in readiness.
- Define the initiative matching categories, evidence sources and initial examples.
- Agree readiness domains, assessment method and any scoring thresholds.
- Confirm the decision options, including whether to add **adapt**, and what evidence is needed for each.
- Decide save/resume, export, access and sharing requirements, then select a suitable storage approach.
- Confirm required fields, language, framework, pilot users and evaluation approach.
- Validate the workflow, criteria and examples with hospital managers and relevant subject-matter experts before operational use.
