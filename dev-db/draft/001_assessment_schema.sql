-- DRAFT ONLY: not applied to any database. Fictional development data only.
-- Database roles, authentication, authorisation and production access are out of scope.
CREATE TABLE facility (
  id uuid PRIMARY KEY,
  name varchar(120) NOT NULL CHECK (length(trim(name)) > 0),
  facility_type text NOT NULL CHECK (facility_type IN ('state', 'specialist', 'district', 'other')),
  type_detail varchar(120),
  operational_beds integer CHECK (operational_beds > 0),
  CHECK (facility_type <> 'other' OR length(trim(coalesce(type_detail, ''))) > 0)
);

CREATE TABLE assessment (
  id uuid PRIMARY KEY,
  facility_id uuid NOT NULL REFERENCES facility(id),
  title varchar(120) NOT NULL CHECK (length(trim(title)) > 0),
  service_area varchar(120) NOT NULL CHECK (length(trim(service_area)) > 0),
  starts_on date NOT NULL,
  ends_on date CHECK (ends_on >= starts_on),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'reopened')),
  scoring_method text NOT NULL,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
  UNIQUE (id, scoring_method)
);

CREATE TABLE issue (
  id uuid PRIMARY KEY,
  assessment_id uuid NOT NULL REFERENCES assessment(id),
  title varchar(160) NOT NULL CHECK (length(trim(title)) > 0),
  observations varchar(2000),
  cause_notes varchar(2000),
  cause_status text NOT NULL DEFAULT 'unknown' CHECK (cause_status IN ('unknown', 'suspected', 'confirmed')),
  constraints_notes varchar(2000),
  archived boolean NOT NULL DEFAULT false,
  UNIQUE (assessment_id, id)
);

CREATE TABLE perspective (
  id uuid PRIMARY KEY,
  issue_id uuid NOT NULL REFERENCES issue(id),
  perspective_type text NOT NULL CHECK (perspective_type IN ('patient', 'staff')),
  availability text NOT NULL CHECK (availability IN ('available', 'partial', 'not_collected')),
  summary varchar(2000),
  source_method varchar(500),
  CHECK (availability = 'not_collected' OR length(trim(coalesce(summary, ''))) > 0)
);

CREATE TABLE score_revision (
  id uuid PRIMARY KEY,
  assessment_id uuid NOT NULL,
  issue_id uuid NOT NULL,
  scoring_method text NOT NULL,
  frequency numeric CHECK (frequency BETWEEN 1 AND 5 AND frequency = trunc(frequency)),
  delay_waste numeric CHECK (delay_waste BETWEEN 1 AND 5 AND delay_waste = trunc(delay_waste)),
  patient_impact numeric CHECK (patient_impact BETWEEN 1 AND 5 AND patient_impact = trunc(patient_impact)),
  staff_impact numeric CHECK (staff_impact BETWEEN 1 AND 5 AND staff_impact = trunc(staff_impact)),
  evidence_strength numeric CHECK (evidence_strength BETWEEN 1 AND 5 AND evidence_strength = trunc(evidence_strength)),
  rationale varchar(2000),
  responsible_role varchar(120) NOT NULL CHECK (length(trim(responsible_role)) > 0),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (assessment_id, issue_id) REFERENCES issue(assessment_id, id),
  FOREIGN KEY (assessment_id, scoring_method) REFERENCES assessment(id, scoring_method),
  UNIQUE (assessment_id, issue_id, id)
);

CREATE VIEW score_revision_totals AS
SELECT *, frequency + delay_waste + patient_impact + staff_impact + evidence_strength AS total
FROM score_revision;

CREATE TABLE priority_decision (
  id uuid PRIMARY KEY,
  assessment_id uuid NOT NULL REFERENCES assessment(id),
  issue_id uuid,
  score_revision_id uuid,
  action text NOT NULL CHECK (action IN ('select', 'change', 'reconfirm', 'clear')),
  rationale varchar(2000) NOT NULL CHECK (length(trim(rationale)) > 0),
  responsible_role varchar(120) NOT NULL CHECK (length(trim(responsible_role)) > 0),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  is_current boolean NOT NULL DEFAULT false,
  issue_title_snapshot varchar(160),
  scoring_method_snapshot text,
  frequency_snapshot numeric CHECK (frequency_snapshot BETWEEN 1 AND 5 AND frequency_snapshot = trunc(frequency_snapshot)),
  delay_waste_snapshot numeric CHECK (delay_waste_snapshot BETWEEN 1 AND 5 AND delay_waste_snapshot = trunc(delay_waste_snapshot)),
  patient_impact_snapshot numeric CHECK (patient_impact_snapshot BETWEEN 1 AND 5 AND patient_impact_snapshot = trunc(patient_impact_snapshot)),
  staff_impact_snapshot numeric CHECK (staff_impact_snapshot BETWEEN 1 AND 5 AND staff_impact_snapshot = trunc(staff_impact_snapshot)),
  evidence_strength_snapshot numeric CHECK (evidence_strength_snapshot BETWEEN 1 AND 5 AND evidence_strength_snapshot = trunc(evidence_strength_snapshot)),
  tie_state text CHECK (tie_state IN ('tied', 'not_tied', 'incomplete', 'unknown')),
  FOREIGN KEY (assessment_id, issue_id) REFERENCES issue(assessment_id, id),
  FOREIGN KEY (assessment_id, issue_id, score_revision_id) REFERENCES score_revision(assessment_id, issue_id, id),
  CHECK (
    (action = 'clear' AND issue_id IS NULL AND score_revision_id IS NULL AND NOT is_current)
    OR
    (action <> 'clear' AND issue_id IS NOT NULL AND score_revision_id IS NOT NULL
     AND length(trim(coalesce(issue_title_snapshot, ''))) > 0
     AND length(trim(coalesce(scoring_method_snapshot, ''))) > 0
     AND tie_state IS NOT NULL)
  )
);

CREATE UNIQUE INDEX one_current_priority_per_assessment
ON priority_decision (assessment_id) WHERE is_current;

-- The future transaction layer must enforce: atomic revision checks and history,
-- immutable snapshots and score revisions, archival rather than deletion/moves,
-- snapshot consistency, lifecycle permissions, and stale-write behaviour.
-- Do not use this draft to store real information or expose it as shared access.
