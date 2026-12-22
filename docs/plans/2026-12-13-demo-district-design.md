# The demo district: the design

**Date:** 2026-12-13. **By:** the pilot report lane, for the lead. **Status:** DESIGN ONLY. Nothing here is built, and no code follows until the lead has read it.

**What the owner asked for** (decisions 62 and 70):
- A demo district on the real platform: a real district record in the same Firebase project, used for testing, live demos and training.
- Real teachers make training accounts there, as teachers and as students.
- Live Challenge works there.
- It counts as the first "second district".
- Nothing built for the Cloud Shell demo school is built twice.

**Read for this, on spine `9b5227061`:**
- the break plan, its rehearsal findings (KG13 to KG16) and its corrections;
- the roster import design;
- the demo school: `docs/plans/2026-12-12-demo-school.md`, `scripts/demo-school.mjs` and `tests/browser/teacherWorkflow/demoSchool*.js`;
- the Live Challenge functions and the `liveChallenge*` statements of `firestore.rules.district-draft`.

`docs/plans/2026-12-13-owner-tied-lists.md` is not on the spine.

## 1. One source of made-up content

**Today.** The demo school's content lives in two places:
- `fixture.js` makes the teacher, the classes and the students. The names come from its `FIRST` and `LAST` lists, the ids are 910000 upwards, and the classes are `c-alg1-p1`, `c-alg2-p3` and so on.
- `demoSchool.js`, `demoSchoolLessons.js` and `demoSchoolSeed.js` add the six assignments and the class work (`demoSchoolAlgebraTwo.js`: the Algebra II class's; the seeder replays only the Algebra I class's).

The class's work is already a list of moves on the balance board (`CLASS_WORK`). Each move is played through the board's own functions (`playOnBoard`) and credited by the server's own verifier and grader.

**The design.** Move the invented content into one module: `tests/browser/teacherWorkflow/demoSchoolContent.mjs`. It holds data and pure functions only:
- the teacher and the school;
- the classes, with course and period;
- the students, with id, names and class (the list `fixture.js` makes today, frozen);
- the four lesson blueprints and their schedule relative to "now";
- `CLASS_WORK`.

Two readers use it:

**(a) The in-browser stand-ins.** `fixture.js` and `demoSchoolSeed.js` read the module instead of their own lists. Nothing on screen changes. A test holds the demo school's students, classes and assignments equal to the module.

**(b) A seeder,** `scripts/seed-demo-district.mjs`. It writes through the server only, in three phases:

1. **The roster, through the roster import.**
   - The seeder turns the content into the import's simple spreadsheet and its course map, then runs the import itself.
   - So there is one creation path, not two. It creates the school, the teacher, the classes and the students.
   - Students get **no credential**, and no PIN is written anywhere (decision 71). A student chooses their own PIN at first sign-in, with their student id and the class code. Only a salted hash is stored (`functions/lib/auth.js` `hashPasscode`; `functions/accountsFunctions.js`, around line 440).
   - It writes through the server's creation functions, with the district named explicitly. That is the import's first piece of work: today `saveClass`, `createStudentAccount` and `setTeacherAccess` take the district from the caller.
   - The import's own refusals apply, among them anyone already in another district.
2. **The assignments, as the teacher.**
   - The seeder signs in as the made-up teacher and makes the same writes the app makes. The browser creates assignments itself, and the creation-stamp trigger stamps them, so the rules apply.
   - There is no Admin SDK write.
   - **Signing in:** a custom sign-in token, minted by the operator's credentials, as the emulator suites sign in. The seeder refuses to mint one for an account whose record is not in the demo district.
3. **The student work, replayed as the students.**
   - Each made-up student is signed in by a custom sign-in token, as the teacher is. No PIN is chosen, used or kept for them.
   - `playOnBoard` plays the student's `CLASS_WORK`. The seeder saves the drafts as the browser saves them, then calls `ingestStudentSubmissions`.
   - The server grades, records the steps and builds mastery itself.

**Plan, run, receipt, as the purge does it:**
- **The dry run** writes nothing. It prints counts, and writes the named plan with its sha256 to a private `--out`.
- **`--execute --plan <sha256>`** needs `--project` typed twice and the operator named. It keeps a journal, and `--resume` finishes a run that was cut off without doing anything twice.
- **The receipt** equals the plan and names nobody.

**What it cannot seed the ordinary way:**
- **Student work with grades, and mastery:** only by replay, as in phase 3. A teacher's override is replayed by the seeder as the teacher, through `overrideStudentResponseGrade`.
- **Live Challenge history:** replayed by hosting a game as the teacher and answering as the students (`submitLiveChallengeResponse`). This waits on gaps 1 and 2 of section 5: until the jobs run for the demo district, nothing closes an overdue round there.
- **Classroom, TEAMS and family-message records:** not seeded at all. Those features are off in the demo district (section 4).

**Times.** The demo school is built around the moment it is opened: Period 3 starts then. A district cannot be rebuilt on every visit. So the seeder dates everything from the time it runs, and a reset before each demo or training session puts the day back.

## 2. Reset

Training fills the district with junk. A reset is the district-scoped purge plus a reseed, each with its own dry run.

1. **The students:** `purge-students.mjs --district <demo> --delete-kept-records`.
   - This covers the made-up students, every student a trainee made, and every student id a trainee signed in with.
   - Permanent deletion removes each student's `studentCredentials` record (`functions/accountsFunctions.js:2926`). So every PIN a trainee chose is cleared with everything else, and the reseeded students again have no credential.
   - Their work, sign-ins and Live Challenge records (in the deletion stages) all go.
2. **The teacher content:** classes, assignments, answer keys and settings.
   - No tool today removes them short of `purge-district-data.mjs`. That tool needs the record "ended", its retention period passed, and an export.
   - **The design:** the demo record carries `retention.purgeAfterEndDays: 0`. The reset is then:
     1. mark it ended;
     2. export;
     3. purge;
     4. the end mark's undo, back to "setup".
   - Every safety the real purge has stays in place. The export of made-up data is cheap and proves the same path.
3. **Reseed** (section 1).

**What is kept:** the training teachers' sign-in accounts. `purge-district-accounts.mjs` is not run for staff.
- Their staff records go with the purge.
- The seeder writes them again from a private list of training teachers (0600, never in the repository) that the owner keeps.
- **Said plainly:** whatever a training teacher made goes at every reset.

**What goes:** everything else, including the students' accounts and every PIN chosen since the last reset.

## 3. Who signs in, and how

**One account, one district is enforced:**
- A teacher's record is `teacherDirectory/{email}`.
- The stamp refuses to merge into a record of another district, and the claim refuses to move an account to another district.
- So a real teacher of the first district cannot be a teacher in the demo district with the same email.

| Option | Cost | Recommendation |
|---|---|---|
| (a) **Training sign-ins handed out by the owner:** made-up teacher accounts on `demo.mathmasterlearning.org`, plus made-up student ids | Google accounts on that domain (a Workspace or Cloud Identity seat each), managed by the owner | **Recommended.** No real person's address in the demo district. |
| (b) The trainee's second email (a personal Gmail) | Nothing to set up | Not recommended: a real person's private address held in the demo district, and a trainee can mix up their two accounts. |
| (c) A time-boxed training account | (a) plus an end date | Not needed: the reset already ends every training account's content. |

**A trainee "as a student":**
- **Recommended:** a made-up student id in a demo class.
  - The seeder makes spare students with no credential.
  - The trainee is handed one student id and the demo class's code, and chooses their own PIN at first sign-in.
  - No list of PINs ever exists as a file, email or shared item (decision 71).
- **Not recommended:** a Google link with a demo class code. The trainee's school Google account is a teacher account in the first district, and must not become a student account in the demo district.

**Who creates training teachers:** today, only the root administrator (`setTeacherAccess`). It puts them in the caller's district, which is the first one. So training teachers are created by the seeder from the owner's list, through the import's explicit-district path. Under decision 40, the administrator sees one district at a time through the browser.

**Who gets access is the owner's call.**

## 4. What is off or fenced in the demo district

The demo record's `features` (`functions/shared/districtFeatures.mjs`):

| Feature | In the demo | Note |
|---|---|---|
| Classroom push and roster sync (`lmsSync`) | off | `linkGoogleAccount` and the two grade-sync triggers sit outside the switch (`districtFeatureGate.mjs:147-153`). They stay harmless because the seed links no Classroom course. |
| TEAMS and grade transfer (`gradebookSync`, `studentGradebookView`, `attendanceMirror`, `failureNotices`) | off | The failure-notice on/off is one shared document, `disciplineStatus/teamsNotices`, until `readDistrictSettings`. |
| Family texts (`familyMessaging`) | off | Its mode is one shared document, `disciplineStatus/familyMessaging`. Email from a teacher's own mail is core and cannot be switched off. The seed gives the made-up families no contact details, so there is no one to write to. |
| Discipline form (`disciplineTracker`) | off | The scheduled submit posts to the district's live form, as the current district, until jobs are per district. |
| AI authoring (`aiAssist`) | off | There is no spend cap, per district or per teacher. It stays off until a cap is built and the owner sets its amount. |
| Pilot report (`pilotReport`) | off | |

Nothing on the server sends email or texts by itself (`scripts/list-outbound-services.mjs`). Every message leaves from the teacher's own signed-in page or mail.

**The gap in the browser:**
- It does not read the district's switches. It holds a copy of the first district's switches (`src/platform/district/districtProfile.js:23-31`, `districtLaterScreens.js:27-31`).
- So a demo teacher would see the TEAMS, family and discipline screens, and the server would refuse the calls behind them.
- The fix is the one section 5.1 of the tenancy design names: the switches come with the caller's district.

**Showing it is a demo:**
- A banner, "Demo district: made-up people", in the demo district only, shown when the signed-in district's record says `demo: true`. That is a new field in `districtRecord.mjs`, set when the record is written and never changed.
- In the first district, nothing visible changes. The banner sits in a lazy chunk. If any byte lands on the first load, that is its own question to the owner.

## 5. Live Challenge in a second district

Every Live Challenge callable is wrapped in `withCallerDistrict`. Live Challenge is core, with no feature switch, so it is on in the demo district.

**What works per district under the break plan's switches:**
- **Rooms:** the room, its private record, the active pointer and the invites carry the host's district (`liveChallengeFunctions.js:1025-1027`, `1090`, `1154`, `1187`).
- **Joining:** there is no global join code. A student joins by room id plus a per-student invite that only the host's launch writes. Under the enforced draft rules, a student reads only rooms and invites of their own district (`firestore.rules.district-draft:1763-1864`).
- **Class memory and reports:** stamped from the request's district when a callable writes them (`:2312-2317`, `:2356-2360`). Reads are limited to the caller's district by the draft rules only (`:1884-1900`).

**What does not work, the gaps:**
1. **The two jobs run for the first district only.** These are `closeOverdueLiveChallengeRounds` (every minute) and `retryLiveChallengeAchievementJobs`. Both pass no district list (`:3297`, `:4932`), so `withEachDistrict` runs the current district only (`districtRequest.js:466-470`).
2. **With `scopeJobWalks` off:**
   - the first district's pass walks the demo rooms too;
   - it writes their results, reports and memory stamped with the first district (`:2143`, `:2313`, `:2357`), or is refused and backs off (`:3135`).
3. **With `scopeJobWalks` on:** the demo district's overdue rounds and abandoned rooms are never swept. That switch is held off today (`districtTenancy.mjs:110-121`).
4. **The launch checks the host's class by email, not by district** (`:845-851`). Room control works the same way (`:821`).
5. **The roster query** is `grades where assignedTeacherEmail ==`, with no district (`:165`). The same goes for the host roster (`:2949-2973`).
6. **The invite written at launch carries no `stored`** (`:1187`), so the check against an invite of another district is skipped. A cross-district join is stopped only by the stamp's `stored` check (`:2832-2839`).
7. **History and personal bests** are matched by student id across every district (`functions/lib/liveChallengeRecap.js:60-66`).
8. **The live rules have no district check on any `liveChallenge*` collection** (`firestore.rules:1663-1826`). Only the draft has one.
9. **The sweep's on/off switch is one document for the whole platform** (`platformFlags/liveChallengeServerSweep`).

**What has happened to each, since this was written (2026-12-13, the Live Challenge series on this lane):**
- **1 to 3:** they are not Live Challenge's own. Both jobs already scope their walks (`jobWalkDistrict`), and the district-jobs suite measures both as scoped. What is missing is shared by all fourteen scheduled jobs: none passes a list of districts, so in production every job runs for the current district only. The fix is the default lister in `withEachDistrict`: every active district from the records when `knownDistrictsFromRecords` is on.
- **4 (LC3), done:** launching for a class, controlling a room, opening a dry run and the host's heartbeat refuse a record of another district, with `requestDistrictFromAccount` on (`functions/lib/districtRead.js`). Teachers were already kept out by email. The administrator was not, because its email matches every room.
- **5 (LC4), done:** the roster a game invites leaves out a row of another district.
- **6 (LC5), done another way:** the launch reads each student's invitation and is refused, before anything is written, if one is another district's. A `stored` handed to the stamp would check nothing more, since the invitations are written in batches from that same read.
- **7 (LC6), not a gap, so not built.** Personal bests count only earlier matches of the SAME class (`personalBestsFor`, `functions/shared/liveChallengePersonalBests.mjs`, the `classId` filter). A class belongs to one district. The history query asks by the student's own id, and a student belongs to one district. A history from another district would need a class id shared by two districts, or a student moved between districts. Neither can happen by design, and LC4 closes the one way a stray roster row could bring it about. A filter here could only be tested on data that cannot exist, so there is none. Do not reopen it unless one of those two becomes possible.
- **8:** goes to the rules lane with the draft. The root administrator is one platform-wide account, so its reads of every district's rooms are by design.
- **9, accepted as platform-wide (the lead, 2026-12-13):** the sweep stays one switch for the whole platform. If it were turned off, every district would see the same thing: a round whose host screen has gone quiet would stay open past its time until the teacher closes it, and a lobby nobody starts would stay open instead of being cancelled. Games a teacher drives from the console are not affected.

The tests are `tests/integration/liveChallengeDistricts.test.mjs`, including a whole game in a second district beside the first district's open game.

## 6. Order on production

The demo district cannot open to outside people before the two-district rules are enforced and the claim is required. Here is what a demo teacher could see of the real district before each step.

**Today, with every switch off.** A demo teacher counts as a teacher of the first district:
- `listClasses` returns every class;
- the rules let any teacher list every assignment and read every answer key;
- any signed-in user reads `classes`, `settings` and `platformFlags`;
- any teacher can read **and write** `pathQuestionBank`, `modelingLabDefinitions` and `examQuestionBank`;
- `grades` stays limited to the assigned teacher.

**After G 26** (claim issued, one district per request): the same reads. The demo teacher's own writes now carry the demo district.

**The demo district exists at all** only with `knownDistrictsFromRecords` on, which is the late-January step in the corrections. Its record is refused while any record lacks a district (KG15 (1)).

**After the week of 12 January** (the enforced rules):
- the browser reads of classes, assignments, answer keys, grades and the exam and lab banks are limited to the demo district;
- still shared: `settings`, `pathCoverage` and `pathQuestionBank`, which any teacher of any district can still **write**;
- `listClasses` still returns every class (KG15 (5)).

**After the week of 19 January** (the claim required): nobody falls into the first district by default. The KG13 and KG14 fixes come first.

**So the earliest safe date** is the late-January step of the corrected plan, as that step's second district, once these are in:
1. `listClasses` scoped to the caller's district;
2. the creation functions taking the district explicitly;
3. the KG14 fix points;
4. gaps 1 to 6 of section 5;
5. `pathQuestionBank` (and the other teacher-written shared banks) closed to a demo teacher's writes.

**What can be done earlier:**
- the seeder, and the in-browser stand-ins reading the one content module;
- the seed rehearsed on the emulators, and on the scratch copy after its purge rehearsal (step C);
- the demo record written inactive (status "setup", `demo: true`), once the F 24 backfill leaves no record without a district.

## 7. Requests to the rehearsal lane

The rehearsal lane alone edits `tests/integration/breakRehearsal/breakRehearsal.test.mjs`. These are requests to it.
- **R1.** In the late-January step, the second district is the demo district, seeded by `scripts/seed-demo-district.mjs` (dry run, run, receipt), not written by hand as a connector would.
- **R2.** A Live Challenge game in the demo district, played through the callables, with the per-minute job run for both districts. The checks:
  - its rounds close;
  - its results, report and memory carry the demo district;
  - the first district's rooms, reports and memory are byte for byte unchanged;
  - a first-district student is refused an invite to it.
- **R3.** A demo reset (section 2) after R2: the demo district is back to the seed's receipt, and the first district is unchanged.
- **R4.** Pin as known gaps until closed: `listClasses` returning the first district's classes to a demo teacher, and a demo teacher's write to `pathQuestionBank`.

## 8. New server functions

**None.**
- The seeder is a script that calls existing functions.
- The explicit district on the creation functions is a change to existing functions; it belongs to the roster import.
- The banner and the `demo` field are not functions.
- A spend cap for AI authoring would be new code, but it is not needed for the demo, where AI authoring is off.
