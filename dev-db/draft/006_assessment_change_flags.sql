-- Draft review flag broadening. Apply after 001–005.

CREATE OR REPLACE FUNCTION ticket03_mark_score_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN UPDATE assessment SET revision=revision+1, decision_needs_review=decision_needs_review OR EXISTS (SELECT 1 FROM priority_decision WHERE assessment_id=NEW.assessment_id AND is_current) WHERE id=NEW.assessment_id; RETURN NEW; END $$;

CREATE FUNCTION ticket03_mark_issue_insert() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN UPDATE assessment SET revision=revision+1,decision_needs_review=decision_needs_review OR EXISTS (SELECT 1 FROM priority_decision WHERE assessment_id=NEW.assessment_id AND is_current) WHERE id=NEW.assessment_id; RETURN NEW; END $$;

CREATE TRIGGER ticket03_issue_insert AFTER INSERT ON issue FOR EACH ROW EXECUTE FUNCTION ticket03_mark_issue_insert();

CREATE FUNCTION ticket03_mark_perspective_change() RETURNS trigger LANGUAGE plpgsql AS $$ DECLARE aid uuid; iid uuid; BEGIN IF TG_OP='DELETE' THEN iid:=OLD.issue_id; ELSE iid:=NEW.issue_id; END IF; IF TG_OP='UPDATE' AND NEW.issue_id IS DISTINCT FROM OLD.issue_id THEN RAISE EXCEPTION 'perspective cannot be moved'; END IF; SELECT assessment_id INTO aid FROM issue WHERE id=iid; UPDATE assessment SET revision=revision+1,decision_needs_review=decision_needs_review OR EXISTS (SELECT 1 FROM priority_decision WHERE assessment_id=aid AND is_current) WHERE id=aid; IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW; END $$;

CREATE TRIGGER ticket03_perspective_change AFTER INSERT OR UPDATE OR DELETE ON perspective FOR EACH ROW EXECUTE FUNCTION ticket03_mark_perspective_change();

CREATE OR REPLACE FUNCTION ticket03_mark_issue_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN UPDATE assessment SET revision=revision+1,decision_needs_review=decision_needs_review OR EXISTS (SELECT 1 FROM priority_decision WHERE assessment_id=NEW.assessment_id AND is_current) WHERE id=NEW.assessment_id; RETURN NEW; END $$;

ALTER TABLE score_revision ADD CONSTRAINT score_at_least_one CHECK (num_nonnulls(frequency,delay_waste,patient_impact,staff_impact,evidence_strength)>0);
