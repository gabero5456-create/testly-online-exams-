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

## Outstanding Supabase advisor item
Supabase currently reports that `private.admin_bootstrap` has RLS disabled. Direct table privileges for `anon` and `authenticated` are revoked, and the table is accessed by the one-time administrator-claim function. The advisor's suggested SQL is:

```sql
ALTER TABLE "private"."admin_bootstrap" ENABLE ROW LEVEL SECURITY;
```

This change has deliberately **not** been applied automatically. Review the function/table ownership and test the one-time claim flow before applying the remediation, because enabling RLS without suitable access behavior can block the bootstrap path.

## Error reporting
- React rendering errors and authenticated browser errors are recorded in `public.platform_error_logs`.
- The admin center can review recent reports. Logging helps diagnose problems; it does not automatically rewrite or repair application code.
