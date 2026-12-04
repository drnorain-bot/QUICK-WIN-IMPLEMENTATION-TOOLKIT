-- Draft decision scoring and action validation. Apply after 001–004.
-- Tie state is computed using latest complete scores of active issues.
-- p_tie remains in the function signature for compatibility and is not trusted.

ALTER TABLE priority_decision ADD COLUMN total_snapshot numeric, ADD COLUMN tied_issue_ids uuid[] NOT NULL DEFAULT '{}', ADD COLUMN issue_context_snapshot jsonb;

CREATE OR REPLACE FUNCTION ticket03_record_priority(p_assessment uuid, p_expected_revision integer, p_issue uuid, p_score uuid, p_action text, p_reason text, p_role text, p_tie text, p_decision uuid) RETURNS integer LANGUAGE plpgsql AS $$ DECLARE next_revision integer; s score_revision%ROWTYPE; selected_issue issue%ROWTYPE; previous_issue uuid; computed_state text; computed_total numeric; tied_ids uuid[]; unknown_count integer; BEGIN
 IF p_action NOT IN ('select','change','reconfirm','clear') OR p_action IS NULL OR length(trim(coalesce(p_reason,'')))=0 OR length(trim(coalesce(p_role,'')))=0 THEN RAISE EXCEPTION 'invalid decision input'; END IF;
 UPDATE assessment SET revision=revision+1 WHERE id=p_assessment AND revision=p_expected_revision AND status <> 'completed' RETURNING revision INTO next_revision;
 IF NOT FOUND THEN RAISE EXCEPTION 'assessment unavailable or stale'; END IF;
 SELECT issue_id INTO previous_issue FROM priority_decision WHERE assessment_id=p_assessment AND is_current;
 IF (p_action='select' AND previous_issue IS NOT NULL) OR (p_action='change' AND (previous_issue IS NULL OR previous_issue=p_issue)) OR (p_action='reconfirm' AND (previous_issue IS NULL OR previous_issue<>p_issue)) OR (p_action='clear' AND previous_issue IS NULL) THEN RAISE EXCEPTION 'decision action conflicts with current state'; END IF;
 IF p_action <> 'clear' THEN
  SELECT * INTO s FROM score_revision WHERE id=p_score AND assessment_id=p_assessment AND issue_id=p_issue;
  SELECT * INTO selected_issue FROM issue WHERE id=p_issue AND assessment_id=p_assessment AND NOT archived;
  IF s.id IS NULL OR selected_issue.id IS NULL OR s.score_version IS DISTINCT FROM (SELECT max(score_version) FROM score_revision WHERE assessment_id=p_assessment AND issue_id=p_issue) THEN RAISE EXCEPTION 'invalid issue or score'; END IF;
  computed_total := s.frequency+s.delay_waste+s.patient_impact+s.staff_impact+s.evidence_strength;
  IF computed_total IS NULL THEN computed_state := 'incomplete'; tied_ids := '{}';
  ELSE
   SELECT count(*) FILTER (WHERE latest.total IS NULL),array_agg(i.id ORDER BY i.id) FILTER (WHERE latest.total=computed_total) INTO unknown_count,tied_ids
   FROM issue i LEFT JOIN LATERAL (SELECT r.frequency+r.delay_waste+r.patient_impact+r.staff_impact+r.evidence_strength AS total FROM score_revision r WHERE r.issue_id=i.id AND r.assessment_id=i.assessment_id ORDER BY r.score_version DESC LIMIT 1) latest ON true
   WHERE i.assessment_id=p_assessment AND NOT i.archived;
   tied_ids:=coalesce(tied_ids,'{}');
   IF unknown_count > 0 THEN computed_state := 'unknown';
   ELSIF cardinality(tied_ids)>1 THEN computed_state := 'tied'; ELSE computed_state := 'not_tied'; END IF;
  END IF;
 END IF;
 UPDATE priority_decision SET is_current=false WHERE assessment_id=p_assessment AND is_current;
 IF p_action='clear' THEN INSERT INTO priority_decision(id,assessment_id,action,rationale,responsible_role,is_current) VALUES(p_decision,p_assessment,p_action,p_reason,p_role,false);
 ELSE INSERT INTO priority_decision(id,assessment_id,issue_id,score_revision_id,action,rationale,responsible_role,is_current,issue_title_snapshot,scoring_method_snapshot,frequency_snapshot,delay_waste_snapshot,patient_impact_snapshot,staff_impact_snapshot,evidence_strength_snapshot,tie_state,total_snapshot,tied_issue_ids,issue_context_snapshot) VALUES(p_decision,p_assessment,p_issue,p_score,p_action,p_reason,p_role,true,selected_issue.title,s.scoring_method,s.frequency,s.delay_waste,s.patient_impact,s.staff_impact,s.evidence_strength,computed_state,computed_total,tied_ids,jsonb_build_object('observations',selected_issue.observations,'cause_notes',selected_issue.cause_notes,'cause_status',selected_issue.cause_status,'constraints_notes',selected_issue.constraints_notes)); END IF;
 UPDATE assessment SET decision_needs_review=false WHERE id=p_assessment;
 RETURN next_revision; END $$;
