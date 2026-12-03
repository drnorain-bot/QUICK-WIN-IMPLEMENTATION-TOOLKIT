-- Run on disposable test database after 001–007; fixtures rolled back.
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
DO $$ DECLARE rev integer; newrev integer; BEGIN
 SELECT revision INTO rev FROM assessment WHERE id='f1000000-0000-0000-0000-000000000001';
 newrev:=ticket03_edit_issue('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','Updated fictional wait','Fictional observation');
 IF newrev<>rev+1 THEN RAISE EXCEPTION 'issue revision did not advance'; END IF;
 BEGIN
  PERFORM ticket03_add_score('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000003',4,4,4,4,4,'Fictional team');
  RAISE EXCEPTION 'stale score accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'assessment unavailable or stale' THEN RAISE; END IF;
 END;
 rev:=newrev;
 newrev:=ticket03_add_score('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f4000000-0000-0000-0000-000000000003',4,4,4,4,4,'Fictional team');
 IF newrev<>rev+1 THEN RAISE EXCEPTION 'score revision did not advance'; END IF;
 rev:=newrev;
 newrev:=ticket03_add_perspective('f1000000-0000-0000-0000-000000000001',rev,'f2000000-0000-0000-0000-000000000001','f6000000-0000-0000-0000-000000000001','patient','partial','Fictional input','Fictional survey');
 IF newrev<>rev+1 THEN RAISE EXCEPTION 'perspective revision did not advance'; END IF;
END $$;
ROLLBACK;
