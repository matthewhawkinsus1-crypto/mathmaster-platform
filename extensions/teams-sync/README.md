# MathMaster TEAMS Sync (Chrome extension)

Route E of #612: MathMaster's server plans each change (`teamsSyncStep`, #614),
and this extension carries it out in the teacher's own signed-in DeSoto TEAMS
tab, through TEAMS's own pages. The district password never leaves the
teacher's browser, and the extension holds no MathMaster sign-in: it works
through the teacher's open MathMaster tab (Grade Transfer's
`window.mathmasterTeamsSync`, `src/platform/gradeTransfer/teamsSyncBridge.js`).

It starts from the earlier pilot (`MathMaster-Frontline-Pilot`, one
hard-coded Warm-Up import) and keeps its approach: run small, checked steps in
the TEAMS tab and verify by reading the page back.

## Load it (teacher's Chrome)

1. `chrome://extensions` → turn on **Developer mode** → **Load unpacked** →
   choose this `extensions/teams-sync` folder.
2. Open two tabs: MathMaster on **Grade Transfer**, and DeSoto TEAMS on
   **SIS – Teacher Menu → Enter Classroom Grading**.
3. Press the extension's toolbar button. **Load my classes**, then for each
   class: **Link TEAMS sections** (an inclusion class has two, e.g. `15000/01`
   and `15000-I/01`), **Preview**, then **Sync**.

Leave the TEAMS tab alone while a sync runs; the extension drives it.

## What a sync does

For one class: read each linked section in TEAMS (gradebook and Assignments
pages), publish Grade Transfer's targets for MathMaster's current marking
period, then repeat *step → apply → read back* (`lib/runner.js`) until the
server says done.

Those targets are the same set Grade Export's **Send now** and the server's
30-minute publish (6 am–10 pm Central) send: Grade Transfer builds them once
(`buildSyncTargets`) and the bridge publishes that. Each publish replaces the
class's set, so the three must agree.

| Server operation | In TEAMS (`lib/teamsPage.js`) |
|---|---|
| `createColumn` | Assignments → **Add**, fill Category, Name, dates, Maximum Value, `#Count`; the row saves when focus leaves it |
| `setWeight` | Assignments → edit the row's `#Count` |
| `setColumnDates` | Assignments → the row's Assign Date and Due Date, in the order TEAMS accepts (it reverts an assign date after the due date); the row saves when focus leaves it. Sent when a lesson's due date changes in MathMaster, only for an assignment MathMaster created |
| `deleteColumn` | **Remove from TEAMS** (Grade Export). The extension marks the row in red on the Assignments page and asks you to delete it with TEAMS's own Delete; it waits up to 5 minutes for the row to be gone, then checks the gradebook. It never presses Delete itself: which control deletes was not recorded on DeSoto's TEAMS. Only an assignment MathMaster created, and one with grades only after you confirm how many in Grade Export |
| `importScores` / `clearScores` | Assignments → the row's **Import**: Comma, None, ID column 1, grade column 2, no header, Overwrite as the server says. TEAMS answers on the reloaded page ("Total number of grades added: N", one error per refused line). DeSoto's TEAMS refuses a blank grade, so the server never asks it to clear (`canClearCells: false`) |

Every step checks the page before acting and stops if anything is not as
expected. A stopped run is safe to start again: the server wrote each
operation's intent first, and the next read-back shows what landed.

## Your own TEAMS assignments (match first)

If you entered grades in TEAMS yourself before using the sync, TEAMS already
has your own assignments for those lessons, under your own names ("1. Warm-up:
Nth Roots"). The sync only recognises an assignment by its exact name, so it
would make a second one for each lesson and those grades would count twice.

- **Preview** a class once. It changes nothing in TEAMS, and MathMaster keeps
  the list of assignments TEAMS showed (names and dates only).
- In MathMaster, open **Grade Export → Automatic TEAMS sync → the class →
  Match lessons to assignments already in TEAMS**. Each lesson section is
  suggested its matching assignment where the names agree. Check each one,
  change any, and press **Save matches**.
- A matched lesson goes into your assignment: your #Count and dates stay,
  only final grades are added, and a grade you entered is never changed. A
  lesson left on "New TEAMS assignment" gets one from the sync.
- Until a class's matches are saved once, **Sync** makes no TEAMS assignment
  in a section that already has assignments the sync did not make. The panel
  says "Not synced: … Match lessons …".

## See the gradebook first, and choose what to sync (0.3.2)

Each **Preview** and each **Sync** keeps what TEAMS showed, so Grade Export can
show it: **Grade Export → Automatic TEAMS sync → the class → TEAMS gradebook**.

- It lists every lesson section (in TEAMS, to be made, changes to send, kept as
  TEAMS has it, waiting, removed) and the gradebook by student: what TEAMS has
  now, what it would have after a sync, or only what would change. It is the
  last reading, with its time, and says how many grades changed in MathMaster
  since.
- **Every lesson**, or **only the lessons you check** (one, several, or
  **Sync only this**). It is kept on the server, so any sync of the class (by
  hand or on a timer) sends only what is checked; the others are read and
  mirrored but not written. A lesson removed from TEAMS is removed either way.
- **Send this one now** (each lesson) is the one-time version: the next sync
  sends only that lesson, and once it is in TEAMS your choice applies again.
  It is not kept as your choice, can be cancelled, and lapses after a day if no
  sync comes.
- **How each lesson goes** (each lesson, saved as soon as you choose it):
  **Counted** as before; **#Count 0 (make-up, "MU:")**, made with `#Count` 0
  and a name starting "MU: " and never switched to 1, so it shows in TEAMS
  (parents can see it) and never counts; or **Not sent**, which a sync leaves
  out altogether. To send every lesson except a few, choose Every lesson and
  set those few to Not sent. An assignment already in TEAMS is never renamed;
  one MathMaster made is set to `#Count` 0 when its lesson becomes a make-up,
  and one of your own keeps the `#Count` you gave it. Setting `#Count` from 1
  to 0 on an assignment that already counts has not yet been done on the live
  TEAMS.
- **Extra credit** (0.7.0; owner 2026-12-03, decisions 14-16): a fourth way
  a lesson can go. Its TEAMS assignment is made with **Extra Credit Only** Y
  (#Count 0 while the lesson is open and 1 once it closes, as any counted
  lesson). A lesson made extra credit after students did it: Y is set on the
  assignment MathMaster made, and every grade already there stays. Back to
  Counted: N again, only where MathMaster set Y. An assignment you made in
  TEAMS keeps the setting you gave it. A 0 is never sent for extra credit
  (an integrity decision's 0 still is), and new grades wait until TEAMS
  shows Y. The extension reads Extra Credit Only on every row of the
  Assignments page, your own assignments included, for the students' TEAMS
  card; an older extension cannot, and nothing is made or sent for extra
  credit through it. **Checked on the live TEAMS (2026-12-06, 0.8.1):** the
  column is "Assignment for Extra Credit Only? *" (id
  `lcstgbcaAssgnExtraCredFlg`, a Y/N list right after "Consider for High/Low
  Grade Drop? *"). The extension finds it by that id first, then by that
  header, and chooses Y or N from its list as for High/Low Drop; it stops,
  changing nothing, if it finds none. An ordinary read never stops on it: no
  column, or two candidates, is "not found" and the sync goes on without
  extra credit; only the extra-credit steps refuse two candidates. TEAMS
  takes Y on an assignment that already has grades (no dialog, grades and
  #Count stay). On the gradebook page an extra credit column's header shows
  `EC` instead of `100x1`; its Maximum Value and #Count are read from the
  Assignments row. **How TEAMS counts it (measured):** an extra credit score
  adds score x #Count to its category's earned points and nothing to the
  points possible; #Count 0 has no effect. **Extra credit writes are on**;
  a class's stored `capabilities.extraCreditWrites: false` keeps that one
  class off (`EXTRA_CREDIT_OFF`).
- MathMaster keeps grades in the mirror only for the lessons it sends and the
  students it sends them for. Your other TEAMS assignments stay names and dates
  there (but see the whole gradebook below).

## The whole TEAMS gradebook, with TEAMS's average (0.5.2)

The same **TEAMS gradebook** opens with **the whole TEAMS gradebook**: a copy of
every TEAMS assignment in the open marking period, your own (a district test you
entered by hand) as well as MathMaster's, every grade, and **TEAMS's own
average** for each student. TEAMS's average is the grade that counts.

- It is the last **Preview** or **Sync**, with its time. Each section is kept
  on its own, so a section is copied as soon as it is read.
- Each assignment says whether MathMaster writes it, it is your assignment a
  lesson was matched to, or MathMaster has nothing to do with it. A #Count-0
  assignment says "not counted".
- The average is TEAMS's **Avg** column, read as TEAMS shows it (a whole
  number, or "NG" with no grades). If your gradebook hides the column, no
  average is read, and the copy says so.
- Only students scheduled in the section are kept. A student TEAMS lists who is
  not in the MathMaster class is listed last, by district ID.
- Reading it changes nothing in TEAMS. MathMaster keeps it where only its
  server can read it, and drops it when you unlink the section.
- **Make-ups for grades below 70**: under the gradebook, choose the MathMaster
  assignment that makes up each TEAMS assignment, Daily or Test, yours too.
  One choice covers that assignment in each of the class's TEAMS sections. It
  must be an assignment of this class. Students are sent to it from their own
  TEAMS grades once those are on their screen.

## Due dates and Remove from TEAMS (0.3.0)

- **A due date changed in MathMaster** (Assignments → Dates & Classes) moves
  the TEAMS assignment MathMaster made, in place: its Due Date, and its
  Assign Date only if that would fall after the new due date. A due date
  moved into another TEAMS marking period is not moved: Grade Export lists it
  under "Due dates TEAMS did not take". An assignment you made in TEAMS keeps
  your dates.
- **Remove from TEAMS** (Grade Export → Automatic TEAMS sync → a class →
  "Remove lessons from TEAMS") takes each ticked lesson section's TEAMS
  assignment out of TEAMS: tick as many as you want, press Remove, and answer
  the one question that names them. They go in one request and show as
  removed at once ("Saving…"); one the server refuses is named with the
  reason and stays ticked. The lessons stay in MathMaster. If an assignment
  has grades in TEAMS, Grade Export asks you to type how many before it is
  removed, and asks again if more appear. An assignment you made in TEAMS is left there
  and no longer written to. "Send to TEAMS again" undoes it: the next sync
  creates a new TEAMS assignment.
- **Not yet checked on DeSoto's live TEAMS:** editing the dates of an
  existing row (the same cell editing `addAssignment` was checked with), and
  the guided delete. Check both on one test assignment before relying on them.

## Privacy

The extension sends MathMaster district IDs, grades and TEAMS assignment
facts, which MathMaster already holds. It never sends student names; TEAMS
import errors are reported as an ID and the kind of error only. Its log stays
on the page.

## What is checked, and where

- **Read path, on DeSoto's live TEAMS (2026-11-27, read only):** section
  15041/01 read back with 20 columns (TEAMS ids, names, dates, `#Count`), the
  marking period's dates, and 22 scheduled students (10 dropped students
  listed in TEAMS were correctly left out).
- **The loop, in tests:** `tests/platform/teamsExtensionRunner.test.mjs` runs
  `lib/runner.js` against the server's own `teamsSyncStep` and the synthetic
  TEAMS gradebook (inclusion routing, `#Count` 0 → 1 once, a failed import,
  a busy lease, a preview that changes nothing).
- **The read-back, in tests:** `tests/platform/teamsExtensionReadback.test.mjs`.
- **Write path, on DeSoto's live TEAMS (2026-11-27, test assignments in
  15001/01, each deleted afterwards; no student grade written):**
  - `addAssignment`, the extension's own code end to end, with the fields a
    server `createColumn` carries: Daily, assign 12-01-2026, due 12-02-2026,
    Maximum 100, `#Count` 0. A fresh read of both pages showed exactly that,
    and `newColumnId` found the new column's TEAMS id.
  - `setCount`: 1 → 0 → 1, each confirmed on a fresh read of both pages.
  - The Import dialog with Overwrite Yes, submitted, and TEAMS's answer read.
- **Found by that test, and built in:** choosing a Category resets `#Count`
  (so `#Count` is set last); TEAMS reverts an Assign Date later than the Due
  Date on each edit (so the dates are set in a safe order); a synthetic Tab
  does not close the date editor (so every cell is closed with the grid's
  `editStop`); the Import's answer is a message on the reloaded page; and a
  blank grade in an Overwrite file is refused, so cells cannot be cleared
  through the Import on DeSoto's TEAMS.

## Adding an assignment never writes into another (0.5.3)

On 2026-12-03 a sync renamed a real TEAMS assignment. TEAMS shows the
Assignments page 4-8 s before the grid's rows. The extension pressed Add in
that gap, took a row that arrived late for the new blank row, and typed the
new assignment's category, name, dates and #Count into it. From 0.5.3:

- Nothing is looked up in, or added to, the Assignments grid until its rows
  are there and have stopped changing (`gridLoaded` in `lib/teamsPage.js`):
  at least as many rows as the gradebook just showed assignments, the same
  rows after 1.5 s, and a grid with fewer believed only after 20 s. This
  holds for Add, #Count, dates, Import and Remove.
- After Add there must be exactly one row that was not there before, and it
  must have no name. Otherwise the sync stops with "TEAMS did not add a blank
  assignment row; nothing was changed" before typing anything.
- A name is never typed into a row that has one.
- After saving, the gradebook is read again. If an assignment that was there
  before has another name, the sync stops and names it.
- MathMaster's server also holds a lesson whose own TEAMS assignment (one the
  sync made) now has another name: no dates, #Count, grades or removal go to
  it ("The TEAMS assignment MathMaster made for this lesson now has another
  name in TEAMS. Nothing was sent to it."). An assignment you matched
  yourself is not affected.

Checked on a fake of the two TEAMS pages that loads its rows late
(`tests/platform/teamsExtensionAddAssignment.test.mjs`); the code before the
fix renames an assignment there, as it did live. Not checked on live TEAMS:
whether a blank row left behind by a stopped Add needs clearing by hand, and
whether TEAMS ever shows more than one unsaved row.

## Waiting for a slow TEAMS (0.5.4)

On the afternoon of 2026-12-03 TEAMS answered each grid edit in 1-2 s
instead of 0.1 s, and showed a chosen Category about 5 s after the click.
The extension looked once, about half a second after choosing, found the
cell still empty, and stopped every new assignment with "TEAMS did not take
Daily for rfdDistGbacNm". TEAMS had taken it. From 0.5.4:

- TEAMS counts as busy while one of its own JSON-RPC requests (the grid's
  edits) is out, as well as while its overlay shows. A request out for more
  than a minute is not waited on.
- A value put in a cell is looked for until TEAMS shows it, for up to 20 s,
  before the sync says TEAMS did not take it.

Nothing a stopped attempt did was saved: TEAMS keeps a new row only once it
has a name, and the stopped attempts had none. Checked on the fake TEAMS
pages with every edit answered 5 s late; the code before the fix stops there
with the same message as live.

## The report card: the long game (0.8.0)

**Read report card** (one button per linked class) reads TEAMS's *Section
Report Card Grades* page for each linked section: MP1–MP6, EX1, S1, EX2, SM2
and F. It is read only: the gradebook's link whose text is exactly **Report
Card**, the grid as shown, then TEAMS's own **Return to Search Results**.
It never presses Finalize, Show Values or Initiate Grade Change. Blank cells
stay blank; only Local IDs and grades are sent, never names. MathMaster keeps
one server-only copy per section, and each student sees only their own
semester and year (`docs/plans/2026-12-05-long-game-grades.md`). Run it after
report-card grades post. The combined MathMaster extension (1.1.5) carries the
same page code.

Version note: PR #728 also moves this extension to 0.7.0. This change uses
0.8.0; whichever merges second keeps the higher number.

## Known limits

- One marking period per sync: the one TEAMS opens (the current one). The
  lessons sent are those in MathMaster's current marking period
  (`settings/gradingPeriods`); a lesson whose due date TEAMS's open marking
  period does not contain is not written and shows as "No TEAMS marking period
  contains the due date."
- Roster entry and withdrawal dates are not on the gradebook; a scheduled
  student counts as on the section, a dropped one does not.
- A locked marking period is not detected before acting; TEAMS refuses the
  change and the run stops there.
- No clear on DeSoto's TEAMS: when a lesson closes while a student still has
  a provisional score in TEAMS and no final grade (an extension, a Recovery
  hold), that section's `#Count` stays 0 (the owner's decision, 2026-11-27).
  It switches once the final grade replaces the score, or once the teacher
  clears that cell in TEAMS; the sync shows which students it waits for.

## Attendance (0.5.1)

**Preview attendance** and **Record in MathMaster** read the attendance you
posted in TEAMS into MathMaster, for every class linked to a TEAMS section.

- **It only reads TEAMS.** It opens a posted section, reads it and leaves with
  the roster's own Cancel. It never marks a student and never posts
  (`teamsAttendanceReader.test.mjs` holds it to that).
- Open **Take Classroom Attendance** in TEAMS first. It starts only from that
  list: with a roster open or unsaved changes it stops, so nothing you are
  doing there is disturbed. MathMaster can be on any teacher screen.
- **Nothing is recorded before a Preview of that day.** The preview says what
  would be recorded, how many tardies would go to the Discipline Tracker, and
  any code MathMaster does not know.
- A section whose attendance is not posted is not opened: blank is not present.
- **ADA periods** (DeSoto's 2nd and 5th) are on TEAMS's list only under **View
  All**. When a linked section is not listed, it presses View All, and again
  before opening such a section: every Cancel and Search hides them again.
- **Seating charts.** A class TEAMS opens as a chart is read from its seats, and
  one opened as a list from its rows. It never changes your View menu. A chart
  that leaves out a student (no seat) is not read: seat everyone, or choose
  **Class Roster in List View**.
- The class TEAMS opened is checked by its section (the 6th part of
  `#selectedSection`, not the 8th, which is the period).
- A mark is its type and reason together (`ABS-EXC`, `TDY-TA`). What each means
  is `gradebook.attendanceCodes` in the district profile (`functions/shared/districtProfileData.mjs`),
  confirmed by the teacher. Any other, an absence or tardy with no reason among
  them, leaves the student alone and is named.
- A tardy read for **today** goes to the Discipline Tracker, and to the
  district's form after the period. Undo one in the tracker before then.
- TEAMS's list showed sections only for today and the last school day
  (2026-11-30), so an office change later than that is not seen.
- Reload MathMaster after this deploys: an older tab is refused, because it
  would have recorded a Preview.

### By itself, after you post

**Read attendance by itself after I post it in TEAMS** is off, and can be turned
on only after one **Record** has worked.

- When you are back on the attendance list and a linked class is newly posted,
  a banner counts down 5 seconds. Any click, key or scroll starts the count
  again; **Not now** skips that class. It reads only that class, for today.
- A class whose roster you open is read again when you come back, so a
  correction you post later is picked up. It does not look for TEAMS's Post.
- An **ADA period** is not on the list TEAMS comes back to, so it is offered
  after you had its roster open and did not leave it with Cancel. The read
  presses View All and records it only if it is posted.
- **While it reads, your clicks and keys on TEAMS wait** (a few seconds), by hand
  or by itself, from each page's first instant: nothing you press can reach Post
  on a roster it opened. Unsaved work, or another window in front, holds it off.
- One thing at a time: a grade sync, a read by hand and a read by itself never
  overlap (Chrome's own lock). If a read is cut off (its page closed) with a
  roster open, the banner says to press Cancel there.
- Keep one TEAMS tab and one MathMaster tab open. If MathMaster is not open, or
  a grade sync is running, it says so and offers again the next time.
- It records without a Preview. Tardies go to the Discipline Tracker, then the
  district's form after the period: undo one in the tracker before then.

The rules are in `docs/plans/2026-11-27-teams-attendance-mirror.md`.

## Emails to families: failure notices (0.6.0)

Sends the failure notices (and class-wide messages) the teacher queues in
MathMaster's **Parent Contact → Failure notices**, through TEAMS's own
**Email Parents** screen, with each student's own TEAMS grade attached. Plan:
`docs/plans/2026-12-04-teams-failure-notices.md`.

**Mapped, and TEAMS's answer seen on a real send.** TEAMS's Email Parents
screens were mapped read-only on 2026-12-04, and the owner's own send that day
showed what TEAMS answers
(`docs/plans/2026-12-04-teams-email-parents-map.md`, branch
`claude/teams-email-parents-map-20261204`). The driver is built from that map
(`lib/teamsEmailPage.js` in the page, `lib/teamsEmailDriver.js` around it).
Nothing has been sent through the extension yet.

TEAMS answers a Send by reloading the same form with **"Email was sent!"**.
Only that, on the new page, makes the email **sent** (and writes one Parent
Contacts record per student). An error line, another page, or no answer within
a minute makes it **unknown**: check TEAMS and press **It was sent** or **Send
again** in Parent Contact. TEAMS leaves Send enabled on its answer page, so the
extension closes that tab at once and never presses it again.

The owner confirmed (2026-12-04): TEAMS sends **one email per parent**, each
with only their own student's report (the current TEAMS grade, assignment by
assignment), and no parent sees who else was emailed. *Copy Teacher on All
Emails?* is set to **No**: Yes sends the teacher one copy per parent email,
which floods the inbox.

How it works (`lib/teamsEmailRunner.js`; tested against fakes of TEAMS's two
steps in `tests/platform/teamsEmailDriver.test.mjs` and
`tests/platform/teamsEmailRunner.test.mjs`, and the in-page code against fake
HTML in a real browser, `node tests/browser/teamsEmailPage.mjs`):

0.6.1 (review of #701): the switch is TEAMS notices' own (off / on), there is
no test mode (TEAMS has no test recipients), and a send TEAMS confirmed is
saved in the browser until MathMaster records it.

1. Keep a MathMaster tab open, signed in as you, on any screen (every teacher
   screen offers `window.mathmasterTeamsNotices`), and one TEAMS tab.
2. Press **Send queued emails** in this page. One email per TEAMS section:
   - open the section in the gradebook, and open its Email Parents address in
     a tab of the extension's own (TEAMS's button opens a popup, which a
     script cannot);
   - **Select Parents**: a chosen student with no scheduled row with an
     email (dropped, or no parent email) is **skipped**; MathMaster names
     them, with why, so you can call those families. Nobody left: not sent,
     nothing typed. "No selection", then a click on exactly every parent row
     of the other chosen students; read back;
   - **Continue**; **Submit Email**: the "Parents:" names must be exactly the
     selected rows' parents; fill the message (and the subject only if you
     wrote one in MathMaster: TEAMS's own is kept otherwise), choose
     "Individual Progress Report (Secondary)" (each student's own report;
     "No Report" for a class-wide message) and Copy Teacher No; read back:
     anything different and it is **not sent**;
   - read back once more, right before MathMaster's "start";
   - MathMaster says "start" (refused: Send is never pressed), Send is pressed
     **once** (`pressSendOnce`), and the email tab is closed.
3. **"Email was sent!"**: the email is **sent**, and MathMaster writes one
   Parent Contacts record per student sent to. If MathMaster cannot be
   reached then, the report is retried, saved in this browser, and recorded
   the next time this page opens or a run starts: never "unknown". Anything else: **unknown**, the run
   stops, and it waits for you in Parent Contact (*It was sent* writes the
   records; *Send again* queues it again). It is never sent again by itself.

It uses the same TEAMS lock as a sync and an attendance read, so they never
overlap. The log shows email ids, TEAMS sections and counts only.
