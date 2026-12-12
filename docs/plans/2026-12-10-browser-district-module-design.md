# The one browser module the first load pays for once (draft design)

**Status: design accepted by the lead (2026-12-10); stage A built on the spine (see "Built"); the first-load spend approved by the owner (question 37, about 22:31 UTC: about 1 KB once on each Home, baseline not raised, the work stops if the module comes out larger). Documents only.** Nothing here is built. Every file and line was read on this lane at `963055aa` (the spine `7c869348` merged), unless the line names another commit. Byte figures marked **measured** come from a build someone ran; every other figure is **an estimate reasoned from the files**, and says which trial build would measure it.

## Decided by the lead, 2026-12-10

The design is accepted: (a) the district from the claim in `toSession`, no new file; (b) one module for the two Homes; item 16 stays off it, on the identity design's alias call; the release order as written below.

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| B1 | **A district's settings reach the browser from `districts/{id}/settings/policy`**, read once at start and cached. Until it arrives the value is the checked-in copy of the current district's settings | The current district's first paint never waits and never changes | A document under `settings`: the shared collection every signed-in person reads, which the move exists to leave |
| B2 | **That makes the module the first browser reader of a district's record.** At stage B the `districts` rules block gains one permission: a signed-in person whose sign-in carries that district may GET that district's settings documents. No list, no write, nobody else. Its cases go into `tests/rules/districtRecordRules.test.mjs`, and the isolation matrix (`tests/rules/districtIsolationMatrix.test.mjs`, `districtIsolationMatrix.expected.json`) is regenerated | The narrowest read that works | Carrying the settings on the sign-in claim: claims are small and fixed at sign-in |
| B3 | **The module imports `functions/shared/sharedSettingsDocs.mjs`**, on the spine since `491931bb`. No second copy | One list of names, as the server has | A test-held copy: two lists to keep equal |
| B4 | **The class-period word joins the profile** in the same change that builds the module | 22 first-load readers; it belongs with the term word | |
| B5 | **The student-ID format does not join it** | It has no first-load reader, and a setting with no reader is a guess | |
| B6 | **The `functions/shared/` defaults stay for now**; the server's half of item 13 rides the request context later | Browser callers pass the module's value | |

**Not the lead's to decide:** spending about 0.75 to 1.15 KB of the two Homes' first load. It is question 37 on the owner's page (`docs/commercial/owner-decisions.md`). **Answered yes by the owner, 2026-12-10, about 22:31 UTC**: about 1 KB once on each Home, inside the existing room; the baseline is not raised, and the work stops if the module comes out larger.

## Built: stage A (on the spine at `c3723a70`, 2026-12-11)

The measurements below were made at `963055aa`, before anything was built; their line numbers belong to that commit. What stage A put in place, on the spine:

- **The module**, `src/platform/district/districtSettings.js`: `CURRENT_DISTRICT_SETTINGS` (`timeZone`, `passingScore`, `periodsPerDay`, `termName`, and the new `periodName`, B4) read through `districtSetting(name)`, which refuses an unknown name; the accessor `sharedSettingRef`, `readSharedSetting`, `watchSharedSetting` (the listener; the name differs from `listenSharedSetting` above) and `writeSharedSetting`, over `sharedSettingsPath` from `functions/shared/sharedSettingsDocs.mjs` (B3); and `callerDistrict(session)`, the one place the browser asks for the caller's district. Held equal to the profile by `tests/platform/districtSettings.test.mjs`.
- **The district on the session:** `district: claims.district || null` in `toSession` (`src/auth/AuthProvider.jsx:53`; question 41). Null for every caller today, since no claim is issued (`issueDistrictClaim: false`).
- **The profile's new field:** `settings.periodName: 'period'` (`functions/shared/districtProfile.mjs:109`, checked at `:287`).
- **The callers moved:** the 17 browser shared-settings references, in `src/App.jsx`, `src/platform/path/pathStore.js`, `src/platform/grades/responseDetailStore.js`, `src/app/teacher/controls/classSettingsControls.js`, `src/app/teacher/controls/assignmentLibraryControls.js` and `src/components/teacher/next/PointsAndPasses.jsx`; and the two browser literals, the time zone in `src/platform/supportEvidence/supportEvidenceStore.js` and the pass mark in `src/app/student/assignmentWorkspaceView.jsx:1061`, now `districtSetting(...)`.
- **Not built:** stage B (the per-district path, its fallback and dual write, and the rules permission of B2), and anything after it. Nothing was deployed.

## The question

Three designs each want a little of the first load: the browser's district (browser design, section 1), the district's settings the first screen needs (priorities item 13), and the shared-settings accessor (settings design, P6: "built with item 13's light settings module, as one module, not first"). Item 16 (the sign-in methods) asks whether it can ride along. The owner's rule is that nothing more is added to the first load, and the room that is left is to be spent once:

| Path | Baseline + 8 KB allowance | Measured now | Room |
| --- | ---: | ---: | ---: |
| Sign-in | 134,803 + 8,192 | 136,820 | about 6.2 KB |
| Student Home | 701,435 + 8,192 | 705,744 | about 3.9 KB |
| Teacher Home | 820,484 + 8,192 | 820,560 | about 8.1 KB |

(gzip bytes; baseline `scripts/first-load-baseline.json`; "measured now" from the connectors lane's build, `docs/handoffs/lanes/connectors-rostering.md`. The three paths are cumulative: a student's Home is the sign-in path plus `src/App.jsx`'s closure, and a teacher's Home adds the five teacher keys, `scripts/lib/firstLoadBudget.mjs:124-130, :161-183`.)

## What the browser reads today, counted two ways

**Method 1, text:** every line under `src/` and `functions/shared/` that names the setting in any spelling the code uses, sorted by which first-load path the file is on. **Method 2, imports:** the first-load files that import a module holding the value (the closure of `src/main.jsx`, then `src/App.jsx`, then the five teacher keys, following static imports). The real check works on the Vite manifest, which can place a shared module in another chunk, so both methods approximate it. **S** means on all three paths, **H** both Homes, **T** a teacher's Home only.

| Setting | Text: first-load files | Import: first-load files | Where the value is held on a first load |
| --- | --- | --- | --- |
| **Time zone** | 15 files (203 lines), all H; none on sign-in | 32 files import a zone-holding module (25 H, 7 T); 2 import a zone constant by name | 7 literal copies, all H: `functions/shared/sectionDeadline.mjs:22`, `supportDeadline.mjs:34`, `supportProfileModel.mjs:81`, `reducedWorkload.mjs:66`, `ccmrPlan.mjs:36`, `weeklyPathGrade.mjs:27`, and `src/platform/supportEvidence/supportEvidenceStore.js:57` (a local copy, used at `:155`) |
| **Passing score** | 11 files (30 lines), all H (2 are false hits: a STAAR band, `src/masteryEngine.js:65`, `src/platform/profile/studentLearningProfile.js:340`) | 9 files import `testCyclePolicy.mjs`, all H | `functions/shared/testCyclePolicy.mjs:21` (`DEFAULT_PASSING_SCORE = 70`), `functions/shared/weeklyPathGrade.mjs:124` (`passingGrade: 70`), and a bare `>= 70` at `src/app/student/assignmentWorkspaceView.jsx:1060` |
| **Period and term words** | 22 files: 2 S, 13 H, 7 T (most H and T lines pass `gradingPeriodSettings` along) | 10 by name; no sign-in file reads a word (the S files import only `ACCOUNT_STATUS`, `UNASSIGNED_PERIOD`, `exitTicketInSentence`) | "Period N": `functions/shared/classModel.mjs:49-51`, `classSchedule.mjs:12`, `src/platform/student/studentWords.js:20-24`, `src/components/student/StudentIdentityBar.jsx:16-20`, `src/app/teacher/feedbackReleaseHold.js:82` (T). The one term word: `FALLBACK_GRADING_PERIOD_LABEL = 'Current Marking Period'`, `src/platform/student/gradingPeriods.js:52`; the real labels are teachers' entries in `settings/gradingPeriods` |
| **Student-ID format** | **0** | **0** | Off every first load: `functions/shared/studentDistrictId.mjs:39` and its lazy readers. The sign-in screen checks no format (`src/LoginScreen.jsx:166-183`; the `pattern` at `:218` is the PIN) |

Where the methods disagree, and why it matters here: text finds the bare `>= 70` and `StudentIdentityBar.jsx`'s local label that no import reaches; imports find four teacher-only files (`dolExtraTimeRoster.js:18`, `assessmentRecovery.js:28`, `warmupSectionControls.js:8`, `feedbackReleaseHold.js:37`) that get the zone through a default parameter and contain no zone text. A move has to cover both lists.

**What the profile already holds.** `PLATFORM_DEFAULT_PROFILE.settings` (`functions/shared/districtProfile.mjs:101-116`): `timeZone: 'America/Chicago'`, `passingScore: 70`, `periodsPerDay: 8`, `termName: 'marking period'`. `tests/platform/districtProfile.test.mjs:52-56` holds them equal to the constants above. **It has no field for what a class period is called and none for a student-ID format.** The current district overrides none of them (`functions/shared/districtProfileData.mjs:476-506` sets only `disciplineForm`). Neither profile module is on any first load; the one browser reader of `settings.passingScore` and `settings.termName`, `src/platform/teacher/nextView/districtWords.js:23-25`, is lazy.

**The shared-settings documents.** 15 of the 16 browser references to `settings/*` are on a first load: `src/App.jsx` 5, `src/platform/path/pathStore.js` 6, `src/platform/grades/responseDetailStore.js` 1 (all H); `classSettingsControls.js` 2 and `assignmentLibraryControls.js` 2 (T); `PointsAndPasses.jsx` 1 (lazy) (settings design, "The first loads"). The server half of the accessor's map (`functions/shared/sharedSettingsDocs.mjs`, 11 names and one `sharedSettingsPath`) came from the connectors lane (`74cc3a43`) and is on the spine since `491931bb`.

## The four parts, each on its own

### 1. The browser's district

- **What:** `district: claims.district || null` in `toSession` (`src/auth/AuthProvider.jsx:48-60`), plus a `where('district', '==', d)` at four teacher query sites (browser design, section 2: `src/App.jsx:1820`, `:2244`, `:1979`; `src/app/shell/useAssignmentListeners.js:65-66`).
- **Where it must live:** `AuthProvider.jsx` is on the sign-in path, so the field is paid on all three. It needs no module: it is one property, and a new import there would put the module on the sign-in path.
- **Bytes out:** none. **Bytes in (estimate):** about 20-40 B gzip on all three paths for the field; the query clauses under 200 B on both Homes (`where` is imported already, `src/App.jsx:15`).

### 2. The district's first-load settings (item 13)

- **What:** an import-free copy of the current district's `timeZone`, `passingScore`, `termName` and `periodsPerDay`, held equal to the profile by a test, as `CURRENT_DISTRICT_SWITCHES` is in `src/platform/district/districtProfile.js:22-30` (held by `tests/platform/districtProfile.test.mjs`). Callers read one function, `districtSetting(name)`, so the day the session carries its district's own settings only the module changes. **Decided (B1, B4):** the class-period word joins the profile and this copy in the same change; at stage B the district's own values come from `districts/{id}/settings/policy`, read once and cached, with this copy as the value until they arrive.
- **Not in it:** the student-ID format (no first-load reader; its readers keep importing `studentDistrictId.mjs`; decided B5).
- **Bytes out (estimate): about zero.** Six of the seven time-zone copies and both passing-score constants are in `functions/shared/`, which the server also loads and which cannot import a `src/` module. They stay as defaults; browser callers pass the module's value in. Only `supportEvidenceStore.js:57` and `assignmentWorkspaceView.jsx:1060` lose a literal (a few bytes).
- **Bytes in (estimate):** 150-250 B gzip: four values and one function, on whichever path first imports it. To be measured with the trial build below.

### 3. The shared-settings accessor (P6)

- **What:** `sharedSettingRef`, `readSharedSetting`, `listenSharedSetting`, `writeSharedSetting`, over today's `settings/{name}` paths now. The per-district path with its fallback (read new, then old) and the dual write in one batch come later, **in one named place**: the path function, which the server half already has as `sharedSettingsPath`.
- **Bytes out (estimate):** small. The 15 first-load references each lose a `doc(db, 'settings', …)` in favour of a call; gzip finds the repeated text cheap already, so call it 0-100 B.
- **Bytes in (measured):** the connectors lane built and held this accessor (6 files, 17 references): **one shared chunk of 1,163 B raw, 557 B gzip; student Home +596, teacher Home +610, sign-in +19** (churn). A minimal accessor measured **321 B gzip** (settings design). The difference is chunk overhead and the import edges in six files.

### 4. Item 16's sign-in methods

- **What it needs:** the screen hides the PIN form or the Google button when the district has one off. The profile holds `identity.provider` and `pinSignInEnabled` (`functions/shared/districtProfile.mjs:71-77`); no browser code reads them, and today the choice is fixed in `src/LoginScreen.jsx:503`.
- **Can it ride on the module at no extra file? No.** The module is for the two Homes. Importing it from `LoginScreen.jsx` would put the module, the accessor and Firestore's document helpers on the sign-in path, about 0.8 KB for two booleans. And a copy of the current district's methods would be wrong for every other district: before sign-in there is no claim, so the screen cannot know which district's copy applies.
- **Where it belongs instead:** the identity design already answers it (section 5): the alias call the address step makes returns the district's methods; the bare address makes no call and shows what it shows today. That is a few bytes on the sign-in path, in files already there, **at identity step 10, not here**. Decision I6 holds: methods only, nothing for an unknown alias.

## The three ways to package it

| | One module, all four | **Two: the sign-in part inline, one Home module** | Staged across releases |
| --- | --- | --- | --- |
| Sign-in | about +0.8-1.0 KB (module pulled onto the path) | **+20-40 B** (one property) | +20-40 B |
| Student Home | about +0.8-1.0 KB | **about +0.75-0.95 KB** | the same total, in two steps |
| Teacher Home | about +1.0-1.2 KB | **about +0.95-1.15 KB** (adds the query clauses) | the same total, in two steps |
| Chunks added | 1, on every path | **1, on the Homes** | 2 (accessor, then settings), each with its own overhead |
| Against the room | uses about a sixth of sign-in's | **leaves sign-in's untouched; about a quarter of the student Home's** | spends overhead twice; P6 rejects it |

(Estimates: the measured +596/+610 for the accessor, plus 150-250 B for the settings and 20-40 B for the field. The teacher figure adds the under-200-B query clauses. **The trial build:** on a throwaway branch, the module with all callers switched, then `npm run build && node scripts/check-first-load-budget.mjs --report` and `npm run budget:exact`; nothing committed, the baseline untouched.)

## Recommendation: two, released in this order

**One Home module, `src/platform/district/districtSettings.js`** (the name is a suggestion): the settings copy and `districtSetting`, the accessor's four functions, and the one path function. It imports Firestore's document helpers and `functions/shared/sharedSettingsDocs.mjs` (B3), and nothing from the profile. **The district itself stays one property in `toSession`**, no file. **Item 16 is not in it**; it waits for the alias call.

1. **Step 0, rules (built, not released):** `districtKeyIsCallers` and the six key lists (`firestore.rules:39-42`). Released first and alone, through the coordinator. *Lets:* step 1 ship without any create being refused.
2. **Stage A, inert:** `toSession` carries `district` (null today, since no claim is issued, `issueDistrictClaim: false`); the module ships with the accessor on today's paths and the settings copy; the 15 first-load references and the two literals move to it, one budget check for the lot. Nobody sees a change. *Lets:* the settings lane count references down (`tests/platform/settingsReachGuard.test.mjs` may only go down); item 13's next settings (the school-year calendar, the student-ID format if a first screen ever needs it) join the same module without a new chunk; the browser-design creates read the district from the session.
3. **Stage B, district-aware, still inert for the current district:** the rules release that lets a person GET their own district's settings documents (B2), with its rules cases and the regenerated isolation matrix; then the path function returns the per-district path when the session has a district, reads it first and falls back to the shared one, and writes both in one batch (settings design, step 4). With no claims, nothing changes. *Lets:* the server's export and purge see per-district copies once any exist.
4. **Claims on (G4, G5)**, then the copies fill as teachers save; the fallback log (P5) shows when none is left; the shared copies retire.
5. **Item 16** at identity step 10, on the sign-in files already there.

## Questions for the lead

All four were answered on 2026-12-10; see "Decided by the lead" (B1 to B6) at the top. As asked: (1) where a second district's settings come from: B1, B2; (2) the server's map: B3; (3) the two missing profile fields: B4, B5; (4) the `functions/shared/` defaults: B6.

## What stays the owner's

- **The sign-in page (question 41, answered yes, 2026-12-10, about 23:10 UTC):** about 33 bytes for the district on the session (4 B) and the settings references moved onto the module (29 B); baseline not raised.
- **Spending the room (question 37, answered yes, 2026-12-10):** stage A spends about 0.75-1.15 KB of the Homes' room, about a quarter of the student Home's 3.9 KB, once; the baseline is not raised.
- **The platform administrator seeing one district at a time** once the checks are on: question 40, answered yes on 2026-12-10 (about 23:13 UTC). Who that account is stays the owner's.
- **Every go-ahead that touches production:** the rules release of step 0, claims on (G4, G5), and the retirement of the shared settings documents.
- **Item 16's screen:** whether a district's sign-in page shows its name (decision I6 left it to the owner, with branding).
