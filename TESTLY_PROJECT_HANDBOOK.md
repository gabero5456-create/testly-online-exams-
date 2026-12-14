# TESTLY PROJECT HANDBOOK
Last verified: 2026-12-14 22:12 UTC / 2026-12-15 00:12 Egypt time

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
- Latest verified production deployment: dpl_42ULLfx3CvZFkqkqXHThAjr95jeD, READY, production target, alias testly-online-exams.vercel.app. It includes the role-specific full-screen authentication flow, explicit admin sign-in route, interactive sample question, and mobile-first auth styling.
- Production verification on 2026-12-15 00:12 Egypt time: PASS at desktop 1512×850 and mobile 390×844. Header brain-chip icon and white TESTLY wordmark only; no dot/tagline. Homepage has exactly two primary buttons (student/teacher), interactive answer selection changes state, mobile has no horizontal overflow and tappable controls (352×56/58 px CTAs), /teacher displays exactly «تسجيل دخول المعلم», /control-room displays exactly «تسجيل دخول مدير المنصة». No console/runtime errors observed on these three routes. Robots.txt and sitemap.xml previously verified HTTP 200.
- Important deployment caveat: Vercel Git integration is NOT yet connected. A Browser Use session reached Vercel login and expired. Production was deployed using the Vercel deployment API with a source snapshot of files from GitHub main. Do not claim automatic GitHub-to-Vercel deploys until integration is connected and verified.

## Source repository
- GitHub: https://github.com/gabero5456-create/testly-online-exams-
- Default branch: main
- Stack: React + Vite + TypeScript + Supabase.
- GitHub Actions workflow: .github/workflows/build.yml; runs dependency install, npm audit --audit-level=high, and npm run build.
- GitHub Actions run 120 succeeded for the latest code commit 97a07d59c2a2fd229cea09fb8c1493696cba2d08: npm install, npm audit --audit-level=high (0 high/critical vulnerabilities), TypeScript check, and Vite production build. Vercel deployment dpl_42ULLfx3CvZFkqkqXHThAjr95jeD also built successfully.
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
- Demo content exists: last checked 3 published exams, 9 questions, and 20 active subjects. Database count verification on 2026-12-14: 9 total questions, 3 exams (all published), 20 subjects. These are demo/sample records, not user-contributed exam bank size; do not imply a large populated library.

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

## Latest release UI changes (2026-12-15)
- Homepage stays intentionally minimal: dark header with brain-chip icon + white TESTLY wordmark only, animated visual, and exactly two primary buttons (student and teacher). No extra homepage navigation, statistics, class/catalog sections, or footer.
- The sample question card is now interactive: selecting an answer changes the selected state. It is a UI preview, not a real graded question.
- Student and teacher sign-in/registration now use a focused full-screen authentication page. The role label remains visible across signup steps: «التسجيل كطالب» or «التسجيل كمعلم».
- The /control-room route sets accountType=admin and shows «تسجيل دخول مدير المنصة»; it hides student/teacher signup tabs. Existing users sign in, then the authorized first-admin bootstrap claim flow is shown if their profile is not yet admin. Admin role checks remain enforced.
- The /teacher route sets accountType=teacher and shows «تسجيل دخول المعلم» when logged out.
- Mobile auth fills the viewport, supports safe-area insets, uses 16px form controls, and has no horizontal overflow at 390px.
- Student dashboard retains real exam, subject, attempt and results functions after login. Displays available question count and one compact «حكمة اليوم» card; no 24-hour rotation explanation or source text is shown.
- Language-track names are rendered as English «Science» and «Math».
- Student dashboard greeting includes the saved profile name; approved teacher dashboard greeting includes the saved profile name.
- Production QA PASS at 1512×850 desktop and 390×844 mobile; exactly two primary CTAs, tappable mobile controls, interactive preview, correct role-specific headings on /teacher and /control-room, and no console/runtime errors.

## Latest research notes (2026-12-15)
- Public-only scan of the six teacher platforms requested by the user. Reusable ideas: grade/course catalogs; lesson → guided study → homework → quiz loops; illustrated explanations and science simulations; recurring exams and monthly progress reports; public recognition/honor boards; separate technical/scientific support channels. No paid course content, accounts, or protected student areas were accessed, and no content/assets were copied.
- Source platforms: https://linktr.ee/alnsoor9, https://www.mohammed-ayman.com/, https://khaled-sakr.com/, https://ahmed-elgohary.com/, https://mrs-emanhassan.com/, https://abdelmaaboud.com/. Ahmed Salah's linked platform mrahmed-salah.com returned a network error during the public scan; Mohamed Abdelmaaboud homepage showed a maintenance/update notice during the scan.

## Latest requested changes
- Replace the previous icon with blue brain + yellow/gold microchip rising from the brain, blue circuit traces/halo, with TESTLY white wordmark. New icon was generated and an SVG has been committed; verify visual rendering in header, auth modal, browser favicon, and social preview after deployment.
- Keep temporary grade icons until user supplies official icons.
- User wants uninterrupted project progress, truthful status, and a final report with homepage and teacher dashboard URLs.
- User explicitly authorized publish after finishing requested changes. This is authorization for this release, not blanket permission for future releases.
- No paid plans, add-ons, domains, or billing without explicit approval.
- User requests cross-chat continuity: use this handbook and the latest repository state at the beginning of any future Testly conversation.

## Current outstanding tasks
1. Connect the existing Vercel project (do not create a duplicate) to GitHub repo main. The production deployment was successfully created from a GitHub main source snapshot, but Vercel team context still reports linkedProjects=[] and originConnections=[]; automatic push deployments are NOT yet connected. A Browser Use dashboard attempt is pending/blocked at Vercel account authorization. User may need to sign in/approve GitHub access personally.
2. Google Search Console could not be inspected because the browser was not signed into Google. The owner must sign in personally, verify the URL-prefix property https://testly-online-exams.vercel.app/, then submit https://testly-online-exams.vercel.app/sitemap.xml. Do not claim indexing; sitemap and robots.txt are publicly accessible (HTTP 200).
3. Re-run Supabase security advisor; report any unresolved warnings accurately.
4. Test authenticated student, teacher, and admin flows only when the owner creates/verifies an account; never ask for password or OTP.
5. User must create Testly account and verify email, then claim first admin at /control-room with the one-time token already delivered privately.
6. Add final official grade icons when user sends them; current brain-chip mark is the temporary icon until the user supplies their final asset.
7. Add deeper course-to-lesson-to-practice workflow only when there is approved lesson content and data model; do not copy any teacher platform's paid or copyrighted content.

## Operational rules for future agents
- Always read this handbook and inspect latest GitHub main branch before editing.
- Do not confuse ChatGPT account with Testly auth profile.
- Do not disclose or regenerate bootstrap secret unless user explicitly requests and it is safe.
- Do not claim the website is indexed by Google merely because sitemap exists.
- Do not claim GitHub auto-deployment until Git integration is verified.
- Keep changes minimal, test, commit, deploy only when user authorizes the release.
- Never ask the user to repeat known project details; use this handbook.