# The long game: marking periods, semester exams, semesters and the year

Owner, 2026-12-05:

> We should do the other marking periods, Final and the Semester Averages, as I
> want students to begin thinking about the long game, so them seeing this
> information more frequently, also with encouragement, will hopefully help
> them persevere.
>
> ...also make sure we are preparing for the whole-year Final Semester
> average, so students know they can still get credit for both semesters even
> if they are not successful this semester: if the semesters average to a pass
> they can get credit for both. We should also be building in notice
> encouragement on this front, so students that are not passing make sure they
> still try to get every point possible during the marking period, so they can
> be future focused.

## The rules (decided by the owner)

- Six marking periods. **Semester 1** = MP1, MP2, MP3 and the semester exam
  EX1, giving **S1**. **Semester 2** = MP4, MP5, MP6 and EX2, giving **SM2**.
  **F** is the year.
- **S1 = average(MP1, MP2, MP3) × 0.80 + EX1 × 0.20.** SM2 the same with MP4–6
  and EX2. Every class takes EX1 and EX2.
- **Year credit:** each semester is 0.5 credit. If **(S1 + SM2) / 2 ≥ 70** the
  student earns credit for **both** semesters, even if one is below 70. Nothing
  else. Passing is 70.
- MP3 ends Friday, December 18, 2026; EX1 is around then.

### Rounding (owner 2026-12-05: keep the strict reading until checked against TEAMS)

TEAMS shows whole numbers, but the rounding is not confirmed. In
`functions/shared/teamsLongGame.mjs`:

- `GRADE_ROUNDING`: each marking period and each semester grade is a whole
  number, rounded **half up** (69.5 → 70). The exam is a whole number too. The
  average of the three marking periods is **not** rounded before × 0.80.
- `YEAR_AVERAGE_ROUNDED = false`: the year test (S1 + SM2) / 2 ≥ 70 is taken
  literally, unrounded. S1 69 + SM2 70 = 69.5 does **not** count. This is the
  stricter reading: a student is never told the year is safe when it might not
  be. If TEAMS rounds F, flip the constant.

The owner will compare TEAMS's real S1 with this formula after MP3 closes. One
named constant each, so the fix is a one-line change plus its tests.

## What students see

### On Grades: "My year"

Below the TEAMS card, a section that loads only when the student opens
Grades (the code is a separate chunk; the student's first load does not grow):

- A row of six marking periods: MP1, MP2 posted; MP3 **projected** (from the
  TEAMS card's own projected average, labelled "projected"), or "so far" when
  the card shows no projection; MP4–MP6 "later".
- **Semester 1**: S1 if posted; otherwise "about N" with what it rests on.
- **The semester exam**: what EX1 needs for 70, for a B (80) and for an A
  (90). Each is a whole score from 0 to 100, or an honest "already safe" /
  "not reachable even with 100".
- **The year**: what Semester 2 needs for credit for both semesters
  (140 − S1, since both are whole numbers), or "already safe", or "the year
  can't reach 70 from here; Semester 2 still earns its own credit".
- **Every point counts**, concretely: "Raising MP3 from 58 to 68 drops what you
  need next semester from 82 to 79." And: "Every 5 points on the semester exam
  adds 1 point to your semester grade."
- **What is left is still being earned** (review round 2): a projected or
  so-far marking period is not settled, so it stays in what is left. "Already
  safe" means 0 on everything left (the open marking period too) still
  passes; "can't reach 70" means 100 on all of it does not. The exam alone is
  said "if MP3 stays near N". Once EX1 is posted, the need is an MP3 average,
  and the Outlook's exam column says "Taken".
- **Semester 2** (MP4 on): every sentence is about Semester 2 and the year:
  what MP4–MP6 and EX2 need, on each, for the year average to reach 70 with
  the final S1. No Semester 1 or "next semester" words.
- A headline that changes with the situation:
  - **On track** (Semester 1 at or above 70): "You're on track. Keep stacking
    points." A stronger S1 makes Semester 2 easier.
  - **Close** (60–69, and the exam can still pass it): "You're close. The
    semester exam can carry you." with the score.
  - **Still winnable** (Semester 1 will not reach 70, the year can): "The year
    is still winnable." and the number for Semester 2.
  - **Fresh start** (S1 below 40: even 100 in Semester 2 cannot average 70):
    "Semester 2 is a fresh start." Honest, and points at what is still true:
    passing Semester 2 earns its own 0.5 credit.

### A line on the TEAMS card

One sentence under the TEAMS average (same cached answer, no extra call), e.g.
"Long game: the year is still winnable. Every point in MP3 lowers the 82
you'd need next semester." It links to "My year".

### The notice

A student whose **TEAMS average** is below 70 (owner 2026-12-05: the number on
their card and report card, not the projection, which counts missing work as
0; no TEAMS average yet, no notice), whose year can still earn
credit for both semesters, sees an in-app notice on Grades/the TEAMS card:
"MP3 is below 70 right now, but the year is still winnable. Every point you
earn this marking period lowers what you need next semester."

- In-app only. Nothing to parents, no email, no text.
- At most once a day per student per device, dismissible ("Got it"); it comes
  back the next day only while it is still true.
- The teacher can turn it off per class (Grade Export → TEAMS outlook).
  **Default on** (owner 2026-12-05).
- Never when it is not true: not above 70, not when the year is out of reach.

### Wording rules

Short, 9th-grade reading level, encouraging, honest, never shaming. No
"failing", "too late", "hopeless". Say what is true, what to do next, and the
number. Every estimate says "about" or "projected" and the rounding caveat.

What actually helps a struggling 9th grader keep going, and how it is built
in:

1. **A number they can reach**, not just "you're behind": the exam score that
   passes the semester; the Semester 2 average that earns the year.
2. **Cause and effect they can feel**: 10 more MP3 points → N fewer needed next
   semester.
3. **A second chance that is real**: the year rule, said plainly.
4. **Short steps**: the TEAMS card already lists the next steps (make-ups,
   missing work) that raise MP3; "My year" points back to them.
5. **No dead ends**: even when the year cannot reach 70, Semester 2 earns its
   own credit.

## What the teacher sees

- **TEAMS outlook** (Grade Export → TEAMS): three more columns per student:
  **S1** (posted, or projected), **EX1 for 70** (or "safe" / "not reachable"),
  **Year** (Semester 2 needed for credit for both). A switch: "Year-still-
  winnable notice to students below 70" (on/off).
- **View as student** shows exactly the student's own "My year".
- **The extension** (TEAMS Sync 0.8.0; combined MathMaster extension 1.1.5)
  has a **Read report card** button per class. It reads, never writes.

## Data flow

1. The teacher presses **Read report card** in the extension (after report-
   card grades post; MP3's live projection comes from every Sync as before).
2. For each linked section: open the gradebook, click the link whose text is
   exactly **Report Card**, read the grid, press **Return to Search Results**.
   Never Finalize, Show Values or Initiate Grade Change. Blank cells are
   blank; missing columns are noted; rows that do not line up are left out.
   Only the Local ID and the grades leave the page, never names.
3. The extension calls `window.mathmasterTeamsSync.postReportCards` in the
   teacher's MathMaster tab → callable **`postTeamsReportCards`** (teacher of
   record only; linked sections only; checked by
   `normalizeTeamsReportCard`).
4. Stored server-only: `teamsSyncClasses/{classId}/reportCard/{docId}`, one
   document per section, replaced whole; deleted when the section is
   unlinked.
5. **`getMyTeamsGrades`** (unchanged entry point) adds `longGame` to the
   student's one class: their own report-card row (by their own district ID,
   the same way the TEAMS card finds their row), their card's open marking
   period and projected average → `buildLongGame`. **The student page makes no
   extra call.**
6. **`getClassTeamsOutlook`** adds `longGame` columns to each row from the
   same `buildLongGame`.
7. **`setTeamsLongGameNotices`** keeps the teacher's switch on the class.

## Reads

- `postTeamsReportCards`: the class check + 1 read; 1 write per section (≤ 3).
- `getMyTeamsGrades`: **+S reads** (S = linked sections, usually 1) for the
  report cards, read with the gradebook copies and kept for the same minute,
  so a class opening Grades together reads them once.
- `getClassTeamsOutlook`: +S, shared with the same cache.

## Privacy

- The repo has no student data; tests use synthetic IDs and numbers.
- The report card copy is under `teamsSyncClasses`, which the rules close to
  every browser (`allow read, write: if false`). **No rule change is needed.**
- A student's answer holds only their own row. A district ID two records
  share shows nobody a row (the existing rule). An inclusion student on two
  sections whose report-card cells disagree gets no row.
- The extension sends no names.

## Code

| Piece | Where |
| --- | --- |
| The math and the words (pure, unit-tested) | `functions/shared/teamsLongGame.mjs` |
| The report card copy (pure) | `functions/shared/teamsReportCardCopy.mjs` |
| Loading and attaching | `functions/lib/myTeamsGrades.js`, `functions/lib/classTeamsOutlook.js` |
| Callables | `functions/gradingFunctions.js` (`postTeamsReportCards`, `setTeamsLongGameNotices`) |
| Extension | `extensions/teams-sync/lib/teamsPage.js` (openReportCard / readReportCard / leaveReportCard), `lib/reportCard.js`, `lib/teamsAdapter.js`, `panel.js` |
| Student screens | PR 2 |

`myTeamsGrades.mjs`, `myTeamsMoves.mjs` and `classTeamsOutlook.mjs` are **not
edited**: another run is changing them. The long game hooks in at the loaders
(`functions/lib/*.js`).

## Not verified

- The formula and the rounding against TEAMS's real S1 (only the owner's live
  TEAMS can show it, after MP3 closes).
- The extension against the live Report Card page (built from the read-only
  anchors of 2026-12-05; tested on a stand-in page in a real browser).
- Whether "Return to Search Results" on the Report Card asks to confirm
  (`confirmBeforeExit`). It is pressed after the read step returns, so a
  dialog cannot stall the read; the teacher would answer it.

## Questions for the owner

1. **Rounding**: after MP3 closes, does TEAMS's S1 match
   round-half-up(average(MP1–3) × 0.8 + EX1 × 0.2)? Is the MP average rounded
   first? Does F round (is S1 69 + SM2 70 credit for both)?
2. **Letter cutoffs**: is a B 80 and an A 90 for the "to keep a B" line?
3. **Before EX1 is given**, the year view assumes the exam matches the
   marking-period average. OK, or would you rather show a range?
4. **The notice**: default on for every class? Once a day per device enough?
5. **Read report card**: a separate button (built). Should every Sync also read
   it (slower: one more TEAMS page per section)?
6. **Credit tab**: worth reading (S1 Credit Attempt / Earned) to show "credit
   earned" once posted?
