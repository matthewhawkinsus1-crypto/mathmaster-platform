# Runbook: measuring what the mastery fix would move (read-only)

For the owner. 2026-12-15. This goes with the finding in `docs/plans/2026-12-15-stale-flat-questions-finding.md`. On a lesson saved in today's editors, several screens count no questions:

- the badge on the Students roster and the Weekly Path table (the Student Learning Profile, which reads "Establishing Baseline" until a student has enough evidence);
- the student's TEKS & Mastery level, and the difficulty band My Math Path uses for the student's generated questions (the older mastery profile);
- the browser's mastery evidence behind both;
- My Path's skills from lessons;
- the Honors balance of each Honors period.

This tool measures, on your real district, what those would show if each such lesson carried its current questions. **It changes nothing**: it reads, prints counts, and writes nothing to the database. It does not fix anything either; whether and how to fix is decided after you have these numbers.

## Before you start

- **Where:** your own computer, in this repository, with your own Google credentials (`gcloud auth application-default login`). A viewer role on the project is enough.
- **Environment:** do not set `FIRESTORE_EMULATOR_HOST`. If it is set, the tool refuses a real project.
- **Cost:** Firestore bills each record read, and at least 1 read for every query, even one that finds nothing. `--help` lists every read.
  - One class with `--class`: the setting, the class list, the class's students, its lessons and any other lesson they have a grade on. For 40 classes, and a class of 30 students with 40 lessons, that is about 115 reads.
  - The whole district: about 1 + (classes) + (students) + (classes) + (lessons) + 2 per Honors period. For 40 classes, 1,000 students and 400 lessons, that is roughly 1,500 reads.

## 1. One class first

```
node scripts/report-mastery-readers-v5.mjs --project <project-id> --class <classId>
```

Pick a class you know. It takes seconds. Check the numbers look sensible against what you know of that class.

## 2. The whole district

```
node scripts/report-mastery-readers-v5.mjs --project <project-id>
```

To also keep the per-student rows for your own reading, add `--out <a new folder outside this repository>`, for example `--out ~/mastery-measure-2026-12-15`. That folder:

- is created private;
- holds one file of rows keyed by student id: the class, the badge before and after (and whether the student is past "Establishing Baseline"), the TEKS & Mastery level and question band before and after, the evidence rows before and after, and the My Path skill counts before and after;
- contains no names, emails or answers.

Keep the folder to yourself.

## How to read the output

The first block is the district; then one block per class, then one per Honors period. "Before" is what the app shows today; "after" is what it would show if each lesson saved today carried its current questions. Students are placed in classes as the app places them: by their class, else by their period when only one active class has it.

- **lessons:** three counts.
  - Saved today with sections only: the readers see none of their questions.
  - With an old flat copy: the readers see the old version of the questions.
  - Older flat lessons: read as they are; these do not change.

  The first number is the size of the blind spot.
- **(a) Students roster and Weekly Path badge:** the badge a teacher sees next to each student, built exactly as those two screens build it.
  - Until a student has 12 pieces of evidence over 3 skills and 2 kinds of work, it reads **"Establishing Baseline"**. The line says how many students **stay in it**, **leave it** (today's lessons would give them enough evidence), **enter it** (should be 0), or were past it before and after.
  - **badge would change:** students whose badge text (the band, and the projection once past baseline) would be different.
  - Per class, "badges before / after" gives the full distribution.
- **(a2) TEKS & Mastery level and My Math Path question difficulty band** (the older profile):
  - **level:** up / down / newlyRated / noLongerRated / unchanged, for the student's overall TEKS & Mastery level (Did Not Meet, Approaches, Meets, Masters). "Down" usually means work on today's lessons that went badly was not being counted.
  - **question difficulty band:** the band My Math Path uses to pick the difficulty of a student's generated questions. **lower** means the student would be served easier questions, **higher** harder ones. The per-skill bands are counted the same way.
  - This one figure is an approximation: the tool computes it from every lesson the student has a grade on, while the student's own app computes it from the lessons it has loaded. The output says so.
- **(b) evidence rows:** how many graded answers the browser-built mastery counts, before and after, and how many students gain or lose evidence.
- **(c) My Path skills from lessons:** how many TEKS skills My Path takes from the class's lessons, before and after, and how many students' lists would differ. A student would notice My Path suggesting skills from what they are being taught now.
- **students in no class:** students with no class of their own whose period is not one active class's alone. The class screens show them in no class, and they are not measured. Not counted with `--class`.
- **(d) Honors balance:** for each period that **Course & rigor by class** marks Honors (the period setting, not a class's own level), the core / prerequisite / CCMR counts that screen shows, over the 10 most recent lessons given to the period, before and after. Before, today's lessons count as empty.

**INCOMPLETE** at the top and bottom (exit code 3) means the project refused a query and asked for an index. What is printed was measured, and the line under the first INCOMPLETE says where it stopped; the rest was not. The tool creates no index. If you want the rest, create the index from the link it prints (your decision), then run it again. No composite index should be needed: each query uses one filter.

## What to send back

Send the district block, and any class block that surprises you, to the lead. Do not send the `--out` file. Those numbers decide whether the fix (giving each V5 lesson its current questions before these readers run) can ship as is, or needs a gentler rollout.
