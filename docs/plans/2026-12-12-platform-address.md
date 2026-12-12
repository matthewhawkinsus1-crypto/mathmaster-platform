# The platform's second address: app.mathmasterlearning.org

**Status:** phase 1 built (the extensions accept the new address; nothing else needed changing). Phase 2 is the owner's decision, later.

MathMaster now also answers at `https://app.mathmasterlearning.org`, a Firebase custom domain on the same project. The old address, `https://mathmaster-aleks.web.app`, stays, and stays the one the platform calls its own (canonical): `CANONICAL_ORIGIN` (`src/platform/runtime/buildFreshness.js`) and `CANONICAL_STUDENT_APP_BASE_URL` (`functions/lib/config.js`) are unchanged, and so is every link the server writes.

Everything below was read from the code and its tests. Nothing was tried against the live site.

> **The owner's steps** (nothing here can be done from the code):
> 1. **Republish the three browser extensions:** MathMaster 1.2.6, TEAMS Sync 0.8.4, SchoolStatus messages 0.1.4. Until a teacher has them, the extension they run still trusts `mathmasterlearning.com` (see "mathmasterlearning.com, which the owner does not hold" below) and does not find MathMaster on `app.mathmasterlearning.org`.
> 2. **Find out who holds `mathmasterlearning.com`**, and register it if it is free, so that no one else can.
> 3. **Firebase console → Authentication → Settings → Authorized domains:** add `app.mathmasterlearning.org`, or Google sign-in by pop-up fails on the new address.
> 4. **Google Cloud console → APIs & Services → Credentials → the browser key** in `src/firebaseApp.js`: if it has website (HTTP referrer) restrictions, add `app.mathmasterlearning.org/*`, or nothing works on the new address.

## What a person on the new address meets today

The same site, the same sign-in and the same records. But a browser keeps some things separately for each address, and the server sends people back to the old address. So a person who uses both addresses will see these differences, without any message saying why:

- **Signed in on one, signed out on the other.** A browser remembers a sign-in per address. Someone signed in on the old address must sign in again on the new one, and the other way round.
- **Back on the old address after connecting Google Classroom.** When a teacher connects Google Classroom, Google returns them to the old address (`oauthCallback`), whichever address they started from. If they never signed in there, they arrive signed out.
- **Classroom links open the old address.** Every assignment link MathMaster posts to Google Classroom, and every launch link it resolves (`resolveLaunchToken`, the section launch), opens the old address.
- **Work waiting to be sent stays with the address it was made on.** When a student submits while offline, the work waits in the browser until it can be sent. It is sent only from the address where it was made. A student who submits on the new address, closes the Chromebook, and later opens an assignment from Classroom (the old address) has that work waiting, unsent, until they go back to the new address.
- **Typed answers that are not yet saved stay with their address.** Answers saved in the browser while typing, and the rule that only one tab works on a question at a time, are kept per address. The same question open on both addresses is not seen as two tabs of the same question.
- **One Chromebook can look like two.** The browser's device id is kept per address, so the record of what a device still holds can show one Chromebook as two devices.
- **Device settings start fresh.** Settings kept on the device (the Teams card's progress memory, the calculator's memory, sound and similar choices) are not carried from one address to the other.
- **The browser extensions do not find MathMaster on the new address** until the owner republishes them with phase 1's change: Teams sync, attendance and family messages then say "Open MathMaster in a tab first."

**Advice: the current district keeps using the old address until phase 2.** The new address is a working second door, for trying it out and for anyone who types it; it is not yet the address to give students and teachers.

**Two settings only the owner can check**, in the consoles: the authorized sign-in domains and the browser key's website restrictions (the owner's steps 3 and 4, above).

## The survey

What happens today for a person on `app.mathmasterlearning.org`, place by place.

| Where | What it does | On the new address | Phase 1 |
| --- | --- | --- | --- |
| Hosting (`firebase.json`) | One site; no content-security or other security headers; no service worker; one rewrite to the app | **Works**: the custom domain serves the same files | none |
| The build check (`src/platform/runtime/buildFreshness.js`, `useBuildFreshness.js`) | Fetches `/mathmaster-build.json` from the page's own address; only `*.vercel.app` is a retired copy | **Works**: no "retired copy" banner | none |
| Callables (`functions/`) | No `cors` option anywhere, so every callable takes any origin; no App Check | **Works** | none |
| Links the app builds | All built from the page's own path and query, never a host | **Works** | none |
| Google sign-in (`src/auth/authService.js`) | Pop-up first, redirect when pop-ups are blocked; `authDomain` is `mathmaster-aleks.firebaseapp.com` | **Works** if the new domain is an authorized domain (owner's check above). The redirect fallback crosses domains from either address, so it is no different | none |
| The browser key (`src/firebaseApp.js`) | Sent with every request to Firebase | **Works** unless the key has referrer restrictions without the new domain (owner's check above) | none |
| Server redirects (`functions/lib/config.js` `readStudentAppBaseUrl`) | In production always the canonical address: `oauthCallback`, `resolveLaunchToken`, the section launch token | **Silently differs**: lands on the old address | none (phase 2) |
| Links the server writes (Classroom posts, launch links) | `APP_BASE_URL`, pinned to the canonical address | **Silently differs**: open the old address | none (phase 2) |
| Sign-in persistence | Kept by the browser per address | **Silently differs** | none |
| Work waiting to be sent (`src/platform/performance/durableActionOutbox.js`, IndexedDB) | Per address | **Silently differs** | none |
| Drafts and one tab per question (`src/platform/persistence/activeWorkTab.js`, recovery drafts) | Per address | **Silently differs** | none |
| Device id (`src/platform/persistence/deviceIdentity.js`) | Per address | **Silently differs** | none |
| Device settings (`src/auth/deviceProgressStorage.js` and other browser storage) | Per address | **Silently differs** | none |
| The three extensions (`extensions/*/manifest.json`, `lib/chromeTabs.js`) | Find the MathMaster tab by address, and need permission for it | **Breaks**: not listed | **Added**, beside the old address |
| `scripts/lib/outboundServices.mjs` (the list of addresses the code names) | The platform's own addresses | Not listed (a list, no effect on anyone) | **Added** |
| Scripts that check the live site (`check-live-site.mjs`, `verify-deployed-build.mjs`, the deploy scripts) | Default to the old address | Still work on the old one; each takes another address where it has an option | none |

## mathmasterlearning.com, which the owner does not hold

Until 2026-12-12 the three extensions also listed `https://mathmasterlearning.com/*` as MathMaster. The owner does not hold that domain ("Only .org is mine"). It is removed from the extensions and from the list of the platform's addresses, and a standing test (`tests/platform/platformOwnedHosts.test.mjs`) refuses any MathMaster address that is not one the owner holds.

**What a stranger holding that domain could have done.** Read from `extensions/mathmaster/lib/chromeTabs.js`, `lib/teams/runner.js` and `lib/schoolstatus/runner.js`; the other two extensions carry the same bridges.
- An extension finds "the MathMaster tab" by address, and then runs a function inside that page (in the page's own world) that calls the object the page offers (`window.mathmasterTeamsSync`, `window.mathmasterTeamsAttendance`, `window.mathmasterFamilyMessages`), checking only its version number. It does not check who made the page. So if the teacher's one open "MathMaster" tab was the stranger's page, all three bridges would have answered to it.
- Every run starts with the teacher, from the extension's panel (or the schedule the teacher set there). The stranger's page could not start a run, but it could answer one.
- **Handed to that page:** for a Teams sync, what the extension reads back from each linked TEAMS section (the gradebook columns, with the students' rows and scores); for the report card, each section's TEAMS report card (the six marking periods, the semester exams, the semesters and the final); for attendance, the attendance report read from TEAMS; for family messages, each message's outcome (how many guardians it reached, and a reason of up to 280 characters).
- **Accepted from that page:** for a Teams sync, the changes to make in TEAMS, made in the teacher's signed-in TEAMS tab: new columns, grade rows imported (with overwrite), counts, categories, dates, deleted columns. For family messages, the message to send: a student's district ID, name and the text. The extension texts that student's guardians through the teacher's SchoolStatus when the ID and name match what SchoolStatus shows, so the words would have been the stranger's, sent as the teacher to real families. The page also says whether sending is in test mode; a page saying "live" skips the teacher's confirmation of each message that test mode asks for.

**The fix reaches a teacher only when the owner republishes the three extensions** (mathmaster 1.2.6, teams-sync 0.8.4, schoolstatus-messages 0.1.4). Until then, a teacher's installed extension still lists the `.com`.

## Phase 1: built

- The three extensions list `https://app.mathmasterlearning.org/*` beside `https://mathmaster-aleks.web.app/*`, in their manifests and in `MATHMASTER_URLS`. They reach teachers when the owner republishes them.
- `scripts/lib/outboundServices.mjs` names the new address as the platform's own.
- Nothing in `src/` or `functions/` changed: no allow-list there refuses the new address.

## Phase 2: making the new address the platform's own (later, the owner's step)

*Superseded on 2026-12-12 by the design below (decision 66): the owner starts spring with no student records, so step 4's hand-over is no longer needed. Kept for the record.*

What would change for the current district's students and teachers, in the order it would have to happen:

1. **The extensions first.** Republish the three extensions with both addresses (phase 1) and wait until teachers have them, so that nothing a teacher uses stops finding MathMaster when the address changes.
2. **The consoles.** The new domain as an authorized sign-in domain; the browser key's restrictions; the Google OAuth client's redirect and origin for the new domain; the consent screen's home page (the steps are in `docs/plans/2026-12-08-retire-aleks-name.md`, section 2).
3. **The server's links and redirects.** `CANONICAL_STUDENT_APP_BASE_URL` and `APP_BASE_URL` to the new address, with its test (`tests/platform/classroomCanonicalLaunchUrl.test.mjs`), released before the browser change. From then on, Classroom links and the return from connecting Google Classroom open the new address. **Links already posted in Classroom keep the old address**, and keep working, because the old address keeps serving.
4. **A hand-over for what a browser keeps per address.** Before anyone is moved, decide what happens to work waiting to be sent and to sign-in:
   - work waiting to be sent on the old address is sent only from the old address, so the old address must keep serving the app (not redirect away at once) until a student has opened it once more, or the app must send it before it moves them;
   - everyone signs in once more on the new address; a teacher or student who does not expect this will think they were signed out by mistake, so it needs saying in advance;
   - unsaved drafts, the device id and device settings start fresh on the new address.
5. **The browser's own address.** `CANONICAL_ORIGIN` and, if wanted, `authDomain` (which changes what Google's sign-in window shows), released after the server.
6. **Only then**, if the owner wants it, the old address sends people on to the new one.

What students and teachers would notice: one more sign-in; Classroom links and the Google Classroom connection opening the new address; the extension unchanged for a teacher who has the republished one; nothing else, if step 4 is done first.

## Phase 2: built (decision 66, the owner's, 2026-12-12 13:52 UTC)

The owner's words: "same Firebase project, no new project. Over the break make app.mathmasterlearning.org the main address, point Google sign-in at it, have the server write new links to it, republish the extensions, and keep the old address working." Nothing here reaches anyone until the owner releases it, following the checklist below.

**A fresh start is planned.** The owner expects to purge this semester's student records over the break, so the redirect ships with the break release. **If he does not purge, the release waits for the semester's last day**, so that no student has work waiting to be sent from the old address.

**What changed.**

| Where | Before | Now |
| --- | --- | --- |
| `functions/lib/config.js` `CANONICAL_STUDENT_APP_BASE_URL` | `https://mathmaster-aleks.web.app` | `https://app.mathmasterlearning.org` |
| `functions/lib/config.js` `readFunctionsBaseUrl()` (new) | links read `FUNCTIONS_BASE_URL` (cloudfunctions.net) | in production always `https://app.mathmasterlearning.org` (the emulator may use its own) |
| `src/platform/runtime/buildFreshness.js` `CANONICAL_ORIGIN` | the old address | the new one |
| `src/firebaseApp.js` `authDomain` | `mathmaster-aleks.firebaseapp.com` | `app.mathmasterlearning.org` |
| `firebase.json` rewrites | the app only | `/oauthCallback`, `/resolveLaunchToken`, `/resolveClassroomSectionLaunchToken` go to their functions (us-central1), before the app |
| `index.html` | — | a first script that sends the two old hosts on to the same page here |
| `functions/.env.example`, `functions/env.mathmaster-aleks.example` | the old address and the function host | `APP_BASE_URL` and `FUNCTIONS_BASE_URL` `https://app.mathmasterlearning.org`, `GOOGLE_OAUTH_REDIRECT_URI` `https://app.mathmasterlearning.org/oauthCallback` |
| The Classroom diagnostics | flagged a missing `FUNCTIONS_BASE_URL` | report a stale one; links no longer depend on it |

**Every link the server writes, and its test** (`tests/platform/serverWrittenLinksOnNewOrigin.test.mjs`, run as production runs, with stale `APP_BASE_URL` and `FUNCTIONS_BASE_URL` values that it must ignore):

| Writer | What it writes |
| --- | --- |
| `oauthCallback` (`functions/classroomFunctions.js`) | the return from connecting Google Classroom: connected, declined, the exchange failing |
| `resolveLaunchToken` (`classroomFunctions.js`) | a whole-assignment Classroom link's landing, good token or bad |
| `resolveClassroomSectionLaunchToken` (`functions/classroomSectionEntry.js`) | a section link's landing, good token or bad |
| The launch link in a Classroom post (`classroomFunctions.js`, both publishers; `classroomSectionEntry.js`; `classroomSectionForceEntry.js`) | `https://app.mathmasterlearning.org/resolveLaunchToken?token=…` (or the section one) |
| The weekly path's Classroom post (`functions/mathPathFunctions.js`) | `launchUrl`, the app |

- **No email or draft carries an app link.** The discipline drafts link only to Google Forms and Outlook (`functions/shared/disciplineTracker.mjs`).
- **Both forms of a launch link work.** A post made before the release links to `https://us-central1-mathmaster-aleks.cloudfunctions.net/resolveLaunchToken?token=…`, the function itself, which still exists and is still open to anyone. A post made after links to `https://app.mathmasterlearning.org/resolveLaunchToken?token=…`, the same function through Hosting's rewrite. Both land on the same assignment on the new address; the test holds both.

**The old address** (`tests/platform/oldAddressRedirect.test.mjs`).
- Only exactly `mathmaster-aleks.web.app` and `mathmaster-aleks.firebaseapp.com` are sent on, by `location.replace`, to the same path, query and hash on `https://app.mathmasterlearning.org`. Every other host is left alone: the new address, localhost, the emulators, previews and look-alikes.
- `/__/…` is never moved. Hosting serves those paths itself, so the page never sees them, and the script checks anyway.
- **What the old address must still finish: nothing that a URL shows.**
  - Classroom returns and launch links come from functions that now write the new address.
  - One case is lost. A Google sign-in started by redirect on the old address, from a tab opened before the release, comes back carrying nothing in the URL, so the visitor is moved on and signs in once more on the new address.
- **A student who opens an old Classroom link** goes from the function straight to `https://app.mathmasterlearning.org/?launch=<assignment>…`, the same assignment, and signs in once there.
- **Size.** The script is 317 bytes as written (indentation included). `npm run build && node scripts/check-first-load-budget.mjs` passes with the baseline untouched:
  - JavaScript chunks are unchanged, within the build's own variation of a few bytes: before 136,860 / 707,012 / 821,862 gzip bytes for signIn / studentHome / teacherHome; after 136,854 / 706,992 / 821,832.
  - `index.html` grows from 6,057 to 6,379 bytes, which is 2,240 to 2,382 gzip.
  - **The owner's answer (2026-12-12 17:11 UTC, decision 66):** the forward on the first page, about 300 bytes, is acceptable under his first-load rule.

**Still showing the project id afterwards.** Each is a later option, not done now.

| What | Where it shows | Could a Hosting rewrite hide it? |
| --- | --- | --- |
| Lesson-notes PDF links (`https://firebasestorage.googleapis.com/v0/b/mathmaster-aleks.firebasestorage.app/…`, `functions/classroomFunctions.js`, the lesson-notes upload) | in the link a teacher or student opens | **Later option.** Not by a rewrite alone, since Hosting cannot proxy Storage. It would need a small function that streams the file, behind a rewrite. |
| Classroom posts made before the release (cloudfunctions.net) | to a student hovering an old post | No; they keep working as they are |
| Callables (`us-central1-mathmaster-aleks.cloudfunctions.net`) | only in the browser's network panel | Partly, per callable; not worth it |
| Firestore and sign-in traffic (`projectId`) | only in the network panel | No |

**The extensions.** Both owned addresses stay in all three (phase 1). They must be republished, and approved by the store, **before** the release (checklist step B6).

**Ledger.** Every hunk is class (a) under decision 66.

## Phase 2: the owner's checklist

Each BEFORE step only adds something, so doing it early breaks nothing. After each one there is a test of about five minutes that proves it took. Do every BEFORE step first, then RELEASE in order, then the AFTER checks.

### BEFORE the release

**B1. Firebase console → Authentication → Settings → Authorized domains:** add `app.mathmasterlearning.org` (it may already be there from phase 1).
- *Test:* open `https://app.mathmasterlearning.org`, sign in with Google, and reach Home. The current release still uses `authDomain` `mathmaster-aleks.firebaseapp.com`, so this proves the domain is authorized without depending on B2.

**B2. Google Cloud console → APIs & Services → Credentials → OAuth 2.0 Client IDs → "Web client (auto created by Google Service)":**
- Authorized JavaScript origins: add `https://app.mathmasterlearning.org`.
- Authorized redirect URIs: add `https://app.mathmasterlearning.org/__/auth/handler`.
- Keep every existing `firebaseapp.com` and `web.app` entry. Save.
- *Test:*
  1. The client's page lists both new values.
  2. Copy that client's Client ID, then open `https://accounts.google.com/o/oauth2/v2/auth?client_id=<that Client ID>&redirect_uri=https://app.mathmasterlearning.org/__/auth/handler&response_type=code&scope=openid` in a browser.
  3. Google's account chooser appears, which means the URI is accepted. "Error 400: redirect_uri_mismatch" means it is not saved yet, or the change has not spread; wait 5 minutes and try again.
  4. Stop at the account chooser.

**B3. Same page → API keys → the browser key** (the one in `src/firebaseApp.js`): if "Application restrictions" is "Websites", add `https://app.mathmasterlearning.org/*`. If it says "None", there is nothing to do.
- *Test:* B1's sign-in on the new address, repeated after this change, still reaches Home.

**B4. Same page → the OAuth client whose Client ID is the `GOOGLE_OAUTH_CLIENT_ID` secret** (the Classroom connection; it may be the same client as B2):
- Authorized redirect URIs: add `https://app.mathmasterlearning.org/oauthCallback`.
- Keep `https://us-central1-mathmaster-aleks.cloudfunctions.net/oauthCallback`. Save.
- *Test:* the address from B2's test, with this client's ID and `redirect_uri=https://app.mathmasterlearning.org/oauthCallback`, shows the account chooser. Stop there; the callback is not behind Hosting until the release.

**B5. Google Cloud console → APIs & Services → OAuth consent screen (Branding):**
- Authorized domains: add `mathmasterlearning.org`. Google first asks for the domain to be verified in Google Search Console, which is a DNS TXT record at the registrar.
- Application home page: `https://app.mathmasterlearning.org`.
- *Test:* the consent-screen page lists `mathmasterlearning.org` with no warning, and Search Console shows the domain as verified.

**B6. Republish the three extensions** (mathmaster 1.2.6, teams-sync 0.8.4, schoolstatus-messages 0.1.4) and wait for the store's approval.
- *Test:*
  1. Each store listing shows the new version.
  2. On a teacher's Chrome, `chrome://extensions` shows it after an update.
  3. With MathMaster open at `https://app.mathmasterlearning.org`, the MathMaster extension's panel finds the tab.

### RELEASE (only once B1–B6 are done)

**R1.** In `functions/.env.mathmaster-aleks`, the deploy values:
- `APP_BASE_URL=https://app.mathmasterlearning.org`
- `FUNCTIONS_BASE_URL=https://app.mathmasterlearning.org`
- `GOOGLE_OAUTH_REDIRECT_URI=https://app.mathmasterlearning.org/oauthCallback`

**R2.** Release **Hosting first.** Its rewrites point at functions that already exist, and it carries the redirect and the new `authDomain`.

**R3.** Then release the functions. They write the new address, and the Classroom connection returns to `/oauthCallback` there.

### AFTER the release (nothing is removed)

**A1.** Open `https://mathmaster-aleks.web.app/teacher` and land on `https://app.mathmasterlearning.org/teacher`.

**A2.** Sign in with Google on the new address. The window says "to continue to app.mathmasterlearning.org", and you reach Home.

**A3.** Connect Google Classroom as a teacher. The consent page shows the app's name with `mathmasterlearning.org`, and you return to the new address, connected.

**A4.** Post a test assignment to a test course. In Classroom, the link reads `https://app.mathmasterlearning.org/resolveLaunchToken?token=…`; as a test student it opens that assignment.

**A5.** Open a link from a post made before the release. It lands on the same assignment on the new address.

**A6.** Run a Teams sync from the extension. It finds the tab on the new address.

**Keep** every old entry (B2, B4, the old address, the function addresses) while the old address answers.

### What breaks if the order is wrong

| If… | Then… |
| --- | --- |
| `authDomain` is released before B2 | Google sign-in fails for everyone (`redirect_uri_mismatch`, pop-up and redirect alike) |
| …before B1 | `auth/unauthorized-domain` on the new address |
| `GOOGLE_OAUTH_REDIRECT_URI` is changed before B4's URI is on the client, or before the Hosting rewrite is live (R2) | Connecting Classroom fails for teachers (`redirect_uri_mismatch`, or the app's page instead of the callback). Posting with tokens already stored keeps working |
| The redirect is released before teachers have the republished extensions (B6) | Teams sync, attendance and family messages stop finding MathMaster |
| The functions are released before Hosting (R3 before R2) | Classroom posts made in between link to `/resolveLaunchToken` on the new address before its rewrite exists and open Home instead of the assignment, until Hosting is released; the links then work |
