-- Run on disposable test database after 001–005; fixtures are rolled back.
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
INSERT INTO issue(id,assessment_id,title) VALUES('f2000000-0000-0000-0000-000000000002','f1000000-0000-0000-0000-000000000001','Fictional second issue');
INSERT INTO score_revision(id,assessment_id,issue_id,scoring_method,frequency,delay_waste,patient_impact,staff_impact,evidence_strength,responsible_role) VALUES('f4000000-0000-0000-0000-000000000002','f1000000-0000-0000-0000-000000000001','f2000000-0000-0000-0000-000000000002','prototype-5-v1',5,5,5,4,4,'Fictional team');
DO $$ DECLARE rev integer; d priority_decision%ROWTYPE; BEGIN
 SELECT revision INTO rev FROM assessment WHERE id='f1000000-0000-0000-0000-000000000001';
 PERFORM ticket03_record_priority('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000001','select','Fictional reason','Fictional team','not_tied','f5000000-0000-0000-0000-000000000001');
 SELECT * INTO d FROM priority_decision WHERE id='f5000000-0000-0000-0000-000000000001';
 IF d.tie_state <> 'tied' OR d.total_snapshot <> 23 OR cardinality(d.tied_issue_ids)<>2 THEN RAISE EXCEPTION 'computed tie failed'; END IF;
 BEGIN
  PERFORM ticket03_record_priority('f1000000-0000-0000-0000-000000000001',rev+1,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000001','select','Incorrect action','Fictional team','tied','f5000000-0000-0000-0000-000000000002');
  RAISE EXCEPTION 'invalid action accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'decision action conflicts with current state' THEN RAISE; END IF;
 END;
END $$;
ROLLBACK;
