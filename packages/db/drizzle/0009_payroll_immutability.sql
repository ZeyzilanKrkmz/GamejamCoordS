-- Hakediş defteri ve tarifeler değişmez: düzeltme = yeni satır.
CREATE TRIGGER payroll_ledger_append_only BEFORE UPDATE OR DELETE ON payroll_ledger
  FOR EACH ROW EXECUTE FUNCTION baun_forbid_mutation();
--> statement-breakpoint
CREATE TRIGGER payroll_tariffs_append_only BEFORE UPDATE OR DELETE ON payroll_tariffs
  FOR EACH ROW EXECUTE FUNCTION baun_forbid_mutation();
