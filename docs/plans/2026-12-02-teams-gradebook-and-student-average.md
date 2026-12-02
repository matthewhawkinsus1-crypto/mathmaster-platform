# The TEAMS gradebook in MathMaster, and the TEAMS average for students

Owner, 2026-12-02. TEAMS holds the official grade, so the TEAMS average matters
more than MathMaster's own. The owner asked for five things:

1. **For the teacher, a clear second copy of the TEAMS gradebook.**
2. **Sending grades to TEAMS one assignment at a time.**
3. **The student's TEAMS average, visible to them at all times.** It is
   refreshed about once a day.
4. **What is not counted in that average yet.**
5. **A projected average once the missing work is entered.** It carries a
   disclaimer that adjustments can make it wrong.

The owner's later answers added two more:

6. **Make-up links.** Every grade links to its MathMaster assignment. A grade
   below 70, Daily or Test, links to its make-up, so students get another way to
   reach the work that fixes their grade. Students also see the scores of grades
   entered outside MathMaster, because MathMaster usually provides the make-up.
7. **What-if.** Students type scores they could still earn on an assignment and
   see what happens to their average. The owner: "i hate the idea but students
   love to ask how a particular score on an assignment will affect their grade."

## What TEAMS showed

Read-only, on DeSoto's TEAMS, 2026-12-02.

- **Each student's average.** The gradebook's roster header (`#tabletopLeft1`)
  is `# | Local ID | Student Name | GL | SCH | D | S | A | L | Avg`. Avg is TEAMS's
  own average for the open marking-period tab (MP3 that day). It is a whole
  number, or "NG" for a student with no grades.
- **The weights,** from Maintain Teacher Gradebook Category
  (`/grading/EntryPointTeacherGradebookCategoryAction.do`). Choosing a section
  only loads it (`TeacherGradebookCategoryCourseOnSelectAction.do`). All nine
  of the teacher's sections had the same settings:
  - **Daily 60, Test 40.**
  - #Count 1 and no drops.
  - "Average Decimal" off, so averages are whole numbers.
  - "Total Points Grading" off.
- **The formula, checked against TEAMS.** It reproduced TEAMS's own Avg for
  96 of 96 graded students in five sections:
  - category mean = Σ(score × #Count) / Σ(max × #Count) × 100, with blank cells
    left out (not zeros);
  - the categories are weighted 60/40 and renormalized when a category has
    nothing yet;
  - the result is rounded.
- **The Report Card tab** (`/grading/SectionFinalGradesStartAction.do`) holds
  the posted grades: MP1, MP2, MP3, EX1, S1, MP4, MP5, MP6, EX2, SM2, FIN.

## What "missing" means

Approved by the owner. A TEAMS grade is missing for a student, and counts as
0 in the projected average, only when all of these are true:

1. **The due date has passed.** If MathMaster gave the student an absence
   extension, their own extended date is used.
2. **TEAMS has no grade for them.** A code the teacher typed, such as EX, is
   not missing.
3. **They have not turned it in on MathMaster.** Work turned in but not yet
   graded or sent shows as "Turned in, not in TEAMS yet".
4. **It is not excused in MathMaster.**
5. **They were in the class when it was due.**

## Steps

1. **The whole TEAMS gradebook for the teacher.** This change.
   - Extension 0.5.2 (and the combined extension 1.1.2) also reads the Avg
     column and each column's Maximum Value.
   - Every Preview and Sync keeps a copy of each read section
     (`functions/shared/teamsGradebookCopy.mjs`): every column (MathMaster's,
     matched, or the teacher's own) and every grade. It lives server-only, in
     `teamsSyncClasses/{classId}/gradebook/*`, and is deleted when the section
     is unlinked.
   - Grade Export → Automatic TEAMS sync → a class → TEAMS gradebook shows it
     first, with TEAMS's average.
2. **"Send this one now" and make-ups.**
   - **Send once:** a one-time send of one lesson that does not change the saved
     choice of lessons. It is stored as `sendOnce` on the class; it is spent by
     the step that finds its lesson done, and it lapses after 24 hours.
   - **Make-ups:** on each TEAMS column, the teacher chooses its make-up
     assignment (`setTeamsSyncMakeup`, `makeups["<sectionRef>|<columnId>"]`).
     It must be an assignment of the class. One choice covers same-named
     columns in the class's sections.
3. **The student's "My TEAMS grade".**
   - Their own TEAMS average, "as of" the last read.
   - Every TEAMS grade, with links to the assignment and to the make-up below 70.
   - What is not counted yet.
   - It is stored per student, readable only by that student and their teacher.
4. **The projected average.**
   - It counts missing work as 0, and adds MathMaster grades not yet in TEAMS.
   - It is shown only when MathMaster's recompute of the current average matches
     TEAMS's own for that student, with the disclaimer.
   - The category weights are read from TEAMS when the recompute stops
     matching.
5. **What-if.** Hypothetical scores, limited to what the student can still
   earn under MathMaster's own rules (retest caps, closed work, Recovery).

**Refresh.** TEAMS can only be read from a Chrome signed in to TEAMS, and
MathMaster never keeps the TEAMS password. So the copy is as fresh as the last
Preview or Sync. Those come from the teacher, or from the combined extension's
timer once it is turned on. Students always see the "as of" time.
