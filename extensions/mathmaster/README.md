# MathMaster (Chrome extension)

One extension for the work MathMaster does through the teacher's own signed-in
tabs:

- **TEAMS grades** (route E of #612): MathMaster's server plans each change
  (`teamsSyncStep`), and the extension carries it out in the teacher's DeSoto
  TEAMS tab, through TEAMS's own pages. By hand, one class at a time, or
  **automatically every 30 minutes from 6 am to 10 pm Central**.
- **TEAMS attendance**: the attendance the teacher posted, read into MathMaster
  by hand (Preview, then Record) or **by itself after they post it**.
- **SchoolStatus family messages**: the Discipline Tracker's messages and the
  texts of Parent Contact → Message a family, sent one at a time through the teacher's SchoolStatus tab while the teacher
  watches.

No password leaves the teacher's tabs, and the extension holds no sign-in of
its own: it works through the open MathMaster tab, as the signed-in teacher.

It joins `extensions/teams-sync` (TEAMS Sync, live-checked on DeSoto's TEAMS on
2026-11-27, attendance on 2026-12-01) and `extensions/schoolstatus-messages`
(#620). The owner's plan (2026-11-28): this replaces them once it has synced a
real class correctly with the teacher watching. **Until then both stay in the
project, and their code here is theirs byte for byte**
(`tests/platform/mathmasterExtension.test.mjs`): TEAMS's and attendance's page
mechanics are described in `extensions/teams-sync/README.md`. Change them
there first.

## MathMaster's two teacher views

The extension reads no MathMaster page and opens no MathMaster address. It
calls what MathMaster puts on its own window, which is the same in the classic
view and the new one, so turning the new view on or off changes only where a
teacher finds a screen. `lib/mathmasterPlaces.js` holds those names, both views
in each. This page uses the classic names; in the new view, Grade Export is
**TEAMS**, the Discipline Tracker is **Class → Conduct**, and Parent Contact is
**Families → Contact**.

The last automatic run's line, and the files that match the two older
extensions byte for byte, still use the classic names alone. The extension's page says where those
are in the new view.

## Load it (teacher's Chrome)

`chrome://extensions` → **Developer mode** → **Load unpacked** → this
`extensions/mathmaster` folder. Its toolbar button opens its page.

**Remove or turn off TEAMS Sync and SchoolStatus Messages first.** Extensions
cannot see each other's lock, so two of them could both drive the TEAMS tab.
Nothing set in the old ones carries over: both automatic switches start off.

## TEAMS: automatic sync

Turn on **Sync TEAMS automatically** on the extension's page (it starts off).
Then every 30 minutes, at :05 and :35 from 6 am to 10 pm Central, five
minutes after MathMaster publishes every linked class's grades
(`publishTeamsSyncTargetsOnSchedule`), the extension syncs each linked class:
it reads the class's TEAMS section(s) back and applies what the server plans,
until TEAMS matches (`lib/teams/schedule.js`, `background.js`). A timed run
never publishes; it applies what MathMaster last published.

It needs Chrome open with:

- MathMaster signed in as the teacher, on **any** teacher screen
  (`window.mathmasterTeamsSync` is installed by TeacherWorkspace on every
  teacher screen; Grade Export adds its own **Send now** while it is open);
- DeSoto TEAMS signed in, in one tab.

A run is skipped, and the page says why, when:

- MathMaster or TEAMS is not open (or open twice);
- **the teacher is looking at the TEAMS tab** (a run would navigate it under
  them);
- **what they left there must not be left**: a class roster, unsaved changes, an
  import, or any page but **Enter Classroom Grading** (`whyNotTeams`). What is
  not known to be safe is left alone;
- something else of the extension's is using TEAMS: a sync by hand, linking
  sections, or an attendance read. One lock, Chrome's own (`lib/lock.js`).

All but the first are asked again before each class, and the run stops there
if one is so. The next run tries again. TEAMS signed out stops the run. **Run
now** on the page runs it at once, at any hour, with the teacher there.

**Not checked live yet:** the timer. "Unsaved changes" is TEAMS's own message
(`#changesMessage`), seen on its attendance pages; whether every grading page
shows it is part of that check.

A due date changed in MathMaster moves the TEAMS assignment MathMaster made,
on timed runs as on any other (TEAMS Sync 0.3.0, #625).

**Remove from TEAMS is never done by the timer.** The teacher deletes the row
with TEAMS's own Delete, after the extension marks it, so a timed run tells
MathMaster nobody is watching (`unattended`). The server then holds the
removal, sends nothing and uses none of its three attempts. Grade Export says
it is waiting for you. **Run now**, or **Sync** on the class, with TEAMS
open, carries it out.

## TEAMS: one class by hand

**Load my classes**, then for each class: **Link TEAMS sections** (an
inclusion class has two), **Preview**, then **Sync**. With Grade Export open,
Sync sends its current grades first. On any other screen it uses what
MathMaster last published, and says when that was. Leave the TEAMS tab on
**Enter Classroom Grading**, and alone while a sync runs.

A class whose TEAMS section has assignments the sync did not make is not
synced until its lessons are matched in Grade Export, and a class whose
teacher chose lessons is synced for those only, by hand or on the timer.

Every sync, timed or not, also keeps Grade Export's copy of the whole TEAMS
gradebook with TEAMS's own averages, as TEAMS Sync 0.5.2 does
(`extensions/teams-sync/README.md`, "The whole TEAMS gradebook").

From 1.1.3, adding an assignment never writes into another one, as TEAMS
Sync 0.5.3 (`extensions/teams-sync/README.md`, "Adding an assignment never
writes into another").

From 1.1.4, it waits for a slow TEAMS to show each value it was given, as
TEAMS Sync 0.5.4 ("Waiting for a slow TEAMS").

From 1.2.0, it reads and sets TEAMS's **Extra Credit Only**, as TEAMS Sync
0.7.0 (`extensions/teams-sync/README.md`, "Extra credit").

## TEAMS attendance

As TEAMS Sync 0.5.1 (`extensions/teams-sync/README.md`, "Attendance"): the same
code, under the same lock as the syncs, so a timed sync and a read of
attendance never overlap. The read after posting is off until one **Record**
has worked in this extension.

## SchoolStatus: use

1. In MathMaster, open **Teacher → Student Support → Discipline Tracker** (or
   **Parent Contact → Message a family**), and leave it open
   (`window.mathmasterFamilyMessages`).
2. Open SchoolStatus (`https://secure.schoolstatus.com`) in **one** tab, signed
   in.
3. On the extension's page: the switch (off / **TEST** / **LIVE**) and the
   queue. Press **Send queued messages**, or **Stop** at any time.
4. In **TEST** mode every message stops for you first. The page shows the
   student, the parents and guardians who will get a text, and the exact
   message. It continues only when you press **Send this test message**.

**Every message sent through SchoolStatus reaches a real family's phone.**
Read `docs/plans/2026-11-27-schoolstatus-extension-brief.md` before changing
anything there.

## SchoolStatus: what it does per message

`lib/schoolstatus/runner.js` runs this loop, and the tests in
`tests/platform/schoolStatusExtensionRunner.test.mjs` pin it:

1. Claim the next queued message from MathMaster.
2. Find the student in SchoolStatus:
   - search **Search Students** for the district ID, and expect exactly one result;
   - open the result, and check the profile's **SIS ID #** (leading zeros
     ignored) and the name (first and last);
   - on **Contacts**, list each contact whose relationship is a parent or
     guardian (Mother, Father, Parent, Guardian, Legal Guardian, Step-,
     Foster) and whose **Text** button works.

   Anything else is reported **failed**, with nothing typed.
3. Open the first guardian's Text box and paste the message. In test mode,
   you confirm here.
4. Tell MathMaster `start`. If MathMaster refuses (the message was cancelled,
   the claim lapsed, or the switch changed), Send is never pressed.
5. For each guardian: paste, press **Send** once, and see the new text in the
   conversation. SchoolStatus marks a text it could not deliver
   **undelivered**.
6. Report to MathMaster:
   - **sent** when at least one guardian got it. One Parent Contacts record is
     written, noting "Texted N of M".
   - **failed** when none did.
   - **unknown** when a Send was pressed but its text was not seen. The run
     stops. You check SchoolStatus and choose *It was sent* or *Send again*
     where the message was written: the Discipline Tracker for a discipline
     message, Parent Contact → Message a family for one written there (the
     log says which).
   - A message with a line break is **failed** before anything is typed: a
     SchoolStatus text is one line.

Send is pressed in exactly one place, `pressSendOnce`, and only after
`start` succeeded. It is pressed at most once per guardian per message.
Right before the click, the page checks again that the box is addressed to
that guardian's relationship, holds exactly the message, and that Send is
ready.

The extension's log shows message ids, district IDs and outcomes only. It
never shows names, phone numbers, email addresses or message text.

## SchoolStatus: decisions (owner, 2026-11-27)

- **One text to each parent or guardian**, through the Text button on the
  student's Contacts tab. Not a broadcast.
- **The short message.** SchoolStatus texts hold at most **480 characters**:
  its composer counts "0/480". MathMaster's wording is one short paragraph:
  - who is writing and for which class;
  - what was observed and when;
  - the expectations;
  - "Please review this with …";
  - "Reply here with any questions."

  It never exceeds 480 characters (`FAMILY_TEXT_MAX`,
  `functions/shared/disciplineTracker.mjs`).
- **Translation.** SchoolStatus auto-translates each text to the contact's
  preferred language (its composer shows "Auto-translate to preferred
  language"). The extension leaves that setting alone.
- **Sending starts only when the teacher presses the button.**

## SchoolStatus: checked live, and not yet

Read from SchoolStatus Classic on 2026-11-27 with the teacher. Only structure
was read: names, numbers and message text were masked before anything left
the page.

| Step | Status |
|---|---|
| Signed-in app vs sign-in page (`where`) | checked |
| Search by SIS ID: one result; waits for its own request, because the menu shows the previous search's results for about 1.5 s | checked |
| Open the result; SIS ID # and name match | checked |
| Contacts: relationships, Text buttons | checked (two guardians, Father and Mother) |
| Open a guardian's Text box; 480 limit; clear it | checked; nothing typed |
| Paste the message (`fill`) | **not yet**: needs the test student |
| Press Send; see the new text; read "undelivered" | **not yet**: needs the test student |

**No test student exists yet.** One is needed whose guardian contact in
SchoolStatus is the teacher's own phone, for example a test record from the
district. Until then, nothing is sent, and the live check in the brief waits.
The extension also needs #619 and #620 deployed: production MathMaster has
to have the Discipline Tracker with the family-message queue.
