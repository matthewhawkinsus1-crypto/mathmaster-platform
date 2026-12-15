# Runbook: measuring what the mastery fix would move (read-only)

For the owner. 2026-12-15. This goes with the finding in `docs/plans/2026-12-15-stale-flat-questions-finding.md`. On a lesson saved in today's editors, four readers count no questions:

- the teacher's mastery badges;
- the browser's mastery evidence;
- My Path's skills from lessons;
- the Honors balance.

This tool measures, on your real district, what those four would show if each such lesson carried its current questions. **It changes nothing**: it reads, prints counts, and writes nothing to the database. It does not fix anything either; whether and how to fix is decided after you have these numbers.

## Before you start

- **Where:** your own computer, in this repository, with your own Google credentials (`gcloud auth application-default login`). A viewer role on the project is enough.
- **Environment:** do not set `FIRESTORE_EMULATOR_HOST`. If it is set, the tool refuses a real project.
- **Cost:** about 1 + (students) + (lessons) reads per class. A class of 30 students with 40 lessons is roughly 70 to 100 reads, and the whole district is the sum over classes.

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
- holds one file of rows keyed by student id: the class, the badge before and after, the evidence rows before and after, and the My Path skill counts before and after;
- contains no names, emails or answers.

Keep the folder to yourself.

## How to read the output

The first block is the district; then one block per class. "Before" is what the app shows today; "after" is what it would show if each lesson saved today carried its current questions.

- **lessons:** three counts.
  - Saved today with sections only: the readers see none of their questions.
  - With an old flat copy: the readers see the old version of the questions.
  - Older flat lessons: read as they are; these do not change.

  The first number is the size of the blind spot.
- **(a) teacher mastery badge:** how many students' badges would change on the teacher's Students roster and Weekly Path table.
  - **up / down:** the badge (Did Not Meet, Approaches, Meets, Masters) moves. "Down" usually means work on today's lessons that went badly was not being counted.
  - **newlyRated:** the student has no badge today ("not enough evidence") and would get one. These students have done work only on today's lessons.
  - **noLongerRated / unchanged:** as they say.
  - Per class, the lines "badges before / after" give the full distribution.
- **(b) evidence rows:** how many graded answers the browser-built mastery counts, before and after, and how many students gain or lose evidence. A teacher would notice this as the mastery panels filling in.
- **(c) My Path skills from lessons:** how many TEKS skills My Path takes from the class's lessons, before and after, and how many students' lists would differ. A student would notice My Path suggesting skills from what they are being taught now.
- **(d) Honors balance** (Honors classes only): the core / prerequisite / CCMR counts a teacher sees in the class's course settings, before and after. Before, today's lessons count as empty.

**INCOMPLETE** at the top and bottom (exit code 3) means the project refused a query and asked for an index. The classes printed were measured; the rest were not. The tool creates no index. If you want the rest, create the index from the link it prints (your decision), then run it again. No composite index should be needed: each query uses one filter.

## What to send back

Send the district block, and any class block that surprises you, to the lead. Do not send the `--out` file. Those numbers decide whether the fix (giving each V5 lesson its current questions before these readers run) can ship as is, or needs a gentler rollout.
