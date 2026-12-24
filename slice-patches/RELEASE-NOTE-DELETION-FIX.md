# Release note, DRAFT: the corrected student deletion

For the owner's terminal. The fix is merged (#966, in `main` since `53bbd182c`). This note is for a release of `main` at `df50a21a8`. Nothing else here has been done, and each is its own yes: the release, the rehearsal's result, the live purge.

**OUT OF DATE since 24 December: do not release from this page.** `main` has moved on (#928, #954, #988, #990 to #993). #988 needs two database indexes in place first, and adds a function, so the counts and "no indexes change" below are no longer right. It is rewritten when the release's exact `main` is fixed.

Words in `<...>` are to be filled in. `<live>` is the live project's id, `<scratch>` a scratch project that has **no functions of its own**. Keep every `--out` folder outside the repository and never copy one into it: they name students.

Work inside `tmux`, so a closed browser tab does not stop a run.

## 1. Release

From a clean checkout of `main` at the merged commit:

```
git fetch origin && git checkout <merged-commit> && git status --porcelain
node scripts/release-firebase.mjs
node scripts/release-firebase.mjs --execute
```

`git status --porcelain` must print nothing. The second command only prints the plan; the third deploys, and asks for the project id.

- **Functions and Hosting go out together in this one command**, Hosting last. How much goes out depends on which build is live now, and the plan (second command) says it. Read that before the third command:
  - For `df50a21a8` it is **all 281 functions**, the path-admin group and Hosting, whichever recent build is live (measured from just before #951, just before #964, and from #966). 38 paced groups, **about 86 minutes** of planned time. Allow more, because Google can slow it.
  - All 281, because the question bank's own files changed (#957) and the tool cannot tell which functions read them.
- **Everything merged since the live build goes live with it.** People would notice these:
  - #966, this fix.
  - #964: what a teacher sees in a student's My Math Path, in words for the teacher.
  - #925: fourteen small fixes for a visitor's first hour.
  - #926: the new teacher view's missing pieces. Today's view stays the one every teacher gets.
  - #951: a correct step that gets no closer to the answer earns no credit.
  - #901: a teacher sees only the classes they teach. **Before the release, look for a live class with no teacher of record**: #901 asks for that.
  - #958: an answer that arrives after the student opened the solutions is not counted.
  - #945: a DOL or Quiz cannot be published with a question MathMaster cannot check.
  - #957: Secure Test questions stay out of practice.
  - #956, #967, #968, #959, #965, #969: Live Challenge's Pace Race banner and clock, the Solver Race's pay, how a chosen option is coloured, question repairs, and Escape in the calculators.
- **The browser extension is not part of this release.** Its files changed too, and this command deploys none of them.
- One function changes how it is set up: the administrator's "delete a student" may now take 9 minutes and use 1 GiB of memory (before: 1 minute and the usual memory), because it now goes through every old game.
- No database rules and no indexes change (measured from #949 on; the plan names any older one).

**Checks after:**

1. The command ends without a failed step. If one failed, it prints the command that finishes the release.
2. `node scripts/release-firebase.mjs --whats-live` shows the merged commit for Hosting and for the functions.
3. Open the app as administrator: the student list opens as before.

**New words on screen.** Only the administrator can see them, after deleting a student, and only when needed: *"One entry in the administrators' log is about something else and still has "..." in it. It was left alone, because it may be an ordinary word there."* (With more than one: *"3 entries in the administrators' log are about something else and still have ... They were left alone, ..."*)

**Do not release anything else until the purge is done.** The purge runs only from the exact commit the live functions report. After another release, check out that commit; if it changed the deletion or the purge, rehearse again.

## 2. A fresh scratch copy

The copy used before is no good: its students are already gone. Use an empty scratch project.

```
gcloud firestore export gs://<bucket>/<folder> --project <live>
gcloud firestore import gs://<bucket>/<folder> --project <scratch>
```

Write down the export's operation name: step 4 asks for it. The export is kept until 30 June 2027.

## 3. Rehearsal: the plan (deletes nothing)

```
node scripts/purge-students.mjs --project <scratch> --confirm-project <scratch> \
  --checkout-vouched-by <live> --district <district> --assume-current-district \
  --delete-kept-records --out <new-folder-scratch>
```

It prints two long codes: the plan's and its dry-run file's. Write both down. Open `student-purge-plan.json` in the folder and check that the students are this semester's, and only those.

Read these four lines of the plan too. 0 needs nothing.

| The line starts | If it is not 0 |
| --- | --- |
| Planned students whose district number or id a student who stays has too | A TEAMS row with only that number stays, because it cannot say whose it is. |
| Planned students whose id is the district number of a student who stays | That student keeps their number. The check will list the places under REVIEW. |
| Planned students who had another district number before | A TEAMS row with only the earlier number stays. The check will list it under REVIEW. |
| Planned students whose id differs only in its capitals from that of a student who stays | **Stop and send the output.** The student who stays keeps their password and sign-in, but the check cannot tell the two apart and will say FAIL. |

## 4. Rehearsal: the run

The same command, with these added:

```
  --execute --plan <plan code> --dry-run-sha256 <dry-run code> --i-understand-this-deletes \
  --operator "<you>" --operator-email <your email> --managed-export "<operation name>" \
  --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"
```

**The commit check happens here:** the tool asks the live functions which commit they run, and refuses if this checkout is not exactly it. It then writes nothing. If the run is cut off, run the same command again with `--resume` added.

It must end `DONE: <n> of <n> student(s) finished; 0 failed.` and say yes to every "actual equals planned".

## 5. Rehearsal: the check (only reads)

```
node scripts/purge-students.mjs --project <scratch> --confirm-project <scratch> \
  --checkout-vouched-by <live> --district <district> --assume-current-district \
  --out <new-folder-scratch> --verify --plan <plan code>
```

- Every line must say PASS. The last one says `PASS: the plan's purge is complete.`
- **FAIL:** stop, and send the output.
- **REVIEW:** not a pass yet. It lists places that hold only a student's name or an earlier district number, an id in a sentence of the administrators' log, or an id that is also the number of a student who stays, in `student-purge-names-to-review.json` (private). Look at each one, then run the check again with `--reviewed-name-matches <the number it gave>`.

## 6. The live purge

Only after the rehearsal passed and the owner said yes to it. Steps 3, 4 and 5 again with `<live>` in place of `<scratch>`, **without** `--checkout-vouched-by`, and with a new folder. Compare the plan's counts with the rehearsal's. The owner's yes for the run is given on those counts, between step 3 and step 4.

The full runbook, with every case, is `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`, step 4.

## How long

| | Without the speed patch | With it |
| --- | --- | --- |
| The plan | 13 h 40, measured on the scratch copy | 68 minutes, an estimate on 200 made-up students and 284,619 records |
| The run | 22 h 31, measured on the scratch copy | 64 minutes, an estimate on the same set |
| The check | 7 to 14 hours, an estimate | 16 minutes, an estimate with 269,408 records of students who stay |

The right-hand column is from the emulator with 75 ms added to each call, not from the real database. The rehearsal on the fresh scratch copy is the real measurement. The speed patch is merged (#990) and not released. It cannot be used from a checkout on its own: the run needs the commit that is live, so it must be **released** before the rehearsal's run.
