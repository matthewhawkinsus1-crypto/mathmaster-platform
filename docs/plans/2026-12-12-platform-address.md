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
| Google sign-in (`src/auth/authService.js`) | By pop-up only; a browser that blocks it is told so; `authDomain` is `mathmaster-aleks.firebaseapp.com` | **Works** if the new domain is an authorized domain (owner's check above). Corrected on 28 December 2026: this row said a redirect was used when pop-ups are blocked. From either address it cannot sign anyone in with an up-to-date browser, and it is gone (`2026-12-28-google-sign-in-by-redirect.md`) | none |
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
