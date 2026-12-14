# TESTLY PROJECT HANDBOOK
Last verified: 2026-12-14 21:43 UTC (Egypt time)

This is the canonical handoff note for continuing the Testly project across ChatGPT conversations. Start a new conversation with: "Continue the Testly project using TESTLY_PROJECT_HANDBOOK.md and the latest GitHub main branch."

## Product
- Name: Testly
- Arabic-first RTL electronic examination platform for students and teachers in Egypt.
- Visual identity: deep midnight navy, electric blue/cyan, violet accents, golden-yellow details.
- Current logo: blue brain with golden microchip/circuit traces. Asset: public/testly-icon.svg.
- Temporary class-stage emojis remain until the user supplies the final class icon assets.

## Live production
- Homepage: https://testly-online-exams.vercel.app/
- Teacher dashboard route: https://testly-online-exams.vercel.app/teacher
- Admin route: https://testly-online-exams.vercel.app/control-room
- Icon: https://testly-online-exams.vercel.app/testly-icon.svg
- robots: https://testly-online-exams.vercel.app/robots.txt
- sitemap: https://testly-online-exams.vercel.app/sitemap.xml
- Vercel project: testly-online-exams (Vite, Node 22, Hobby/free).
- Latest verified production deployment: dpl_BXUnigN6PK9eFspR4xbm2e5DfL59, READY, production target, alias testly-online-exams.vercel.app.
- Production URL verification on 2026-12-14 21:42 UTC: homepage visually loads; blue-brain/gold-chip icon appears in header and sign-in modal; white TESTLY wordmark appears on dark navy; /teacher and /control-room show authentication gates without exposing private content; robots.txt, sitemap.xml, and icon are available; no browser runtime/console errors were observed during this read-only check.
- Important deployment caveat: Vercel Git integration is NOT yet connected. A Browser Use session reached Vercel login and expired. Production was deployed using the Vercel deployment API with a source snapshot of files from GitHub main. Do not claim automatic GitHub-to-Vercel deploys until integration is connected and verified.

## Source repository
- GitHub: https://github.com/gabero5456-create/testly-online-exams-
- Default branch: main
- Stack: React + Vite + TypeScript + Supabase.
- GitHub Actions workflow: .github/workflows/build.yml; runs dependency install, npm audit --audit-level=high, and npm run build.
- GitHub Actions run 98 succeeded on commit d4a6fd8a2c54f0bfdae8aedb0782d94cd89af235, which includes the latest app/logo CSS changes; npm install, audit and Vite TypeScript build were also successful in the latest Vercel deployment.
- Keep secrets out of the repository. Browser app uses Supabase publishable key only.

## Supabase
- Project ref: rfcmpusynnxzzbrqodel
- Region: eu-central-1
- Existing Free project used; no paid DB project was created.
- Do not expose service-role keys in browser code.
- Main schemas: public and private. private.answer_keys holds answer keys.
- Security remediation applied: RLS enabled on private.admin_bootstrap; direct table access is revoked for anon/authenticated, and bootstrap is intended to run only through the SECURITY DEFINER claim function that validates signed-in user, token hash, expiry and one-time claim.
- The admin bootstrap token was generated and delivered privately in the earlier conversation. NEVER put its plaintext in GitHub, docs, or public messages. User already has it in chat history.
- Six SECURITY DEFINER advisor warnings had been documented; functions are intended for authenticated use and check role/identity/ownership. Re-run Supabase security advisor after current changes and inspect remaining findings.
- At last account count check: 0 profiles, 0 admin profiles, 0 teacher profiles. Therefore no user has yet registered; the ChatGPT account is not automatically a Testly account.
- User wants the ChatGPT login email to be the email used for their Testly account if practical. User must sign up and verify email; never request passwords or OTPs.

## Implemented product features
- Arabic RTL homepage and responsive layout.
- Grade groups: primary 1–6, preparatory 1–3, secondary 1–3.
- 19 subjects and class/track-specific subject mapping.
- Student signup flow asks grade and language track for primary/preparatory, or track for secondary, then profile credentials.
- Teacher signup/login creates an approval request; teacher privileges require admin approval.
- Teacher direct route /teacher now maps to SPA and requires authenticated, approved teacher role.
- Admin dashboard /control-room is role-gated; first admin bootstrap uses one-time token.
- Admin dashboard includes users, grades/tracks, exams, attempts/results, teacher requests, online presence, error logs.
- Timed exams, answer persistence, navigation, submission and server-side scoring.
- Daily wisdom rotation (50 sayings) changes every 24 hours; after the last item it remains until refreshed set is requested.
- React error boundary and authenticated platform error logging; logging aids diagnosis but does not automatically repair code.
- App checks version every 30 seconds; reload is deferred during an active exam.
- Demo content exists: last checked 3 published exams and 9 questions; review/remove/replace demo data before public marketing.

## Grade subject mapping
- Grades 1–3 primary: Arabic, English, arithmetic.
- Grades 4–6 primary: Arabic, English, arithmetic, science, social studies.
- Grades 1–3 preparatory: Arabic, English, arithmetic, science, social studies.
- Grade 1 secondary: Arabic, English, history, mathematics, integrated science, philosophy/logic.
- Grade 2 secondary scientific: Arabic, English, mathematics, physics, chemistry, history.
- Grade 2 secondary literary: Arabic, English, history, geography, psychology/sociology, mathematics.
- Grade 3 secondary science: Arabic, English, biology, chemistry, physics.
- Grade 3 secondary math: Arabic, English, pure math, applied math, chemistry, physics.
- Grade 3 secondary literary: Arabic, English, history, geography, statistics.
- Language track: arithmetic becomes Math and science becomes Science for primary/preparatory language tracks.

## Latest requested changes
- Replace the previous icon with blue brain + yellow/gold microchip rising from the brain, blue circuit traces/halo, with TESTLY white wordmark. New icon was generated and an SVG has been committed; verify visual rendering in header, auth modal, browser favicon, and social preview after deployment.
- Keep temporary grade icons until user supplies official icons.
- User wants uninterrupted project progress, truthful status, and a final report with homepage and teacher dashboard URLs.
- User explicitly authorized publish after finishing requested changes. This is authorization for this release, not blanket permission for future releases.
- No paid plans, add-ons, domains, or billing without explicit approval.
- User requests cross-chat continuity: use this handbook and the latest repository state at the beginning of any future Testly conversation.

## Current outstanding tasks
1. Check latest GitHub Actions run for latest logo commits; resolve build/lint/audit failures.
2. Review logo SVG and CSS overrides, confirm app header/auth and favicon all show the new brain-chip mark.
3. Re-run Supabase security advisor; report any unresolved warnings accurately.
4. Re-check teacher route role gating and login flow. Test authenticated teacher role only if safe test account/credentials are available; never ask for password or OTP.
5. Connect existing Vercel project to GitHub repo main branch after user signs into Vercel/authorizes GitHub, if still needed. Do not create a duplicate Vercel project. Preview deployments may occur after linking; preserve free Hobby plan and existing environment variables.
6. Build a comprehensive public-safe QA checklist and check core routes/assets after each production deployment.
7. Add Google Search Console verification and sitemap submission only with user's own Google login; do not ask for password/OTP. Search indexing is not guaranteed or immediate.
8. Add final official grade icons when user sends them.
9. User must create Testly account using their chosen email and verify it, then claim first admin at /control-room with the one-time token already delivered privately.

## Operational rules for future agents
- Always read this handbook and inspect latest GitHub main branch before editing.
- Do not confuse ChatGPT account with Testly auth profile.
- Do not disclose or regenerate bootstrap secret unless user explicitly requests and it is safe.
- Do not claim the website is indexed by Google merely because sitemap exists.
- Do not claim GitHub auto-deployment until Git integration is verified.
- Keep changes minimal, test, commit, deploy only when user authorizes the release.
- Never ask the user to repeat known project details; use this handbook.