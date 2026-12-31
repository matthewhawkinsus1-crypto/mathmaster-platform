# The demo district, rehearsed from start to way back

**26 December 2026, brought up to date 27 December.** For the owner, the integrator and the owner's terminal agent. Everything here ran on the emulators with made-up names, on `main` at `7205e19b49f0` (release R1 merged). Nothing touched the live site or its data. "District one" is the first, real district; here it was a made-up stand-in.

**31 December: run again on today's main (`06614a7ee2e2`) with the export's mend, 13 of 13, with a wrong guess at a student ID planted.** What main still lacks is in `slice-patches/demo-rehearsal-on-main/README.md`.

## The answer

**The path works from end to end, and the way back leaves district one byte for byte as it was. The demo is not ready to show on 15 January without patches 3 to 11, release R2 (which now holds patch 2), and the rules lane's rules and screens.** The owner answered every question on 27 December.

- The demo district was created, filled with people, used for a lesson, a Live Challenge and reports, then removed the same day. All tool runs together take under a minute of machine time.
- Teachers and students of the two districts reached none of each other's records, with one kind of exception listed in the gaps (row 9).
- Three faults were found that would have hurt on the day. Two have a patch and tests here; the rules lane closes the third.
- The demo has its own bells, marking periods and folders. With the rules lane's screens a demo teacher saw them, changed a bell and saved it. District one's settings did not move.
- **Visitors see the teacher's screens, and may sign in as a made-up student** (section 8). Nothing on `main` can give the demo an administrator, and the owner accepted that for 15 January.
- **Tools that are off are now hidden** (patch 6), and neither a student's screen (patch 7) nor a teacher's (patch 8) names them. For district one the built site is the same, byte for byte.
- **Emptying the demo between two visiting groups works** at the size chosen: 6 teachers, 6 classes, 60 students. The steps are in section 7.

## What was switched on, and how

Releases R2 to R7 are not on `main`. The hook `tests/integration/demoDistrictRehearsal/laterSwitchesOn.mjs` reads their switches as on, for the emulators only. `refuseInactiveDistrict` stayed off, as Q88 decided. The rules are the rules lane's final text (`claude/lane-rules-promotion-december-26`, `494cb5580`), with its flag on; the first runs used older drafts. The server and the screens read each district's own settings (`readDistrictSettings`, and `OWN_SETTINGS` at `readOwn`).

The same rehearsal also passed, 12 of 12, on a scratch merge of the real R2, R3 and R4 branches (`lane-district-r2-join` `c94a7aa06`, `lane-district-r3-r4-join` `e8d89870d`). R5, R6 and R7 were stand-ins in both.

To run it again:

| Command | What it does | Time |
|---|---|---|
| `npm run test:demo-district-rehearsal:emulator` | The whole path below, with the real tools. `DEMO_REHEARSAL_PRINT=1` prints everything the tools say | 1 minute |
| `npm run test:demo-district-sweep:emulator` | 176 callables, asked by one district for the other's records | 11 minutes |
| `npm run test:demo-district-browser:emulator` | The real app in a browser, as both districts' people | 4 minutes |

## The steps, in order

Each `node scripts/<name>.mjs` has a dry run that prints a plan number, then a run with `--execute` that must repeat it. `<p>` is the project id, `<first>` is district one's id, `<private>` is a new folder outside the repository, `<you>` is the operator's name. Times are from the emulators with a few hundred records; the count and the readiness report will take longer on the real database.

**The safe order, before anything is written for the demo:**

1. Readiness **line 3 must say none.** It counts district one's classes that carry no district label. Such a class works today and **stops working the moment the demo's record is written.** Label them first, then run readiness again. Never go on to step 4 while line 3 counts even one.
2. District one's own copy of the shared settings (step 2), then the rules lane's order in gap 7.
3. Only then the demo's record (step 4), and its people.

### 1. Before the demo exists

| # | Command | What it printed | Time | By hand |
|---|---|---|---|---|
| 1 | `backfill-district --count-all --project <p> --district <first> --out <private>/count.json` | Every collection complete | 1.6 s | |
| 2 | `copy-district-settings --project <p> --district <first>`, then `--execute --confirm-project <p> --plan <n> --operator "<you>" --out <private>/copy` | District one's shared settings copied under its own record | 0.7 + 0.8 s | The owner's yes. **Without it, readiness says NOT READY on line 4 as soon as real settings exist** |
| 3 | `district-readiness --district <first> --project <p> --expect enforced=true` | READY | 1.6 s | Read each line. **Line 3 must say none** |

### 2. The profile file and the record

The file is `tests/integration/demoDistrictRehearsal/demo-district.profile.json`: id `mathmaster-demo`, `demo: true`, every optional tool off, one made-up email domain. Put the real demo domain in a private copy.

| # | Command | What it printed | Time | By hand |
|---|---|---|---|---|
| 4 | `write-district-record --profile <private>/demo-district.json --project <p>` | The record and its plan number. Nothing written | 0.3 s | Set the email domain in the file |
| 5 | The same with `--execute --confirm-project <p> --plan <n> --operator "<you>" --out <private>/record`, and no count | **REFUSED.** "Another district already has a record… written only once the current district is complete" (exit 1) | 0.7 s | Expected |
| 6 | `backfill-district --count-all …` again, for a fresh count | Complete | 1.2 s | |
| 7 | Step 5 with `--completeness <private>/count-2.json` | Written: active, demo, 0-day wait | 0.8 s | Keep the receipt. Wait a minute: servers keep the district list that long |

### 3. Its people

| # | Command | What it printed | Time | By hand |
|---|---|---|---|---|
| 8 | `district-readiness --district <first> --project <p> --expect enforced=true --json` saved to a file | READY | 1.4 s | |
| 9 | `write-demo-people --input <private>/people.json --project <p> --confirm-project <p> --operator-email <you@…> --readiness <file> --out <private>/plan` | 2 teachers, 2 classes, 5 students with made-up names, 7 settings, and the sentence to type | 0.8 s | Write the input file: teachers' addresses, classes, their periods (1 to 8), how many students in each |
| 10 | The same with `--execute --plan <n> --operator "<you>" --confirm "WRITE 7 DEMO PEOPLE TO mathmaster-demo"` | Written, the demo's own settings with them, and 10 lines in the administrators' log | 0.9 s | Make each teacher's Google account on the demo domain |
| 11 | Adding people a week later: step 9 with `--add`, an input that holds only the new people, and a new `--out`; then step 10's options, with `--confirm "ADD 3 DEMO PEOPLE TO mathmaster-demo"` | One teacher, one class and two students added. Without `--add` it is refused, as before | 0.7 + 0.8 s | Make the new teacher's Google account. Keep `--out`: the undo reads it |
| 11b | Taking them back, only while nobody has used them: `undo-demo-people --run <that --out> --project <p>`, then with `--execute --confirm-project <p> --plan <n> --operator-email <e> --operator "<you>" --confirm "REMOVE 3 DEMO PEOPLE FROM mathmaster-demo" --out <new folder>` | Taken back; the administrators' log keeps both | 1.0 + 1.4 s | Nothing |

### 4. Signing in and using it

| What | What happened |
|---|---|
| Teacher | Signed in as a teacher of the demo. **Sees every class of the demo, not only their own** |
| Student | ID, class code and a new PIN; after that ID and PIN only |
| Someone on the demo domain with no staff record | Let in no further than "Connect your account" |
| **Administrator** | **Not possible.** A staff record saying "district administrator" is a plain teacher on `main`. With the role switch stood in as on, the sign-in says administrator and all five administrator actions tried are still refused |
| A lesson | Made in the browser's own way with the demo's district: saved. With no district, or district one's: refused. Two students answered; the server graded 100/100 and 100/0. The teacher gave credit for one answer and a zero to a third student: accepted |
| Live Challenge | 3 students, 2 rounds, 8.6 s. Every record it made says the demo |
| Reports that work | Gradebook, assignment evidence, match report, weekly path, late passes, one student's case evidence |
| Tools that are off | TEAMS, discipline, Google Classroom, AI lesson writing and test item analysis answer "This is not turned on for your district." |

In a real browser, the demo student saw only the demo lesson and opened it to a question. The demo teacher opened all 23 places in the menu (the first, classic view). No name of district one appeared on any, and none of the demo's appeared for district one's teacher.

**Before patch 6, three screens looked bad to a visitor:** Google Classroom and the Discipline Tracker opened on a red box, and Grade Export offered "Automatic TEAMS sync". With patch 6 the demo teacher walked every place of the classic view and every tab of the new one:

- the menus leave out Google Classroom and the Discipline Tracker, and their addresses open Home;
- no teacher's screen names TEAMS, Google Classroom, SchoolStatus, Frontline or the Discipline Tracker;
- no screen asks the server for a tool that is off;
- **one red notice is left,** on Points & passes in the new view: "Could not read the marking periods". The rules lane's browser work ends it (gap 7).

A demo teacher can neither read nor save district one's bell schedule, marking periods or Library folders. The demo has its own (gap 7).

### 5. Neither district sees the other

- **Rules:** a teacher and a student of each district, and district one's administrator, each tried 20 reads, lists and writes on the other's records. All refused.
- **Callables:** 176 were asked by a teacher and by a student of one district, with the other's record ids. None changed or returned a record of the other district, apart from two that are open on purpose: a Classroom launch link, and signing in with a student's own ID and PIN. Four more tell a student only that a lesson id exists. Four Classroom publishing callables gave any teacher another district's lesson title; patch 2 closes them.
- **District one's administrator** is one account that passes every teacher check. Before the patch it reached the demo through 83 of 176 callables: it could change a demo grade, reset a demo PIN and see live class codes. After the patch: none. Ten administrator-only callables, which the sweep cannot judge, were tried by the real administrator on the demo's people and refused with nothing written.

### 6. The way back, the same day

| # | Command | What it printed | Time |
|---|---|---|---|
| 12 | `mark-district-ended --project <p> --district mathmaster-demo --ended-at <today>`, then with `--execute --confirm-project <p> --plan <n> --operator "<you>" --out <private>/ended --i-understand-this-writes` | Marked ended | 0.7 + 0.7 s |
| 13 | `export-district-data --district mathmaster-demo --execute --project <p> --out <private>/export --operator "<you>"` | 93 records, complete | 1.3 s |
| 14 | `verify-district-export <private>/export` | Whole | 0.3 s |
| 15 | `purge-district-data --district mathmaster-demo --export <private>/export --project <p>`, then with `--execute --i-understand-this-deletes --operator "<you>" --out <private>/purged` | "Deleted 93 records". If it says NOT COMPLETE, it lists the records left in `<private>/purged/not-deleted-changed-since-export.txt`. **Delete by hand any `authThrottle/` line in it**: the next export may no longer know whose it was. Then export and purge again | 0.7 + 1.7 s |
| 16 | `purge-district-accounts` with the same `--district`, `--export` and `--project`; then `--execute --bucket <bucket> --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator "<you>" --out <private>/accounts`; then the same with `--plan <n>` | "Deleted 3 student and 3 teacher sign-in accounts and 0 stored files" | 0.9 + 0.8 + 0.8 s |
| 17 | **An hour later:** steps 13, 14 and 15 again, into new folders | "Deleted 1 records" | 3 s |

About 8 seconds of tools; allow 20 minutes to read each plan, and the hour before step 17.

**After it:** only the demo's own ended record and its settings are left. Every district one record and sign-in account was unchanged, compared byte for byte.

**Why step 17:** a teacher whose browser is still open can read and save for up to an hour after the end mark, even after the deletion. The server's callables refuse them at once; the database does not until their sign-in runs out. The rehearsal left one such lesson on purpose, and step 17 removed it.

**To open it again:** `mark-district-ended --undo --receipt <private>/ended/district-end-receipt.json`, then steps 8 to 10. Rehearsed, and emptied a second time.

### 7. Between two visiting groups

One demo, at most two visiting districts a week. **Start at least two hours before the next group.** Commands are in the sections above; use a new, empty folder for every `--out`.

| # | Do this | Why |
|---|---|---|
| 1 | Tell the group its time is over. Steps 12 to 16: end mark, export, verify, purge the data, purge the accounts | Everything the group made is deleted, with its students' PINs, class codes and sign-ins |
| 2 | **By hand, once step 1 has finished: change the password of all six teacher accounts** in the demo domain's Google console, and sign each account out there. Write the six new passwords down for step 8 | Step 1 ends every sign-in, but whoever still knows a password can sign in again at the same address. The hour in step 3 counts from the end of this step |
| 3 | **Wait one hour** | A browser left open can still read and save until then. If the demo were filled again sooner, it could read the next group's people |
| 4 | Step 17: export, verify and purge once more | Clears anything saved in that hour |
| 5 | `mark-district-ended --undo` with the receipt of step 1, dry run then `--execute` | Opens the empty demo |
| 6 | Step 8 (readiness), then steps 9 and 10 with the same input file | The same 6 classes and 60 students, and the demo's own settings as new |
| 7 | Load the sample lessons again (gap 14). Sign in as one teacher and look at the class and the lesson list | The purge took the lessons too |
| 8 | Give the new group the six passwords set in step 2. Its teachers make new class codes | The old passwords, PINs and codes no longer work |

**Can the terminal end every open sign-in of the group? It already does, in step 1.** `purge-district-accounts` ends each sign-in of the demo, then deletes the account, teachers and students alike. No new command is needed. Two things it cannot do:

- **It cannot end the last hour.** A browser that is open keeps its present sign-in until that runs out. Hence step 3.
- **It cannot stop a teacher signing in again** with a Google password they still know, once the same address is filled again. Hence step 2, by hand.

**Decided by the owner (Q617): one set of six Google accounts,** with their passwords changed by hand between groups. The order matters: sign-ins ended and accounts deleted, then the passwords, then the hour's wait, then the filling. **Never fill the demo while an old password still works.** The change itself could not be rehearsed: the emulator has no Google console.

**Proved on the emulators** (test 12 of the rehearsal), with 6 teachers, 6 classes and 60 students each time, filled three times:

- The second filling was the same as the first, record for record, though group one had changed the bell schedule.
- Group two's teacher found no lesson of group one. Group one's PIN and class code were refused.
- A lesson was loaded again by a teacher's own save, and a student of the new group answered it.
- Group one's sign-in could not be renewed once its accounts were deleted. Until its hour ran out, its open browser did read a student of group two: that is why step 3 comes before step 5.
- Group one's teacher, with the same address and the old password, **was let in again** beside group two.
- With the other set of addresses, the old address and password gave no role and read nothing.
- District one was byte for byte as it was, sign-in accounts included.

Not proved there: Google's console itself. The emulator stands in for a Google sign-in with a password of its own.

The input is `tests/integration/demoDistrictRehearsal/demo-people.first-run.json`. Copy it outside the repository and put in the real demo domain; the people tool asks for the sentence it prints, "WRITE 66 DEMO PEOPLE TO mathmaster-demo".

### 8. A visitor who wants to be a student

**For the guide visitors get.** The steps are the ones in the app's own guide, "Get your students signed in for the first time". The browser rehearsal did them with a made-up student.

1. Signed in as a demo teacher, open **Setup**, then **Accounts**. In the classic menu it is **Student Access**.
2. Under **Class join codes**, find your class and press **Create code**. If it already has one, use that one: a new code stops the old one.
3. Under **Student sign-in**, choose a student who says **No PIN yet**. Note their ID.
4. In another browser, or a private window, open the sign-in page. Choose **I'm a student**, then **First time here?**
5. Type the student ID and the class code, make up a PIN and type it twice. Press **Set my PIN and sign in**. After that, the ID and PIN are enough.

If someone has already used that student, choose another, or press **Reset PIN** on their row.

**Tell every visitor:**

- **The demo is shared.** Others in your group see the same classes, lessons and student work, and can change them. Use the class you were given.
- **Never type a real student's name, ID or work.** Every student here is made up.
- **Everything is deleted when your group's time ends:** lessons, answers, grades, student PINs and class codes. Nothing can be brought back for you.

The emptying in section 7 covers students' work and sign-ins as it does teachers': test 12 shows a student's PIN and class code refused afterwards, and none of their work left.

## The gaps, most serious first

The times are my estimates.

| # | Gap | Who closes it | How long |
|---|---|---|---|
| 1 | **A demo teacher could change district one's bell schedule, marking periods, Library folders, course profiles, pacing, weekly goals and skill settings.** They are one shared copy, and the rules let any teacher save them | **The rules lane holds the final text** (`claude/lane-rules-promotion-december-26`, `8cb46b1f4`), which replaces patch 1: only the one district named in the rules' flag document reads or saves them. Whoever turns the flag on by hand must also write `sharedSettingsDistrict`, district one's id; the tool then needs `--shared-settings-district <id>` | Review: 1 hour |
| 2 | **District one's administrator could read and change the demo** through 83 callables, sometimes half-way: a refused "stop this teacher" had already locked the account | **Patched here** (`functions/lib/administratorDistrict.js`; the decision was Q40). Goes in with or after R2, before the demo's record. Also, the lists no longer lose a record that names no district (audit eight) | Review: half a day |
| 3 | **The way back refused to run at all** once real shared settings exist: the export called itself incomplete, and the purge refuses an incomplete export | **Patched here** (`scripts/lib/districtExport.mjs`, for the demo only). It never takes a shared document, and stays incomplete beside one that names a district or holds records | Review: 1 hour |
| 4 | **No administrator is possible in the demo.** Accepted by the owner for 15 January: coordinators see the teacher's screens | The roles lane, later | See below |
| 5 | Tools that are off were still in the menu, and two opened on a red error | **Closed here** (patch 6), off until its switch goes on | Review: half a day |
| 6 | People could be added once: a second run was refused | **Closed here** (patch 4: `write-demo-people --add` and `undo-demo-people`) | Review: half a day |
| 7 | The demo had no bells, marking periods or folders of its own | **Closed.** They are written by patch 5, and read and saved by the rules lane's screens. Rehearsed together | Its release, before the demo's record |
| 7b | A class whose period was typed "1" got no bell: every screen calls it "Period 1" | **Closed here** (patch 5): stored as "Period 1", and anything but 1 to 8 is refused | With gap 7 |
| 8 | Once R5 is on, an administrator whose own staff record names no district is refused everywhere | **Closed on the R2 branch:** readiness lines 23 (the administrator) and 24 (every staff account) count this and name nobody | None |
| 9 | Four callables tell a student whether another district's lesson id exists, and nothing more. A Classroom launch link gives anyone who has it the lesson's title and due date, by design | The server lane, later | Small |
| 10 | People still signed in can save for up to an hour after the end | Step 17 above. Nothing to build | None |
| 11 | District one's administrator who types a demo address that has no staff record yet makes a district one teacher of it | Operator's care: use only the people tool | A small check later |
| 12 | A sign-in account on the demo domain that never had a staff record is not deleted | By hand in the console | Minutes |
| 13 | Nothing on the screen says "this is the demo" | The browser lane. Not in patch 6 | Hours |
| 14 | The Library is empty: no lesson and no sample work | The lessons are chosen (Q188) and the sample work is being designed (Q199). Someone must load them by hand, and open each in **Review / Edit Setup** once: a lesson with no course, or a question with no expected answer, is refused there | 1 hour by hand |
| 15 | `write-district-record` does not look at the rules' flag. Written too early, the demo would stand under one-district rules | R4's branch closes it. Until then, step 3's `--expect enforced=true` | Done in R4 |
| 16 | A demo student's My Rewards named TEAMS in two sentences, and more while using a Practice Pass; a grade's explanation and past weeks named Google Classroom | **Closed here** (patch 7), behind the same switch as patch 6 | Review: hours |
| 17 | About 25 teacher's sentences still named TEAMS or Google Classroom: a Test's grade, an integrity review, a student's district ID, Recovery, the lesson check, an evidence report | **Closed here** (patches 8 and 9), behind the same switch. Left as it is: the request a teacher copies to an outside AI for missing notes, which still names Google Classroom because the answer's format does | Review: hours |
| 18 | A demo student's sign-in waited for one more answer from the server, with no time limit, and a failed answer left district one's words | **Closed here** (patch 10): five seconds at most, then they go in with every connected tool hidden. District one's students ask nothing and wait for nothing | Review: 1 hour |
| 19 | **One mistyped student ID stopped the emptying.** The server counts a wrong guess at an ID nobody has with no district, on purpose. One such record made the demo's export NOT COMPLETE, and both deletions refused. The release page's author found it; this rehearsal had never mistyped an ID | **Closed by patch 07 of the folder.** Needed before the first visitors, not before the record | Review: 1 hour |

### The larger ones

**4. An administrator for the demo.** The roles lane has finished and audited 17 patches (`slice-patches/main-94ba51c2b/` on `claude/lane-roles-district-admins`), which the integrator has still to open one at a time. This rehearsal shows that the label alone is not enough: with it on, the audit log, saving a class, creating and moving a student and staff access are all still refused, so those patches must also open the screens' callables to a district administrator. After that, someone must write the first administrator's staff record by hand, because no tool does. This cannot be promised for 15 January.

**5. Screens that fit the district (closed).** The app has district one's list of tools built into it, and a browser may not read a district's record. With patch 6 the sign-in answer (`resolveSignedInRole`) tells a teacher of any other district their own list, and the teacher's screens start on it. For a teacher of district one the answer is what it always was. The browser half waits behind `SCREENS_FOLLOW_DISTRICT`, which ships off. **Someone must turn it on, in a release of its own, before the first visitor.** With it on, a first load grows by about 0.1 KB.

The screens hide; the server still refuses. The Practice Pass limit is hidden too, because it is kept with the gradebook sync's settings.

**6. Adding people later (closed).** With `--add` the input holds only what is new: a new teacher with a class, a class for a teacher already there, or `{ "addTo": "<class id>", "students": 3 }` for more students in a class. Class numbers, student ids and names go on from the last ones used. Nobody already there is changed. The limits (10 teachers, 10 classes, 200 students) count those already there. The undo removes exactly one such run, and refuses once anyone in it has signed in, changed or been named by another record. After that, the way back is the whole district's.

**7. Settings of its own.** The first run of the people tool now writes the demo's own seven settings: eight 45-minute periods every weekday from 8:15 to 3:20, six marking periods with the fourth open, four Library folders for each course, and pacing at part 5 of 8. A demo teacher can change them. The server, asked for the demo, read these and not district one's; asked for district one, it read district one's.

**The order is the rules lane's** (`docs/plans/2026-12-26-shared-settings-by-district.md`): the screens' switch `OWN_SETTINGS`, district one's copy, `readDistrictSettings`, the rules' flag, then the demo's record, its seven settings and its people. The people tool writes the seven settings in the same run as the people, so the last two are one step. The readiness check refuses to go on while `OWN_SETTINGS` is off: the rehearsal met that refusal.

A class added later with `--add` starts at the built-in pacing, and its period keeps the course the first run gave it. Its teacher can change both.

## The owner's answers, 27 December

| Question | Answer |
|---|---|
| May the demo open on 15 January with no administrator? (Q592) | Yes: the teacher's screens, with no administrator |
| May a visitor also sign in as a made-up student? (Q609) | Yes. How: section 8. Patch 7 goes with it |
| Hide the tools that are off before any visitor signs in? (Q593) | Yes: patches 6, 7 and 8 |
| The owner's own administrator account cannot help a demo teacher or student (Q594) | Accepted. **The training guide should say:** "The MathMaster administrator cannot see or change anything in the demo. A demo teacher can reset a student's PIN. For anything else, ask the operator" |
| May visiting districts share one demo? (Q595) | Yes: at most two a week, emptied between groups (section 7) |
| How many people in the first run? (Q596) | 6 teachers, 6 classes, 60 students (`demo-people.first-run.json`) |
| Two sets of teacher addresses in turn, or change six passwords between groups? (Q617) | One set of six accounts; passwords changed by hand between groups (section 7, step 2) |
| Does the demo use the real district's bells? (Q597) | Withdrawn. It has its own settings |

None of these is a yes to write anything on the live project.

## What was not tried

- **The real project, and real sizes.** Every time above is from emulators.
- **R5, R6 and R7 as they will be merged:** their switches were stand-ins.
- **Signing in with Google.** The emulator stands in for it; in the browser the teacher was handed a sign-in.
- **Automatic jobs and record triggers** (nightly jobs, late results). They do not run in this harness. The existing two-district suites measure them.
- **Stored files.** The demo had none, so their deletion was not shown to work here.
- **Uploading a lesson file through the teacher's screens,** a phone or tablet, and a Live Challenge played on screen. The game was played through its callables.
- **Two demo groups at once,** or more than 3 students in a game.
- `listClassTechniqueStages`, which is switched off.

## The new R2, checked for a demo class (`2cac729c3`)

R2 now takes a class with no district label as district one's, while only one district is known. I checked that a demo class cannot be taken that way:

- **Every demo class carries the demo's label.** The people tool writes it, and refuses to run before the demo's record is active.
- A class with the demo's label was never on district one's list: before the demo's record, with it active, or with it ended.
- A class with no label whose teacher's staff record says the demo was refused each time.
- **One thing to know:** a class of district one with no label works until the demo's record is written, then stops. The readiness report (line 3 of what it prints) counts such classes. It must say none. This is point 1 of the safe order at the top of the steps.

Patches 3 to 11 apply on it without a conflict, and their tests pass there.

## On R2's final commit (`4e2e566c7`), 27 December

- **The folder to build from** is `slice-patches/demo-district-on-r2/`: patches 6 to 11, recut in order, with their trees and sha256s in its README. No line of code or test changed. Patches 3, 4 and 5 are in the after-release set.
- **Audit eight accepted the folder** and the one settled clash with the after-release set (`30da527d0e`).
- **The whole platform suite passes** on R2 with the folder (24,820 tests), and with the after-release set (`30a30e5c8`) on top (24,877). `testsAffected.test.mjs` failed in both runs for want of the full git history; with it fetched, it passes on both.
- **With the switch off, the built site is the same as R2's**, file for file.
- **The whole path was rehearsed again: 13 of 13.** Record, fill, a visitor's day, emptying, fill again. The browser journey passes too: 54 checks. Both ran on R2, the folder, the after-release set and the rules lane's branch (`1f941654f`) joined in a scratch copy that was not pushed. The later switches were stood in on, as before.

**The rules lane's branch clashes with R2 and the after-release set.** Whoever joins it for real will meet these; I kept both sides' code in the scratch copy:

| File | What clashes | How I settled it |
|---|---|---|
| `firestore.rules` | An assignment's create and update: the after-release set refuses `lessonRules`, the rules lane adds the district | Both conditions |
| `vite.config.js` | Two lists of build switches | Both lists |
| `scripts/lib/districtReadiness.mjs` | The imports | R2's, with `resolveDistrictProfile` added |
| `tests/platform/districtReadiness.test.mjs` | The made-up switches | R2's, with the browser's switches added |
| `tests/integration/districtReadiness/districtReadiness.test.mjs` | New lines in one test | Both |
| Two pages in `docs/plans` | Text | Not settled: one side taken as it was |

The rules tests and the readiness report's emulator test were not run on that scratch copy.

## The patches

In `slice-patches/demo-district/`, for audit eight. All that touches the server is behind `requestDistrictFromAccount` (off until R2).

| File | Applies on | What it does |
|---|---|---|
| `patch-2-administrator-held-to-its-district.patch` | Already on the R2 branch | Gap 2 |
| `patch-3-export-of-the-demo.patch` | `main` `7205e19b49f0`, alone | Gap 3 |
| `patch-4-adding-demo-people.patch` | On patch 3: without it the undo always refuses in a project with real shared settings | Gap 6. Its undo deletes records. Audit eight found five points on 27 December; all are answered in this cut |
| `patch-5-the-demos-own-settings.patch` | On patch 4 | Gaps 7 and 7b |
| `patch-6-the-demos-own-screens.patch` | `main` `7205e19b49f0`, alone; also with patches 3 to 5, and on the R2 join with patch 2 | Gap 5. The browser half is behind `SCREENS_FOLLOW_DISTRICT`, off; the server half answers only a teacher of another district |
| `patch-7-no-word-of-a-tool-the-demo-lacks.patch` | On patch 6 | Gap 16: the student's screens, and a pass's words on the teacher's. Behind `SCREENS_FOLLOW_DISTRICT` too |
| `patch-8-no-word-of-them-on-a-teachers-screen.patch` | On patch 7 | Gap 17: the last teacher's sentences, only for a district without the tools. Browser only, behind the same switch |
| `patch-9-the-last-three-sentences.patch` | On patch 8 | What audit eight found in 7 and 8: three more sentences (the safety hold, and a two-column grade file, twice), and tests for the two planted faults that no test had caught |
| `patch-10-a-limit-on-the-students-wait.patch` | On patch 9 | Gap 18. Browser only, behind the same switch |
| `patch-11-the-second-student-keeps-the-page.patch` | On patch 10; needed before the switch goes on | A second student who signs in on the same page during the first one's wait was put out by the first one's late answer. Found by audit eight. One line and its test |

Patch 1 is withdrawn: the rules lane's text replaces it, and is merged here so the rehearsal runs on it.

## A mistyped student ID, 27 December (gap 19)

- **Seen first:** with one ID mistyped on the sign-in screen, the rehearsal failed at steps 10, 11 and 12, at the export.
- **The mend:** the export and the counting tools now read one list of the records that carry no district by design, `scripts/lib/recordsWithoutDistrict.mjs`. It holds two kinds, both counts of wrong guesses: at a typed student ID, and by a Google account not linked yet.
- **Such a count is left where it is** and no longer stops anything. The export says how many it left.
- **Unless it names one of the district's own people.** Then it is theirs, and is exported and deleted with them.
- **Anything else without a district still stops the export:** another kind of count, a count with any other field, or any other collection.
- **A test fails when the server gains a new kind** that is not on the list.
- **Rehearsed again: 13 of 13,** with an ID mistyped at step 4 and another by group one in step 12. Both counts were still there at the end, unchanged, after every emptying.
- 16 planted faults each turned a test red. 827 related tests and the export's own emulator test (6 of 6) pass. The whole platform suite passes with this patch alone on the after-release set `54ecf00dc`: 24,933 tests. After that run one sentence changed, with its test; the 84 tests of the export and purge pass again. The browser journey was not run again: only the operator's scripts changed.

- **Audit eight accepted the mend** (`b3d76e391c`), after one change it asked for: the sentence in the export's manifest now says that such a count is taken (`d5f03fc538`). It also noted that an old roster entry with an ID in small letters and no sign-in alias would not be matched; the demo has none, as its IDs are numbers.

## Checks on this branch

- **On this branch, with the rules lane's rules and screens (`494cb5580`):** rehearsal 13 of 13.
- **The browser journey** (run again with patch 8 on 27 December) walks both teacher views, the addresses of the tools that are off, a lesson's own menu and setup screens, and the student's screens. It also uses a Practice Pass, saves a bell as a demo teacher, and signs a visitor in as a new student. It passed, with no red notice on the demo teacher's new view. **A correction:** until this last run the question editor and the lesson's setup did not open in it, because the made-up lesson had no course and two questions had no expected answer. The walk had not noticed. Both open now, name no tool the demo lacks, and the walk fails if either is refused.
- **Patch 6:** the site built from `main` with the patch is the same as `main`'s, file for file. With its switch on, first loads stay within the budget. Seven faults planted one at a time each turned a test red. The whole platform suite on `main` with patch 6: 24,708 passed, 2 failed. One was a fault in the patch: its switch had no row in the list of switches. The row is in the final cut, and that test passes. The other is `testsAffected.test.mjs`.
- **Patch 7:** the built site is again the same as `main`'s, file for file. With the switch on, a student's first load grows by 0.7 KB and stays within the budget. Nine planted faults each turned a test red. The whole platform suite on `main` with patches 6 and 7: 24,712 passed, 1 failed, `testsAffected.test.mjs` (below).
- **Patch 8:** the built site is the same as `main`'s, file for file, so district one reads every sentence word for word as today. With the switch on, first loads stay within the budget. 36 planted faults, one for each place the district is asked, each turned a test red. The 202 test files that touch the changed screens found one fault, a sentence an older test keeps whole; the patch now leaves it whole, and that test passes unchanged. The whole platform suite on `main` with patches 6, 7 and 8: 24,715 passed, 1 failed, `testsAffected.test.mjs` (below). Patch 9 came after it and had its related tests only.
- **Patch 9:** the built site is again the same as `main`'s, file for file. 319 related tests pass, and four planted faults each turned a test red.
- **Patch 10:** the built site is the same as `main`'s, file for file. Eight planted faults each turned a test red. In the browser, with a server that never answers, a demo student was in 6 seconds after their PIN was accepted and My Rewards named no missing tool; a district one student was in after 1 second and had asked nothing. The whole journey passes: 54 checks, with patch 11 and its case of two students on one page, which failed before the fix.
- **`main` with patches 3, 4 and 5:** the whole platform suite: 24,711 passed, 1 failed, `testsAffected.test.mjs` (below).
- **R2 with patch 2:** the whole platform suite passes, apart from `testsAffected.test.mjs`.
- **`testsAffected.test.mjs`** needs the full git history, which this copy lacks. Audit eight ran it with the full history on R2, with patch 2 and without: it passes.
- **Run before the last changes and not again:** the sweep, which passed twice with the same result, and callable isolation on R2, 5 of 5.
- Audit eight accepted patches 2, 3, 4 and the new cut of 5. It accepted patches 6 and 7 on 27 December (its record: `8d08227a53`). It accepted patch 8 too (`81f658bb1f`). It accepted patch 9 too (`a085459ce8`): every patch here is accepted. It accepted patch 10 too, asking for patch 11 before the switch goes on (`f1a81ad238`). It accepted patch 11 too (`fcdf2f4e83`), and tried in the browser a student who signs out during the wait: they stay signed out.
