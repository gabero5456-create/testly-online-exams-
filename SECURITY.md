# Testly security notes

## Browser credentials
- The browser uses only the Supabase publishable key.
- Never add a Supabase service-role key to Vite environment variables, GitHub, or client code.

## Database protections
- Row Level Security is enabled on the public platform tables and on `private.answer_keys`.
- Answer keys are stored separately from question options and are not selected by the student-facing client.
- Exam attempts can be started only by the signed-in student for a published exam.
- Students can save answers only for their own in-progress attempts and only while the exam duration remains active.
- Final scoring is calculated by a database function that verifies the attempt belongs to the signed-in student.
- Teacher accounts begin as students. Teacher access is granted only after an administrator approves a request.
- Administrative RPC functions verify administrator privileges inside the database before returning or changing platform-wide data.
- Supabase also flags six `SECURITY DEFINER` RPC functions because authenticated users can call them. This is intentional for the app's workflows; execution is revoked from `public` and `anon`, and each function checks the caller's identity, role, ownership, or one-time token before acting.

## Private tables and Supabase advisor findings
- Row Level Security is enabled on `private.admin_bootstrap` and `private.answer_keys`.
- These private tables intentionally have no direct client policies. Direct privileges for `anon` and `authenticated` are revoked; browser clients must not query them directly.
- Trusted database-owned SECURITY DEFINER functions access the private records as needed and validate the caller, role, ownership, or one-time token before acting.
- Supabase may report an informational `rls_enabled_no_policy` finding for these tables. This is expected for private tables with no direct client access; do not add permissive policies just to silence the advisor.
- Supabase also reports six SECURITY DEFINER functions callable by authenticated users. These are intended app RPCs; keep their internal authorization checks and do not grant execution to `anon` or `public`.
- Re-review function definitions and grants whenever adding or changing RPCs. Never assume SECURITY DEFINER alone is sufficient authorization.

## Error reporting
- React rendering errors and authenticated browser errors are recorded in `public.platform_error_logs`.
- The admin center can review recent reports. Logging helps diagnose problems; it does not automatically rewrite or repair application code.
