# Release note, DRAFT: the corrected student deletion

**Done and out of date: the release went live at `2bd2bc82a`.** One line below was wrong: it says no database rules change. It compared only from #949. Compared with what was live before, six earlier pull requests changed the rules.

For the owner's terminal. This note is for a release of `main` at **`d459c897bad79cbf4fd926a61ad826a0be3c332e`** (tree `8b7d8fd1b8eb`), and no other commit. It holds the deletion fix (#966) and the faster deletion (#990). Nothing here has been done, and each is its own yes: the release, the rehearsal's result, the live purge.

Words in `<...>` are to be filled in. `<live>` is the live project's id, `<scratch>` a scratch project that has **no functions of its own**. Keep every `--out` folder outside the repository and never copy one into it: they name students.

Work inside `tmux`, so a closed browser tab does not stop a run.

## 1. Release

**a. The exact commit, in a clean checkout.** `git status --porcelain` must print nothing, and `git rev-parse HEAD` the commit above. Install its packages too: a checkout with older ones may not deploy.

```
git fetch origin && git checkout d459c897bad79cbf4fd926a61ad826a0be3c332e
npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
git status --porcelain && git rev-parse HEAD
```

**b. The two database indexes, first and alone.** #988 needs them. The full release sends them too, but does not wait until they are built, and a function that asks for one before then fails.

```
node scripts/release-firebase.mjs --only indexes
node scripts/release-firebase.mjs --only indexes --execute
```

The first only prints the plan. It must show one step, `firestore:indexes`. The second asks for the project id.

**c. Wait until they are built.** Repeat this until it prints one line only, and that line says `READY`, with 51 or more. While an index is still being built there is a second line, `CREATING`. A few minutes is usual, more if the collections are large.

```
gcloud firestore indexes composite list --project <live> --format="value(state)" | sort | uniq -c
```

If a line says `NEEDS_REPAIR`, or the number is under 51, stop.

**d. Everything else, in one command.**

```
node scripts/release-firebase.mjs
node scripts/release-firebase.mjs --execute
```

Read the first command's plan before the second one.

- **282 functions, the path-admin group and Hosting**, in 38 paced groups: **about 86 minutes** of planned time, more if Google slows it. Worked out from a live build at `53bbd182c` or `60a4f37aa`; the plan names the build that is really live, and says 282 again. All of them, because the question bank's own files changed and the tool cannot tell which functions read them.
- The indexes are in this plan again. They are already there, so that step changes nothing.
- One function is new: `finishAccessMoves`, on a timer. It finishes moving a student's records to their new teacher.
- **`loadMyReviewWork` and the site belong together (#994).** Never send only one of them, so never use `--functions` or `--only hosting` for this release. Functions go first and the site last. In between, a student whose late answer waits for the teacher, and who opens the solutions on the old page, is told to reload; that helps only once the site is out. Nobody else sees a difference. If the release stops part-way, finish it with the command it prints, so that the two do not stay apart.
- "Delete a student" may now take 9 minutes and use 1 GiB of memory, because it goes through every old game.
- No database rules change (compared from #949 on; the plan names any older change).
- The browser extension is not part of this release, though its files changed.

**Everything merged since the live build goes live with it.** People would notice these:

- #966 and #990, the corrected deletion, and faster.
- #988: a teacher a student has left no longer keeps access to that student's records made from now on, and a change of teacher moves the records. Records already stored are **not** put right by this release: that is a separate tool, with its own dry run and its own yes.
- #991 and #994: an answer that reaches the server after the close waits for the teacher. The teacher's Home and the student's results page say so.
- #901: a teacher sees only the classes they teach. **Before the release, look for a live class with no teacher of record**: #901 asks for that.
- #964, #925, #926: what a teacher sees in a student's My Math Path; fourteen small fixes; the new teacher view's missing pieces (today's view stays the one every teacher gets).
- #951, #954, #958, #968: marking and colouring. A correct step that gets no closer earns no credit; typed answers and tools are marked more carefully; an answer sent after the solutions were opened is not counted; only the chosen option is coloured.
- #945, #957: a DOL or Quiz cannot be published with a question MathMaster cannot check; secure Test questions stay out of practice.
- #928: teachers' screens and sign-in with a keyboard or a screen reader.
- #956, #959, #965, #967, #969: Live Challenge's banner, clock and Solver Race pay, question repairs, and Escape in the calculators.

**Checks after:**

1. The command ends without a failed step. If one failed, it prints the command that finishes the release.
2. `node scripts/release-firebase.mjs --whats-live` shows `d459c897bad7` for Hosting and for the functions.
3. Open the app as administrator: the student list opens as before.

**New words on screen after a deletion.** Only the administrator can see them, and only when needed: *"One entry in the administrators' log is about something else and still has "..." in it. It was left alone, because it may be an ordinary word there."* (With more than one: *"3 entries in the administrators' log are about something else and still have ... They were left alone, ..."*)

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

The right-hand column is from the emulator with 75 ms added to each call, not from the real database. The rehearsal on the fresh scratch copy is the real measurement. The speed patch is merged (#990) and not released. It cannot be used from a checkout on its own: the run needs the commit that is live, so it must be **released** before the rehearsal's run. This release is that one.
