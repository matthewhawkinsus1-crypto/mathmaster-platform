# The counting script: what it reads

**Written, and tested on made-up records, also on a local test database. Not run on the live project. Audit four reads it before the owner gets it. It only reads, and it is for the owner's terminal.**

It says whether `splitGradeRecords` is on, and for each district how many question records each fault touches.

**To run it,** in a clean checkout of `main` with packages installed. Count before the patches are released.

1. Copy `count-step-credit.mjs` into `scripts/`.
2. `node scripts/count-step-credit.mjs --project <project-id> --confirm-project <project-id>`
3. Delete the copy, so the checkout is clean for a deploy.

| It reads | Why |
| --- | --- |
| `settings/serverGrading` | the one setting |
| `grades`, every student, five fields: the district, the question records, the teacher's grades, Recoveries, Live Challenge Warm-Ups | the counts |
| `assignments`, the lessons those records name, whole | which questions are Warm-Up, Classwork and DOL |

- **It does not read** names, emails, support plans, or the second half of a split record.
- **It prints** numbers, and one line naming the project it opened. Districts are "District 1", "District 2", the largest first, because a district's id can be its name.
- **It writes** nothing, to the database or to a file. It has no write mode.
- **It costs** one read for each student and one for each lesson.

**What the numbers mean**

| Line | Counts |
| --- | --- |
| 1. a Recovery or Warm-Up score and step credit | questions whose credit goes down with patch 1 |
| 2. a teacher's lowered grade and step credit | questions whose credit goes down with patch 2 |
| 3. a new question on a DOL and step credit | credit already saved. Patch 3 changes none of it. "Certain" has no other explanation in the record; "possible" may have been earned |
| not worked out | records whose lesson is gone or cannot be read |

**Where it can be off.** These are questions, not grades: one changed question can leave a rounded grade the same, and a grade for the whole assignment can hide it. A student with a plan for fewer questions can be counted slightly wrong on line 1, because the plan is not read. Line 3 misses a case where the student later got the new question right.
