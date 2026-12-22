# Lane: the demo district training guide

Branch `claude/lane-demo-training-guide`, from `main` at `332df1095`. Lead: the lanes lead. Documents only: no code, test, rule, script or config changed; no pull request, merge or deploy; nothing run against a real project.

## Status (2026-12-22): written, ready to read

**Delivered:** `docs/plans/2026-12-22-demo-district-training-guide.md`. Ten steps for a training teacher (sign in, find a class, class code, assign, play a student, watch, read results, Live Challenge, My Math Path, finish), then the blanks, a "Not sure" list and a "Depends on work not yet on main" table.

**Commit:** the branch's head when this page was pushed; `git log -1 -- docs/handoffs/lanes/demo-training-guide.md` names it.

## What was read

- `AGENTS.md`; on `main`, the sign-in, teacher, Live Challenge and My Math Path screens under `src/`, and the account, Live Challenge, district and settings code under `functions/`, plus `firestore.rules`.
- On `claude/district-platform-phase2` (`249cada40`): the demo district design, the before-January page, the people commands, the way-back design, the Path 3 runbook, the break calendar, the January switch order, the demo school page, the decisions page's demo entries and the demo lane's status.
- The state of pull requests #869 to #872 and #880 on GitHub (read only).

## How the wording was checked

The repository's in-browser test copy (`tests/browser/teacherWorkflow/`, in-memory, made-up people, no Firebase project) was opened at 1366 by 900 and clicked through: sign-in page, Home, Classes, a class page, Live view, Assignments (upload, review, Create & Assign), Library, Student Access, Grades and Details, Live Challenge set-up, Weekly Path, a student's Home and My Math Path. Not possible there, so read from the code only: making a class code, accepting a PIN, submitting an answer, a whole Live Challenge, a whole My Math Path session. No test suite was run; only two documents changed.

## Open points, the ones that matter first

1. **A demo teacher can change settings the real district uses**, the bell schedule among them. The draft two-district rules still allow it. The guide only asks teachers not to. The lead may want a decision before outside teachers train.
2. **No practice lesson exists for the demo district**, its Library starts empty, and the built-in AI builder is off there. Someone must choose an Algebra I and an Algebra II lesson file.
3. **The trainer must fill in the card:** web address, teacher accounts, classes, student IDs, lesson files.
4. **Dates:** 15 January 2027 is the earliest in the break calendar; the comfortable date is 23 January.
5. The full lists are at the end of the guide. Once the demo district is up, one person should walk the guide on it from step 1 and correct any wording.
