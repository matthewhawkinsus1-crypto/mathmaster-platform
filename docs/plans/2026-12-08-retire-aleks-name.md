# Retiring the "ALEKS" name

MathMaster was named for the platform its district could not afford; nothing in
it comes from that product. The name still shows in three layers.

## 1. Wording in the repository — done (2026-12-08)

Every mention outside the Firebase project id is gone: the Algebra II Honors
Lesson 1 import is `L1_Absolute_Value_Transformations_Bridge_20260828.json`
(content release `lesson-1-absolute-value-transformations-bridge-2026-08-28`),
its teacher notes no longer name ALEKS, the parity audit is
`docs/architecture/algebra2-rich-review-parity-audit.md`, and comments, tests
and docs say "transformations bridge".

`git grep -niI aleks | grep -v mathmaster-aleks` is empty. Keep it that way.

**Already in production:** an assignment imported from the old file keeps its
old teacher notes and provenance in Firestore until it is re-imported or edited.

## 2. What users see — needs the owner's console work first

Students and teachers see `mathmaster-aleks` in three places:

| Where | Today | Code |
| --- | --- | --- |
| The site address | `https://mathmaster-aleks.web.app` | `src/platform/runtime/buildFreshness.js` `CANONICAL_ORIGIN` |
| Google Classroom launch links | the same | `functions/lib/config.js` `CANONICAL_STUDENT_APP_BASE_URL` (pinned by `tests/platform/classroomCanonicalLaunchUrl.test.mjs`) |
| Google sign-in ("continue to …") | `mathmaster-aleks.firebaseapp.com` | `src/firebaseApp.js` `authDomain` |

The Chrome extensions (`extensions/*/manifest.json`, `lib/chromeTabs.js`)
accepted `https://mathmasterlearning.com/*` beside the old address until
2026-12-12. The owner does not hold that domain ("Only .org is mine"), so it
is removed; the platform's new address is `app.mathmasterlearning.org`
(docs/plans/2026-12-12-platform-address.md).

**Changing these constants before the steps below breaks sign-in and every
Classroom link.** In order:

1. Firebase console → Hosting → Add custom domain → `app.mathmasterlearning.org`.
   Add the DNS records it asks for; wait for the certificate. Check
   `https://app.mathmasterlearning.org/` serves the app. (Done by 2026-12-12:
   the platform answers there.)
2. Firebase console → Authentication → Settings → Authorized domains → add
   `app.mathmasterlearning.org`.
3. Google Cloud console → APIs & Services → Credentials → the OAuth 2.0 web
   client Firebase uses → Authorized redirect URIs → add
   `https://app.mathmasterlearning.org/__/auth/handler`; Authorized JavaScript
   origins → add `https://app.mathmasterlearning.org`.
4. The Classroom OAuth client (`GOOGLE_OAUTH_REDIRECT_URI` in
   `functions/.env.mathmaster-aleks`): add the new redirect URI beside the old.
5. OAuth consent screen: app name, logo and home page say MathMaster and the
   new domain.
6. Then one pull request: `CANONICAL_ORIGIN`, `CANONICAL_STUDENT_APP_BASE_URL`
   and its test, `authDomain` → `app.mathmasterlearning.org`; `APP_BASE_URL` in the
   functions env; release Functions, then Hosting.
7. Keep `mathmaster-aleks.web.app` serving (Firebase cannot remove it) and
   decide whether it redirects to the new domain. Old Classroom links keep
   working either way.

Republish the three extensions only when the old address is dropped from their
manifests.

## 3. The Firebase project id — only by moving projects

A project id cannot be renamed. `mathmaster-aleks` stays in
`.firebaserc`, `functions/.env.mathmaster-aleks` (Firebase loads it by project
id), deploy scripts and Cloud Functions URLs until the platform moves to a new
project: Auth users (with their password and PIN hash parameters), Firestore,
Storage, secrets, the Classroom OAuth grants. Do this once, as part of the
district tenancy work (`docs/plans/2026-12-07-district-tenancy-design.md`),
not separately. After layer 2 it is visible to no student or teacher.
