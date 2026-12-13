-- Değişmezlik: denetim kaydı yalnızca eklenir; tema sürümleri yayımlandıktan sonra değişmez.
CREATE FUNCTION baun_forbid_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% tablosunda % işlemi yasak (değişmez kayıt)', TG_TABLE_NAME, TG_OP USING ERRCODE = '23000';
END $$;
--> statement-breakpoint
CREATE TRIGGER audit_log_append_only BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION baun_forbid_mutation();
--> statement-breakpoint
CREATE TRIGGER event_theme_versions_immutable BEFORE UPDATE OR DELETE ON event_theme_versions
  FOR EACH ROW EXECUTE FUNCTION baun_forbid_mutation();
