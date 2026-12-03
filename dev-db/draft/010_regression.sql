-- Run only on a disposable, empty development database after draft 001–006.
-- psql -X -v ON_ERROR_STOP=1 -f 010_regression.sql
-- All fixture records are fictional; ROLLBACK removes them after successful checks.
BEGIN;
INSERT INTO facility (id,name,facility_type,operational_beds)
VALUES ('f0000000-0000-0000-0000-000000000001','Fictional hospital','state',700);
INSERT INTO assessment (id,facility_id,title,service_area,starts_on,scoring_method)
VALUES ('f1000000-0000-0000-0000-000000000001','f0000000-0000-0000-0000-000000000001','Clinic','Clinic','2026-01-01','prototype-5-v1'),
       ('f1000000-0000-0000-0000-000000000002','f0000000-0000-0000-0000-000000000001','ED','ED','2026-01-01','prototype-5-v1');
INSERT INTO issue (id,assessment_id,title)
VALUES ('f2000000-0000-0000-0000-000000000001','f1000000-0000-0000-0000-000000000001','Fictional wait');
INSERT INTO score_revision (id,assessment_id,issue_id,scoring_method,frequency,delay_waste,patient_impact,staff_impact,evidence_strength,responsible_role)
VALUES ('f4000000-0000-0000-0000-000000000001','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1',5,5,5,4,4,'Fictional team');
DO $$
DECLARE rev integer; result integer;
BEGIN
 SELECT total INTO result FROM score_revision_totals WHERE id='f4000000-0000-0000-0000-000000000001';
 IF result IS DISTINCT FROM 23 THEN RAISE EXCEPTION 'complete score must total 23'; END IF;
 BEGIN
  INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,frequency,responsible_role)
  VALUES ('f4000000-0000-0000-0000-000000000099','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1',6,'Fictional team');
  RAISE EXCEPTION 'invalid score accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 BEGIN
  INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,frequency,responsible_role)
  VALUES ('f4000000-0000-0000-0000-000000000098','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1',1.5,'Fictional team');
  RAISE EXCEPTION 'fractional score accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 BEGIN
  INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,frequency,responsible_role)
  VALUES ('f4000000-0000-0000-0000-000000000097','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1',0,'Fictional team');
  RAISE EXCEPTION 'zero score accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 BEGIN
  INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,frequency,responsible_role)
  VALUES ('f4000000-0000-0000-0000-000000000096','f1000000-0000-0000-0000-000000000002','f2000000-0000-0000-0000-000000000001','prototype-5-v1',4,'Fictional team');
  RAISE EXCEPTION 'cross-assessment score accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL;
 END;
 BEGIN
  INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,responsible_role)
  VALUES ('f4000000-0000-0000-0000-000000000095','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1','Fictional team');
  RAISE EXCEPTION 'empty score accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 SELECT revision INTO rev FROM assessment WHERE id='f1000000-0000-0000-0000-000000000001';
 PERFORM ticket03_record_priority('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000001','select','Fictional reason','Fictional coordinator','not_tied','f5000000-0000-0000-0000-000000000001');
 BEGIN
  PERFORM ticket03_record_priority('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000001','select','Stale attempt','Fictional coordinator','not_tied','f5000000-0000-0000-0000-000000000002');
  RAISE EXCEPTION 'stale update accepted';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'assessment unavailable or stale' THEN RAISE; END IF;
 END;
 INSERT INTO score_revision (id,assessment_id,issue_id,scoring_method,frequency,delay_waste,patient_impact,staff_impact,evidence_strength,responsible_role)
 VALUES ('f4000000-0000-0000-0000-000000000002','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000001','prototype-5-v1',4,4,4,4,4,'Fictional team');
 SELECT revision INTO rev FROM assessment WHERE id='f1000000-0000-0000-0000-000000000001';
 BEGIN
  PERFORM ticket03_record_priority('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000001','reconfirm','Old score attempt','Fictional coordinator','not_tied','f5000000-0000-0000-0000-000000000003');
  RAISE EXCEPTION 'superseded score accepted';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'invalid issue or score' THEN RAISE; END IF;
 END;
 IF NOT (SELECT decision_needs_review FROM assessment WHERE id='f1000000-0000-0000-0000-000000000001') THEN RAISE EXCEPTION 'score change must flag decision'; END IF;
 IF (SELECT frequency_snapshot FROM priority_decision WHERE id='f5000000-0000-0000-0000-000000000001') IS DISTINCT FROM 5 THEN RAISE EXCEPTION 'snapshot changed'; END IF;
END $$;
ROLLBACK;
