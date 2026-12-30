# Closing MathMaster for maintenance

**Date:** Monday 28 December 2026. **For:** the owner. **By:** the maintenance-mode lane, for the integrator. **Status:** a design, third version. You said yes to all nine questions on 28 December (Q661 to Q669). The hold is being built on this lane's own branch, switched off. Nothing here is merged or released, and nothing on this page asks for a release. The second version followed audit ten's review (`docs/handoffs/lanes/audit-ten.md` on `claude/lane-audit-ten`, `ac652834c`); the third adds two parts to section 6: what a restore does to the flag, and how each tool goes on after stopping.

**What the code does was read at `main` `87c8d9fbd`.** File and line numbers are from there. The release pages were read at `d22791500` of `claude/preview-new-student-view` (folder `slice-patches/`), and the district plans at `d16c5721d` of `claude/district-platform-phase2`. "Tried" means tried on this lane's own computer with made-up records. Nothing was tried on the live site. Section 9 lists what was not checked.

**Words used here**

- **Close / reopen:** turn maintenance on / off.
- **Server function:** a small program on the server that the site calls, for example to sign in or hand in an answer.
- **Job:** a server program that runs by the clock, for example the one that turns in work at the deadline.
- **Rules:** the database's own guard. The site reads and saves some things directly, and only the rules stand in between.
- **Tab:** a browser window with MathMaster open.
- **First load:** what a browser must download before the first screen shows.

---

## 1. The answer

**Yes, it can be done, and most of it is small.** All 256 functions a browser calls in the main server package pass through one shared piece of code, and all 17 jobs through another. One check in each closes nearly the whole server. Section 5 names what they do not cover. The flag that closes it is one database record, so closing and reopening need no release.

**Build this first ("the hold"):**

1. A notice that says when MathMaster will close and when it will be back.
2. Between those times, server functions refuse with a plain sentence, everybody but the administrator sees a closed screen, and jobs wait.
3. A tool that looks before it closes. It refuses if a Test or Live Challenge is running, or if any student's deadline or a class period falls inside the closing or just before it.
4. It **reopens by itself** at the stated time, for a release. For a purge or a restore, see question 3.

**Do not start by locking the database rules.** It sounds safest, but it can lose work. If a teacher's laptop was offline when it saved a change, and reconnects while the rules are closed, the change is thrown away for good. I tried it, and that is what happened (section 4). Locking the rules is a second step, for the few jobs that need it, after the site has learned to wait.

**What the hold does not do.** A tab already open could still read, and still save the things the site saves directly, until it shows the closed screen. A tab still running an older version never shows it. So the hold replaces most of today's "nobody is on" confirmations, not all of them.

**It costs** 68 to 93 bytes on the first load, in a trial (section 4, trial 5). Your rule is that you approve that by number.

---

## 2. What exists today that is close

| What | What it stops now | Use for maintenance |
|---|---|---|
| The wrapper on every function the browser calls in the main package (`functions/lib/districtRequest.js:140`) | Nothing, as shipped | **The place for the check.** A test names every wrapped function, so a new one cannot be missed (`tests/platform/districtRequestCoverage.test.mjs`) |
| The wrapper on every job (`functions/lib/districtRequest.js:900`) | Nothing | **The place for "jobs wait"** |
| "Refuse a district that is not active" (`functions/lib/districtRequest.js:171`, `:303`, `:722`; switched off at `functions/shared/districtTenancy.mjs:96`) | When on: function calls and sign-ins of a suspended district, with "Your district cannot use MathMaster right now." | The closest thing we have, and the start of design (c). It does not touch the rules or the jobs |
| Emergency stop for AI (`functions/lib/aiSpend.js:36`) | AI calls, by one database record | Shows the pattern works |
| Live Challenge sweep flag (`functions/shared/liveChallengeServerSweep.mjs:100`) | One part of one job. Only a real true counts, not the word "true" | The same strictness is needed here |
| Transition flags in the rules (`firestore.rules:117`, `:2188`, `:2217`, `:2323`, `:2785`) | Parts of the rules, with no release | Shows that rules can follow a flag. Not used for step 2 any more (section 4, trial 3) |
| The rules-flag tool (`scripts/set-district-rules-flag.mjs`) | Turns one flag on or off. It shows first, asks for a typed name, keeps a receipt and can turn back | The model for the maintenance tool |
| Administrator-only flag changes (`functions/accountsFunctions.js:1636`, `:1883`) | Nothing. They write the flag and an audit record together | The model for a button |
| A feature turned off for a district | Its jobs return without doing anything (for example `functions/gradingFunctions.js:4829`) | Shows that a job can skip a run |
| Pausing a Test | Stops the Test clock and gives the time back (`functions/lib/secureExam.js:110`, `:128`, `:145`) | A later step could pause every Test this way |
| "A newer version is ready" notice (`src/platform/runtime/useBuildFreshness.js`) | Nothing. It never reloads by itself | A place and style for the notice. Its file changes only with a site release, so it cannot carry the closing |
| The release tool (`scripts/release-firebase.mjs`) | Holds the later parts of a release if the earlier parts cannot be proved | It calls the function `platformBuildInfo` to prove itself. **That one must stay open**, or closing would stop the very release it is for |

There is no maintenance mode under any name. One handoff page says so in those words: "There is no maintenance mode: students and teachers can keep writing during a restore" (`docs/handoffs/lanes/review-restore-deletion.md`, about line 194, on the district branch).

### What the release and purge pages ask you to confirm by hand

| Page and line | What it asks | With the hold |
|---|---|---|
| `LIVE-PURGE-PROMPT.md:32` | "Nobody uses the site during steps 2 to 7" | Mostly replaced. Fully only with the rules locked |
| The same page, its "When" part | Run only between 22:05 and 01:45, because the TEAMS job "could put back what the run has just taken out" | **Replaced:** the job waits |
| `NEXT-RELEASE-PROMPT.md:64` | Nobody works for three hours, no Live Challenge, TEAMS sync off, no merges | The first two replaced. **"No merges" stays yours. TEAMS sync off stays** |
| `NEXT-RELEASE-PROMPT.md:120` | All 17 jobs are ENABLED, because two had been paused for the purge | **Replaced:** no job is paused by hand, so none can be forgotten |
| `R2-WITH-THE-SEVEN-RELEASE-PROMPT.md:196` | "Nobody saves anything in the app" | Mostly replaced |
| The R3 to R7 pages, the claims, settings and demo-district pages | "No class is running" in many forms, for example `R4-RELEASE-PROMPT.md:66` | Replaced by the tool's own look at the timetable, and by the closing |
| `RULES-FLAG-SKELETON.md:126-150` | School is out; teachers closed or reloaded; your own windows are closed; nobody in the last 15 minutes of the log | The first is replaced. **The reload stays:** nothing records which version an open tab runs |

---

## 3. What a closing must not break

"At closing" means a person is in the middle of it when MathMaster closes. The middle column is what happens with the hold. The right column is what makes it fair.

| Who or what | At closing, with the hold | What keeps it fair |
|---|---|---|
| **Student signing in with a PIN, or with Google for the first time** | Refused with the sentence and the time. The sign-in screen already shows the server's own words (`src/auth/authErrorText.js`) | Nothing more needed |
| **Student who has used Google sign-in before** | **Not refused.** Their sign-in already says who they are, so no server function is asked (`src/auth/AuthProvider.jsx:131-135`). They get in and see the closed screen | Only the closed screen stops them. It must come up before their work does |
| **Student already signed in** | Coming back calls no server function at the start of the page (`src/auth/AuthProvider.jsx`). They see the closed screen | The screen says their work is safe on this device and to leave it |
| **Teacher already signed in who reloads** | **A trap.** Every page start asks the server who the teacher is, and any failure signs them out (`AuthProvider.jsx:135`, `:172-178`) and clears the drafts kept in that tab | The server must keep answering that one question for a teacher who **signed in before the closing** (the sign-in carries its time). It still checks that they are allowed, and writes nothing. A teacher signing in afresh is refused. Costs 0 first-load bytes |
| **Answers handed in** | Kept on the device and tried again every 10 seconds (`src/App.jsx:3058`; `src/app/student/studentOutbox.js`). They go in after reopening | The refusal must be the "try again later" kind (`unavailable`). Other kinds are taken as a final no by several screens |
| **Work typed but not handed in** | On the device first, copied to the server when it can be (`src/platform/persistence/workspaceDraftSync.js`) | Same |
| **A deadline inside the closing** | Nothing is lost. But an answer given before the deadline that arrives more than 10 minutes after it is held for the teacher to decide (`functions/shared/lateArrivals.mjs:18`, `:33`). A long closing over a deadline could mean a pile of those, and students lose the last minutes they were promised | **The tool refuses to close over a deadline.** Moving deadlines by itself is a later step, if ever |
| **A deadline just before the closing** | The same trap. Due 21:25, finished 21:24 on a weak connection, closed 21:30 to 00:30: the answer arrives at 00:31 and is held, unless the server already had it saved. Without the closing it would have counted | **The tool also looks back 10 minutes** before the closing |
| **A student with more time** | Extensions, extra time and late passes give a student a deadline of their own (`functions/shared/sectionDeadline.mjs:73`, `:91`) | **The tool checks each student's own deadline**, with the same code the server uses, not only the lesson's date |
| **The deadline job** (every minute, `functions/gradingFunctions.js:614`) | Waits. Afterwards it takes everything that came due, judged by when the server had it | Work is turned in late, never lost |
| **A Quiz or Test in progress** | **Unfair as things stand.** The Test clock is the server's and keeps running. Saves wait on the device, but are refused once time is up (`functions/testCycleFunctions.js:128`), and a job then turns in what the server has (`:1320`) | **The tool refuses while a timed Test is running**, and no new Test can start in the last minutes before closing. Later: pause every Test, using the pause that exists |
| **Live Challenge** | The round freezes, and the job that ends old rounds (`functions/liveChallengeFunctions.js:3413`) closes it afterwards | The tool refuses while a room is open. No new room in the last minutes |
| **A teacher's button that asks the server** (publish, grade, import and others) | Refused, with the sentence. Nothing is changed, and the teacher does it again later | The closed screen covers the buttons first, so few will meet this |
| **Teacher edits saved directly** (lessons, sections, attendance and others; about 60 places) | Still saved. The hold does not touch the rules | This is why the hold loses nothing, and also why it is not a full stop |
| **A device offline the whole time** | Sends its saves when it reconnects, as today | Safe with the hold. **Not safe if the rules are locked** (section 4) |
| **Grades to Google Classroom** | The sending job waits. Its waiting list stays (`functions/lib/classroomPushQueue.js`), and the checking jobs look back 14 days (`functions/classroomFunctions.js:4129`, `functions/classroomSectionEntry.js:83`) | Late, not lost |
| **Programs that run when a record is saved** | **Never stopped.** Most have no second try, so a refused one is lost for good (only `gradingFunctions.js:810` and `teachingSettingsFunctions.js:64` try again) | Records can still change for a while after closing. The tool waits for that to end (section 6) |
| **TEAMS publish** (every 30 minutes, 06:00 to 22:00) | Waits. The next run builds the current grades again | Nothing needed |
| **TEAMS sync from a teacher's browser** | Its next step is refused. One step holds its place for 3 minutes (`functions/shared/teamsSyncServer.mjs:72`) | The tool waits until no step is open. "Automatic sync off" stays on the pages |
| **Nightly clean-up jobs** (03:17, 03:41, 04:23) | That night's run is skipped | Read from the code, they work from "older than", so the next night catches up |
| **Weekly Path grades** (Mondays 07:00 only, `functions/mathPathFunctions.js:2112`) | **Skipped for a whole week** | The tool refuses to close over it. It can also be run by hand, class by class, but only in that same week (`:2040`) |
| **Discipline forms** (07:00 to 18:00) | Wait. The job looks for every form still pending, whatever its day (`functions/lib/disciplineFormBatch.js`) | Late, not lost |

---

## 4. What I tried

**1. Can one check close the whole database? Yes.** Of the 131 rules that can allow anything, all 131 go through one shared line, `signedIn()` (`firestore.rules:9`).

**2. Is that safe? Not yet.** On the test database:

| What the browser did | What happened |
|---|---|
| Saved while offline, reconnected while closed | **Refused and thrown away. After reopening it was not on the server** |
| Saved while offline, reconnected after reopening | Saved |
| Had a live list open | The list broke, and did **not** come back after reopening until the page was reloaded |
| Watched the closing flag itself | Saw it close and saw it open |

Teachers are told "It will be sent when the internet is back" (`src/app/teacher/sayIfNotSent.js`). With locked rules that would not be true. The cure is for the site to stop talking to the database while it is closed and to keep its waiting saves. An older tab, or a device that was offline when we closed, cannot be told in time.

**3. The rules have little room left.** The database limits how much each request may look up and work out. I ran the rules tests with the closing check added and MathMaster **open**:

| Where the closing flag lives | Result |
|---|---|
| In a new record | An existing test fails: with every district switch on, a teacher can no longer edit a lesson shared by six classes. The rest of the run was stopped before its end |
| In the record the rules already read (`platformFlags/districtTenancy`) | That works again. Of the 582 tests in `tests/rules`, 581 pass and **one fails:** our own test that keeps every request under 850 of the 1,000 steps the database allows (`tests/rules/heaviestRequests.test.mjs`). Two requests pass that mark: a correction of a support record, and the same six-class lesson. Nobody is refused yet, but the spare room is gone |

Today's rules pass that test. Our rule is not to raise the figure. And the second place has another fault: the tool that turns the district rules back refuses if anything else has changed that record (`scripts/lib/districtRulesFlag.mjs:343-361`). A closing would block it. **So neither record will do.**

**What does work: write the hours into the rules themselves.** For one closing, a copy of today's rules is put out with one changed line: between these two times, only the administrator. It looks nothing up. I tried it:

| Tried | Result |
|---|---|
| A teacher reads and saves during the closing | Refused. The administrator can do both |
| The stated time passes | The teacher can save again, with nothing done by anybody |
| The 850-step test and the six-class lesson, with the hours already over | All 32 tests in those two files pass |

While MathMaster is open, the ordinary rules are in place, unchanged. The price is that each use puts out the rules twice, once to close and once to put the ordinary ones back. I did not run the rest of the rules tests on this copy.

**4. A mistyped flag can lock everybody out.** In my first try, a return time typed as text or as a number refused everybody with no end. With a check that it is a real date and time, both leave MathMaster open. The build needs that check, and a test for it.

**5. First-load bytes.** I built the site with and without a trial notice that loads by itself after sign-in:

| Screen | Today | With the notice | More |
|---|---:|---:|---:|
| Sign-in | 137,716 | 137,784 | **+68** |
| Student home | 666,475 | 666,568 | **+93** |
| Teacher home | 787,118 | 787,208 | **+90** |

The notice itself is about half a kilobyte and loads after the first screen. Final wording should not change the table much, but the real build must be measured again.

**The real notice and closed screen, as built:** **at most +4 bytes on sign-in, and about +41 on student home and teacher home.** Any two builds differ by some bytes by chance (file names, the time of the build), so both builds were measured with those made the same. The trial, measured that way, is +75 on each. About 3 kilobytes more load after the first screen. With the switch off, the build is the same as without it.

---

## 5. The designs, smallest first

### (a) A notice, and most new sign-ins refused

- **What it is:** a banner for everybody signed in ("MathMaster closes at 9:30 PM for an update and is back by 12:30 AM. Finish and submit before then."), and sign-ins that ask the server refused from the closing time.
- **First load:** +68 / +93 / +90 bytes. Without the banner: 0.
- **Rules:** no change. The flag gets a record of its own, `platformFlags/maintenance`, which the rules never read. A record there can already be read by anybody signed in, and written only by the server (`firestore.rules:2819`).
- **Functions:** one new setting, and one check in the sign-in functions.
- **What it does not do:** stop anybody already in. Jobs keep running.
- **Honest worth:** good manners. It replaces no confirmation on any release page.

### (b) Really closed

**Step 1, the hold.** Everything in (a), and:

- **Functions:** one check in the shared wrapper. While closed, a function answers "MathMaster is closed for an update. It will be back by 12:30 AM. Nothing was changed." (Only the screens that really keep work on the device may say that it is safe there.) One check in the job wrapper: the job writes "held" in the log and stops.
- **Always open:** the administrator; `platformBuildInfo`; and the question "who am I" from a teacher who signed in before the closing. If you say yes to question 8, also a short private list of made-up test accounts, so the checks after a release can be done before everybody returns.
- **What people see:** a full-page closed screen with the return time. It covers the work without removing it, and offers no reload button.
- **How the screen knows when to go:** reopening by the clock writes nothing, so an open tab hears nothing. The screen must watch the time itself. A device's own clock can be wrong, so it takes the time from the server, and checks with the server that MathMaster is open before it goes away. The tabs check at slightly different moments, so they do not all arrive at once.
- **First load:** as (a), because the closed screen would be part of the same late piece.
- **Other cost:** each running server program looks at the flag about every 15 to 30 seconds and not on every call. Each open tab reads one small record more.
- **Size:** the wrapper checks, the tool, the closed screen, and their tests. One release to put it in place, switched off.

**What the two wrappers do not cover, and what we do about each:**

| Not covered | What it is | Plan |
|---|---|---|
| Four Path release functions (`functions-path-admin/index.js:84`, `:102`, `:119`, `:130`) | The second server package. Root administrator only | Left open. The page for the work says not to press them |
| The return from Google's Classroom permission page (`functions/classroomFunctions.js:483`) | Has a third wrapper. It saves a teacher's connection | Give that wrapper the same check. The teacher connects again later |
| Two links from Google Classroom (`functions/classroomFunctions.js:2970`, `functions/classroomSectionEntry.js:642`) | They only send people on to the site | Left open. The closed screen meets them there |
| 11 programs that run when a record is saved | See section 3 | Never stopped. We wait for them |
| Everything a page saves directly | About 60 places | Covered by the closed screen, and by the rules only in step 2 |

**Step 2, the rules locked too.** For a purge, a restore, or turning on the district rules, where even one late save matters.

- **Rules:** no lasting change. For each use, a copy with the hours written in is put out, and the ordinary rules are put back afterwards (section 4, trial 3). It needs its own small tool, which the release tool must know about. Unlike step 1, it cannot be undone with one field: reopening early means putting the ordinary rules back.
- **The site first:** it must stop talking to the database on closing and keep its waiting saves. That has to be out long enough that no old tab is left.
- **Cost if rushed:** lost teacher edits, as tried above.
- **Extra protection:** the tool locks the rules only after the hold has been on for a while and the log shows no browser at all. A device that is offline shows in no log, so a small risk stays.

### (c) One district at a time

- **What it is:** the same hold for one district only, so that work on one does not close the other.
- **How:** the same check, asked about the district the request belongs to. Jobs skip that district. Rules look at the district label on the sign-in. The "district not active" switch already does part of this.
- **When it makes sense:** after R7, with a second district really there. Before that there is nothing to separate.
- **What it can never do:** cover a release. A release changes the one site and server everybody shares, so it always needs the whole platform closed. (c) is for one district's import, purge or restore.
- **First load:** the same piece. Not measured.
- **Extra cost:** a second set of tests, to prove that closing one never touches the other.

---

## 6. How it is turned on, proved and turned off

**Who:** the root administrator only, by a tool like the rules-flag tool, and later perhaps a button. Each use needs your yes at the time and leaves a record of who, when and why.

**Before closing, the tool looks and changes nothing.** It refuses if it finds any of these, from **10 minutes before** the closing to 10 minutes after the return time:

- a deadline of any student: lesson, section, Quiz, Test, Recovery or late pass, with that student's own extension or extra time counted;
- a timed Test running, or a Live Challenge room open;
- a class period on the timetable;
- the Monday 07:00 weekly grades, or the end of the Path week.

**A running Test cannot be overridden,** not even in an emergency, until Tests can be paused: its clock runs on and saves are refused. For the others, see question 4. The tool also shows how many browsers used the server in the last 15 minutes. That is a number to look at, not a stop. If the closing is made longer, the tool looks again.

**Closing:** the notice goes up a day ahead if planned, and never less than 30 minutes ahead (question 7). For the last 15 minutes no new Test or Live Challenge can start, no paused Test can go on again (by unlocking it, or by opening its assignment), and no time can be added that runs a Test into the closing. Then the tool looks once more, and closes.

**One narrow case is left open.** If an assignment is both archived and unpublished, with a paused Test, and both are undone at the same instant in those 15 minutes, the Test's clock can go on. Audit ten showed it and asked for no change. To close it, ask again inside `holdCourseTestClocks`, where the clock restarts.

*As built, that is two commands* (`scripts/maintenance-mode.mjs`; each only shows what it would do until it is told to write):

1. `--close` puts the notice up.
2. `--confirm`, in the last 15 minutes, looks again and confirms. **Without it, nothing closes at the time:** MathMaster stays open and the notice goes. So nobody can close it a day ahead and forget to look.

A planned closing cannot be put over a deadline, a class period or an open Live Challenge room at all. A typed reason passes those only in an emergency, and never a running Test.

**Proved on.** Three waits, one after the other:

1. **30 seconds,** for every server program to notice the flag. The build must hold to this figure.
2. **9 minutes,** the longest a function called just before the closing can still run (`timeoutSeconds: 540`, the longest set in the code). This covers jobs too.
3. **9 minutes more,** for programs set off by a record one of those saved at its last moment.

So about 20 minutes, not a moment. The log cannot shorten it, because it shows when a call ended and not what is still running. Then: a function called as an ordinary person is refused, the every-minute jobs say "held", and browsers are only being refused. A page saving directly can still set off a program later. Only step 2 stops that.

**Turned off:** by the tool, by the button, or by itself at the return time.

**Proved off:** the same call answers; the every-minute jobs have run again without errors; any skipped job is listed by name (the tool lists them: before a closing is set, in `--status`, and as MathMaster is opened); answers that were waiting have arrived.

**If something goes wrong:**

| What | What happens |
|---|---|
| Somebody forgets to reopen | It reopens by itself. The check needs a start time and a return time, and counts MathMaster as closed only between them |
| Somebody types a return time a year away in the console | MathMaster is **open**. The limit (4 hours from the start; 12 for a purge or restore, if you say yes to question 3) is in the check itself and not only in the tool. For longer work the tool is run again |
| We go back to a release from before the hold | MathMaster **opens at once**, because the old code does not know the flag. The page for the work must say so |
| The flag is mistyped, half filled in or missing | MathMaster is **open**. My first try got this wrong for a mistyped time (section 4, trial 4), so it needs its own test |
| The server cannot read the flag | It keeps its last answer until the return time. With no last answer, it is open |
| The tool or the computer fails while closed | Set one field to `false` in the Firebase console. No release. The rules-flag page already has the same way back (`RULES-FLAG-SKELETON.md:128`) |
| The new check itself has a fault | One line in the code turns it off, but that does need a release. This is why it ships switched off and is rehearsed first |

**Reopening with a purge, a restore or a labelling half done is not safe,** and a line on a page is not enough to prevent it. So:

- **The purge and label tools check the hold themselves,** before every batch. If MathMaster is open, or less than 15 minutes are left, they stop between batches and say where they stopped. They must be able to go on from there.
- **A restore cannot check.** If it is done by Google's own command, that command knows nothing of our flag, and it may put back an old copy of the flag's record. The page must allow for the longest time it can take, and look at the flag straight after.
- **A purge must never delete the flag's record.**
- Stopping in time still leaves the work half done. That is why question 3 asks whether these closings should stay closed until you say so. If yes, the flag says which kind it is, and that kind has a longer limit in the check: 12 hours, not none.

### What a restore does to the flag

**What is known** (`docs/handoffs/lanes/review-restore-deletion.md` on the district branch, about line 200; not rehearsed on a real project): an import into the live database writes back every record in the export with the same name, and removes nothing. Google's "restore" and "clone" commands write to a new database that the app does not read, so they do not touch the flag at all.

| When the export was made | What an import does to the flag |
|---|---|
| While there was no flag record | Nothing. Today's closing stays |
| While a flag record existed, from an older closing | **Today's closing is replaced by the old one, whose time is over: MathMaster opens in the middle of the restore** |

Four things together prevent that:

1. **Reopening deletes the record,** so an ordinary export has none. The tool also removes one left behind by a closing that ended by the clock.
2. **Every closing carries the time it was set.** A server program or a tab that knows a closing does not accept an older one in its place while that closing lasts. A deleted record, or `closed` set to false, still opens at once.
3. **A guard command runs beside the import.** It watches the record and writes today's closing back within seconds if anything replaces it. A server program that starts in those seconds is why point 2 is not enough alone.
4. **After the import** the tool shows the flag again, and "proved on" is repeated before the next step.

An import is not stopped by our tools and has no half-way point of ours. If it fails, the same import is run again: it writes the same records. MathMaster stays closed until then, at most 12 hours from closing.

### How each purge and label tool goes on after stopping

All of them write in small steps. With `--during-closing`, each asks before every step: is MathMaster closed for data work, did it close at least 19 minutes ago (the three waits above), and are at least 15 minutes left? If not, it stops before that step, says so, and exits with an error. Without that word they work as they do today and read nothing more.

| Tool | One step | What it leaves | How it goes on |
|---|---|---|---|
| Student purge (`scripts/lib/studentPurge.mjs`) | Starting one student, or finishing one. Between the two, the records students share are cleaned **for all of them in one step**, which is not stopped halfway | A journal naming every finished student | The same command with `--resume`. Only unfinished students are sent |
| District purge (`scripts/lib/districtPurge.mjs:353`) | Up to 250 records | A journal, and the export it works from | `--resume` with the same export. It checks the database again: gone is fine, anything new or changed stops it |
| Sign-in account purge (`scripts/lib/districtAccountPurge.mjs:445`) | One account or file | A journal of the reviewed list | `--resume`. An account already gone is passed over |
| Labelling records, both ways (`scripts/lib/districtBackfill.mjs`, `districtBackfillAnchors.mjs`) | One batch (25 or 200 records) | A journal with the last record done, and a list of what was stamped | `--resume` goes on from there. A stamped record is never stamped twice |
| Labelling sign-ins (`scripts/lib/districtClaimsBackfill.mjs`) | One page (100 accounts) | A journal with the page | `--resume`. An account already labelled is counted and left |
| Undoing a labelling (`scripts/lib/districtBackfillUndo.mjs`) | One batch | **No journal and no report when it stops** | The same command again with a **new** `--out`. Records already undone no longer carry the label and are left alone. When stopped by the closing it now writes a report that says it is not complete |

**So stopping is safe for the tools.** It is not a finished state for the school: some students are gone and others are not, or some records are labelled and others are not. That is why these closings stay closed until you say so.

---

## 7. How it fits the district work

- **The release order.** This is new work beside R3 to R7. It should not ride inside one of them, or a fault could not be traced to one change. The first release that carries it cannot be protected by it.
- **The first school week.** The plan is no switch changes from Tuesday 5 to Friday 8 January. The break calendar notes that your own words do not say whether that means whole days or school hours. Closing is a kind of switch, so I read it as covered: **not released, and not used for the first time, that week.** Question 6 asks about an emergency.
- **The switch ledger** (`docs/plans/switch-ledger/`). The code ships off and every changed piece gets its box and its note. The proof for "off" is that nothing reads the flag and nothing is refused.
- **The two-district rules.** Step 1 does not touch them. Step 2 puts out a copy of the rules with the one line every rule goes through changed, so it belongs to the integrator and must pass the full two-district test tables. It should wait until the district rules are on and settled. Neither step touches `platformFlags/districtTenancy`.
- **The release pages.** After one good rehearsal, "no class is running", "nobody uses the site" and "pause these jobs" become "close, prove it is closed". "Nobody merges", "TEAMS sync off" and "ask teachers to reload" stay.
- **The demo district.** Closing the platform closes the demo too. Do not plan a showing over a release.

---

## 8. Recommendation

**Build the hold: (a) and (b) step 1, as one piece, with the looking-first tool and the self-reopening from day one.** (a) alone is not worth its own release. Do not build (b) step 2 or (c) now. The best moment for the hold is after the first school week, in its own release, then one short rehearsed closing in an evening before any real work leans on it.

**Until then,** the hand confirmations on the pages stay as they are. Nothing on this page loosens them.

**Tests it needs**

1. Closed: every wrapped function refuses, except the named open ones. The list comes from the coverage test, so a new function is included by itself. The coverage test also names what no wrapper covers, in both server packages.
2. The refusal is always the "try again later" kind, and carries the return time.
3. Open, missing, mistyped, expired, unreadable and too-long flags: nothing is refused.
4. `platformBuildInfo` answers while closed, and a practice release completes while closed.
5. Each of the 17 jobs waits while closed, and catches up afterwards. The weekly one is named as skipped.
6. Programs that run on a saved record still run.
7. Browser: a student types and submits while closed; after reopening the answer is in, once, with the right time.
8. Browser: a teacher reloads while closed, is not signed out, and keeps the draft. A teacher signing in afresh is refused, and so is one whose access was taken away. A student who has used Google before meets the closed screen.
9. The tool refuses for each reason in section 6, changes nothing when only looking, and turns back. Among the cases: a deadline 5 minutes before the closing, and one student's extension inside it.
10. The closed screen comes and goes without a reload, also at the stated time when nothing is written, and on a device whose clock is an hour wrong. It works with a keyboard, a screen reader and a phone.
11. First-load bytes, measured on the real build.
12. The purge and label tools stop between batches when MathMaster is open or time is short, and go on correctly afterwards.
13. For step 2 only: the offline device from section 4 keeps its save; the full rules tests pass on the copy with its hours over, and refuse everybody but the administrator inside them; the 850-step test passes with its figure unchanged; and the six-class lesson can still be edited with every switch on.

### Questions only the owner can answer (yes or no)

**Answered on 28 December: yes to all nine** (Q661 to Q669, in this order). They are kept here as they were asked.

1. **May the first load grow by about 68 bytes on sign-in, 93 on student home and 90 on teacher home?** I recommend yes. With no, people get only the server's sentence when something is refused.
2. **For a release: should MathMaster always reopen by itself at the stated time, at most 4 hours after closing, even if the work is not finished?** I recommend yes. The person doing the work can make it longer before then.
3. **For a purge, a restore or a labelling: should it stay closed past the stated time until you say so, for at most 12 hours?** I recommend yes. Opening on half-done data does more harm than staying closed, and one field in the console opens it.
4. **Should the tool refuse to close over a student's deadline, a class period or an open Live Challenge, unless a reason is typed in a real emergency?** I recommend yes. A running Test is different: no reason gets past it until Tests can be paused.
5. **Should every teacher be kept out too, with only the administrator let in?** I recommend yes. Please know that the administrator let in is **your own teaching account**, so your open tabs keep saving as well. Close them before a release or a purge.
6. **In a real emergency, may MathMaster be closed between 5 and 8 January, if it has been released and rehearsed by then?** I recommend yes, with your word each time, and no for anything planned.
7. **May planned closings be only between 22:05 and 05:00 on a night before a school day, or at any hour on a day without classes, with the notice up a full day ahead?** I recommend yes. 22:05 is just after the last TEAMS run. An emergency would get at least 30 minutes, which is short on a homework evening.
8. **May a short private list of made-up test accounts get in while it is closed, to check a release before everybody returns?** I recommend yes.
9. **Is it right to build the hold first, and lock the database rules only later?** I recommend yes, because locking them now can lose teachers' saved work.

---

## 9. What was not checked

- The live site and its settings. Everything here is from the code and from trials with made-up records.
- Whether all of the roughly 60 places that save directly behave well under the closed screen. They were counted, not each opened.
- Whether every screen that asks the server shows its sentence well. There are 72 such places in 45 files.
- What happens in TEAMS if a grade was typed there and the report back to MathMaster is refused. The design avoids it by waiting for open steps. It must be tested.
- How long new rules take to reach everybody on the live service (step 2), and what the release tool says about rules it did not put out itself.
- How the purge and label tools go on after stopping halfway, tool by tool. Only the purge tool's batches were found (`scripts/lib/districtPurge.mjs:353`, `:371`).
- What a restore really does to the flag's record.
- The price of the extra database reads.
- How long the server's running programs keep an old answer in practice. The 15 to 30 seconds is a design choice, not a measurement.
- How long the building takes. I have no basis for a number yet.
