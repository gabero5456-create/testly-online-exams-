-- Keep the one-time administrator bootstrap secret inaccessible to direct table access.
-- The only intended access path is claim_initial_admin(), a SECURITY DEFINER function
-- owned by postgres that verifies auth.uid(), the one-time token hash, expiry and claim state.
ALTER TABLE private.admin_bootstrap ENABLE ROW LEVEL SECURITY;
