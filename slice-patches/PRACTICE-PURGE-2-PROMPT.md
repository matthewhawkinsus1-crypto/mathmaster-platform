# The second practice purge, on the fresh scratch copy: the prompt for the owner's terminal

Not run by anybody yet. It deletes students' records in the scratch copy only. Everything below the line is the prompt.

## What could not be verified while writing this

- **No command here was run against Google, and the purge commands were not run at all.** The tool was read at the live commit `2bd2bc82a`; every flag below was compared with the tool's own list. The way to make the clean checkout and the check in step 1c were tried on another machine, with stand-ins for Google's two answers: it opened for a clean checkout and refused one with a `.claude` folder in it.
- **The times are estimates**, measured on made-up data with a made-up delay: plan about 70 minutes, run about 65, check about 20. The first practice took 13 hours 40 for the plan and 22 hours 31 for the run, before the speed change. The real times may be longer.
- **The flag `--checkout-vouched-by` cannot be tried on the test emulators**: the tool refuses it there. It has only ever been used on a real scratch copy.
- **The names in WORK are taken from what the terminal reported.** This page was written without seeing that folder. LIVE and DISTRICT are not known to be in `names.sh`, so step 1 puts them in a second file.
- **The sign-in part is not practised.** The copy holds no sign-in accounts, so those numbers are 0 here. A PASS says nothing about them.
- **Whether adminAuditLog grows by exactly one per student** was counted by the fourth audit on the test emulator with two made-up students (it does), never on a full copy.

It follows step 4 (4a, 4b, 4b2, 4c) of `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md` on the branch `claude/district-platform-phase2`. It differs on purpose in five things: a second checkout; the tool's own checkout test is asked BEFORE the long plan (the tool asks it only at the run); each long command runs from a small file in tmux; the check is read with five lines and sometimes a sixth (the runbook says four); and the runbook's step 3a and the readiness report are not repeated. If anything ELSE differs, stop and show me.

---

You are helping me, the owner of MathMaster, in my own terminal. Do the second practice purge of the students' records, on the fresh SCRATCH copy, and prove that nothing of theirs is left. There is no undo in SCRATCH except a new copy.

## Rules

- **SCRATCH only.** Never plan, run, check, count or write anything in LIVE. LIVE is asked one thing only, by the tool itself: which commit its functions run.
- Every command that writes to SCRATCH starts with `. ./names.sh &&`. Never leave that out. If that file says STOP, stop.
- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said, and wait. Do not repair, retry or work around it.
- Nothing is deleted before my yes in step 3.
- No deploy of any kind, to any project. Give no account any role. Create no virtual machine. Never run `firebase use --add` and never edit `.firebaserc`.
- No commit, no push, no edit of any file in a checkout.
- **Work from WORK all the time** (the private folder that holds `names.sh`), never from inside a checkout. A `.claude` folder made inside the checkout stopped the first practice.
- WORK holds files that name students. Never print or open `student-purge-plan.json`, `student-purge-search-values.json`, `student-purge-names-to-review.json`, `student-purge-leftover-accounts.json` or `student-purge-journal.json`, and never copy anything out of WORK. Never put a student's name or id, a project's id or a bucket's name in a public place.
- **From step 1c until the run is DONE, nobody releases anything to LIVE.** The run is refused if LIVE runs another commit. Ask me to confirm that now.
- My computer stays on, awake and online during steps 2, 4 and 5.

## 1. Look (nothing in SCRATCH is changed)

**a. Where we are.** In WORK:

```
pwd && stat -c '%a' . && ls
[ -f names.sh ] && [ -f scratch.txt ] && [ -f scratch.json ] && echo present
env | grep EMULATOR
free -m
```

Expect: mode `700`; `present`; nothing from the third; at least 2,000 MB available. STOP otherwise.

**b. A second, clean checkout of the live commit, outside the first one and outside WORK.** If `~/mathmaster-purge-2` is there already, do not delete it: stop and ask me.

```
git clone "$(git -C ~/mathmaster-platform remote get-url origin)" ~/mathmaster-purge-2
git -C ~/mathmaster-purge-2 checkout --detach 2bd2bc82a4496bc877672c108650da6ec64af565
npm ci --prefix ~/mathmaster-purge-2
npm ci --prefix ~/mathmaster-purge-2/functions
git -C ~/mathmaster-purge-2 rev-parse HEAD
git -C ~/mathmaster-purge-2 status --porcelain
ls -d ~/mathmaster-purge-2/.claude
```

Expect: both installs end without an error; the full commit above; nothing from `status`; "No such file" from the last. STOP otherwise. Never start Claude in that folder and never `cd` into it.

Ask me for DISTRICT, the district's id we used last time. Then write `WORK/purge.sh`, with DISTRICT filled in and the rest as it is:

```
export CHECKOUT="$HOME/mathmaster-purge-2"
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).projects.default' "$CHECKOUT/.firebaserc")"
export SCRATCH
DISTRICT=...
OUT="$PWD/purge-2"
[ -n "$SCRATCH" ] && [ -n "$LIVE" ] && [ -n "$DISTRICT" ] && [ "$SCRATCH" != "$LIVE" ] || { echo "STOP: a name is missing, or SCRATCH is LIVE"; return 1; }
```

It is always read after `names.sh`, never alone.

**c. Will the run be allowed?** The tool asks this only at the run, hours later; the first practice was refused there. Write `WORK/gate.mjs`:

```
import fs from 'node:fs';
const { CHECKOUT, LIVE, SCRATCH } = process.env;
const { readCheckout } = await import(`${CHECKOUT}/scripts/lib/deploymentVouches.mjs`);
const { knownLiveProjects, liveRunVouch, vouchPlan } = await import(`${CHECKOUT}/scripts/lib/purgeVouch.mjs`);
const vouch = vouchPlan({ project: SCRATCH, checkoutVouchedBy: LIVE, backend: 'live', liveProjects: knownLiveProjects(fs.readFileSync(`${CHECKOUT}/.firebaserc`, 'utf8')) });
const answer = vouch.problems.length ? { vouches: false, problem: vouch.problems.join(' ') } : await liveRunVouch({ vouch, project: SCRATCH, checkout: readCheckout(CHECKOUT) });
console.log(answer.vouches ? 'GATE: OPEN' : `GATE: REFUSED. ${answer.problem}`);
process.exit(answer.vouches ? 0 : 1);
```

```
. ./names.sh && . ./purge.sh && node gate.mjs
```

It must say `GATE: OPEN`. That proves four things with the tool's own code: the checkout is clean to the last byte, it is exactly the commit LIVE's functions run, they were deployed from a clean tree, and SCRATCH has no functions of its own. Anything else: STOP.

**d. The copy is still the copy.** WORK's logs hold the operation names of the export and the import. Google's list of operations does not show them for SCRATCH: do not use the list. IMPORT_OPERATION is the import's name.

```
. ./names.sh && gcloud firestore operations describe "IMPORT_OPERATION" --database='(default)' --project "$SCRATCH" --format="value(done,metadata.operationState)"
. ./names.sh && gcloud storage ls "gs://$SCRATCHBUCKET/$FOLDER/"
. ./names.sh && . ./purge.sh && node "$CHECKOUT/scripts/backfill-district.mjs" --count-all --project "$SCRATCH" --district "$DISTRICT" --out "$PWD/before-2.json" > before-2.txt
diff <(grep records scratch.txt) <(grep records before-2.txt) && echo SAME
grep -E '^ +(grades|outsideIds|adminAuditLog) ' before-2.txt
grep -c ' records, ' before-2.txt
```

Expect: `True` and `SUCCESSFUL`; a file ending `.overall_export_metadata`; the count ends NOT COMPLETE with exit 1, which is expected; `SAME`; grades 200; **outsideIds 0** (the purge does not handle those, and the check would fail); 119 collections (the 120 written down before counted the total line too). STOP otherwise. If the only difference is one collection line that one file has and the other has not, the "before" was counted by an older checkout: STOP all the same, and show me that line.

## 2. The plan (reads only; it deletes nothing)

Write `WORK/plan.sh`:

```
[ ! -e plan.txt ] || { echo "STOP: plan.txt is there already"; exit 1; }
{
date -u
. ./names.sh && . ./purge.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$SCRATCH" --confirm-project "$SCRATCH" --checkout-vouched-by "$LIVE" --district "$DISTRICT" --assume-current-district --delete-kept-records --out "$OUT"
echo "exit $?"
date -u
} > plan.txt 2>&1
```

```
tmux new-session -d -s plan2 -c "$PWD" bash plan.sh
```

About 70 minutes, perhaps much longer; it says little until the end. Look at `plan.txt` now and then. It is finished when it holds an `exit` line. If it runs longer than four hours, tell me and leave it running.

It must say, in `plan.txt`:

| Line | Must be |
|---|---|
| exit | `exit 0` |
| `PLAN WRITTEN. Nothing was deleted.` | there |
| `CHECKOUT VOUCHED FOR BY ANOTHER PROJECT` | there, naming LIVE, with SCRATCH as the target |
| `… student(s) in … class(es)` | 200, or 199 if one roster record is the connection check. The first number is STUDENTS |
| `Left out:` | no such line |
| `The district's record:` | `none yet` |
| `Kept records:` | `DELETED TOO (--delete-kept-records)` |
| `Live Challenge rewards jobs: …, of which … name(s) nobody` | write both numbers down: the second is how many must be left at the end |
| `Planned students whose id differs only in its capitals …` | 0. Anything else: STOP, the check would fail |
| `Sign-in accounts the purge would delete:` | 0 |
| `Sign-in accounts this purge will NOT delete:` | 0 tied, 0 with no owner |

These lines may hold any number; show me each one that is not 0, in full, with the sentence after it: accounts combined into a planned student; planned students whose district number or id a student who stays has too; those who had another district number before; those whose id is the district number of a student who stays; Live Challenge players that could not be tied to a student. With the whole district planned nobody stays, so I expect 0 for the ones about "a student who stays".

If it says REFUSED, or ends in any other way: STOP. Do not plan again without my word.

The last lines give two long codes: the plan's sha256 and its dry-run file's sha256. Copy both exactly. Add to the END of `purge.sh`:

```
PLAN_SHA=...
DRY_SHA=...
STUDENTS=...
EXPORT_OPERATION='...'
OPERATOR=''
OPERATOR_EMAIL=''
[ "${#PLAN_SHA}" = 64 ] && [ "${#DRY_SHA}" = 64 ] && [ -n "$STUDENTS" ] && [ -n "$EXPORT_OPERATION" ] || { echo "STOP: a value of the plan is missing"; return 1; }
```

EXPORT_OPERATION is the export's operation name, from WORK's logs (it is only written down; the tool cannot check it). OPERATOR and OPERATOR_EMAIL stay empty until step 3: without them the tool refuses to delete.

## 3. Show me, and wait for my yes

STOP here. Tell me: the students and classes; the second list of numbers (each document once, by collection), deleted and rewritten; every line of the table; every number that was not 0; the time the plan took. Say how I can open the list of students myself, if I want to, with `less`; do not open it for me.

Then ask me for three things, and wait:

1. my yes, typed by me exactly: `yes, purge the scratch copy: DELETE KEPT RECORDS OF <STUDENTS> STUDENTS`
2. my full name
3. the email the log should record

That yes covers one run in SCRATCH, and one `--resume` if it is cut off. Nothing else, and never LIVE.

Only then fill in OPERATOR and OPERATOR_EMAIL in `purge.sh`.

## 4. The run (this deletes, in SCRATCH only)

Ask the gate once more:

```
. ./names.sh && . ./purge.sh && node gate.mjs
```

`GATE: OPEN`, or STOP. Then write `WORK/run.sh`:

```
[ ! -e "$1.txt" ] || { echo "STOP: $1.txt is there already"; exit 1; }
{
date -u
. ./names.sh && . ./purge.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$SCRATCH" --confirm-project "$SCRATCH" --checkout-vouched-by "$LIVE" --district "$DISTRICT" --assume-current-district --delete-kept-records --out "$OUT" --execute --plan "$PLAN_SHA" --dry-run-sha256 "$DRY_SHA" --i-understand-this-deletes --operator "$OPERATOR" --operator-email "$OPERATOR_EMAIL" --managed-export "$EXPORT_OPERATION" --kept-records-confirmation "DELETE KEPT RECORDS OF $STUDENTS STUDENTS" ${2:+"$2"}
echo "exit $?"
date -u
} > "$1.txt" 2>&1
```

```
. ./names.sh && tmux new-session -d -s run2 -c "$PWD" bash run.sh run
```

About 65 minutes, perhaps much longer. Finished when `run.txt` holds an `exit` line. Do not stop it, and touch nothing in `purge-2`.

It must say, in `run.txt`:

- `DONE: <STUDENTS> of <STUDENTS> student(s) finished; 0 failed.` and `exit 0`
- `Sign-in accounts deleted: 0`
- **`PASS actual equals planned, …: yes` for EVERY collection, and no FAIL.** In the first practice the Live Challenge rewards jobs were not as planned.
- `Shared records deleted, liveChallengeAchievementJobs: …, of which 0 held a place of somebody outside the plan.` For the rewards jobs it must be 0; anything else is a FAIL. For the TEAMS copies (`teamsSyncClasses/…`) a number above 0, or "could not be read", can be right: such a copy lists the whole class, and the next sync writes it again. Show me those lines as printed. (No such line at all is also right: then no shared record was deleted.)
- no `NOTE:` line
- `The journal is removed.` with `<STUDENTS> entries`
- the dry-run file's sha256, `(the one typed)`

What else it can say:

- **`REFUSED. Nothing was deleted.`** STOP and show me the reason.
- **Cut off, `Stopped:` or `NOT COMPLETE`** (first see with `tmux ls` that `run2` is gone, so that two never run at once): once, and only once:

  ```
  . ./names.sh && tmux new-session -d -s resume2 -c "$PWD" bash run.sh resume --resume
  ```

  Then `resume.txt` must say DONE for all. After a resume there are no `actual equals planned` lines, and a NOTE says so in words: that is expected, but tell me, because this practice has then not proved that part. If it does not end in DONE, STOP.
- **`DONE, NOT AS PLANNED`, or any FAIL line.** Do not run it again. Show me every FAIL and NOTE line. Then go on to step 5, which only reads, and stop after it.

## 5. The check (reads only)

Write `WORK/check.sh`. It has no `--delete-kept-records`: the tool refuses that here.

```
[ ! -e "$1.txt" ] || { echo "STOP: $1.txt is there already"; exit 1; }
{
date -u
. ./names.sh && . ./purge.sh && node "$CHECKOUT/scripts/purge-students.mjs" --project "$SCRATCH" --confirm-project "$SCRATCH" --checkout-vouched-by "$LIVE" --district "$DISTRICT" --assume-current-district --out "$OUT" --verify --plan "$PLAN_SHA" --dry-run-sha256 "$DRY_SHA" ${2:+--reviewed-name-matches "$2"}
echo "exit $?"
date -u
} > "$1.txt" 2>&1
```

```
tmux new-session -d -s check2 -c "$PWD" bash check.sh check
```

Five lines, each PASS:

1. every planned student finished
2. nothing left to delete
3. **no record names a planned student.** The first practice failed here: the deletion left some Live Challenge and sync records behind. This is the line this practice is for. Under it, two pieces of information never make it fail, so show me both as printed even when it says PASS: the players that could not be tied to a student, and the finished Live Challenge records that are kept, which must end `None names a deleted player.` If that one says STILL HOLD THE NAME, STOP
4. teachers' content kept. The information under it gives the rewards jobs left: total and "name nobody" must now be the same number, and equal to the plan's "name nobody"
5. no sign-in account left behind: 0 tied, 0 with no owner

Then `PASS: the plan's purge is complete.` and `exit 0`.

- **A FAIL:** STOP. Show me the line as printed: it holds counts and collection names, no student. Do not repair it, do not run anything again.
- **A sixth line, REVIEW:** documents that hold only a name, or an id inside a text or number. It may be somebody else's. STOP and tell me the count. The list is `purge-2/student-purge-names-to-review.json`; I look at it myself. Only when I say so, with the exact number I give you: `tmux new-session -d -s check3 -c "$PWD" bash check.sh check-reviewed NUMBER`. Never choose the number for me.
- Never use `--acknowledge-leftover-accounts` here.

## 6. The counts after (reads only)

```
. ./names.sh && . ./purge.sh && node "$CHECKOUT/scripts/backfill-district.mjs" --count-all --project "$SCRATCH" --district "$DISTRICT" --out "$PWD/after-2.json" > after-2.txt
diff <(grep records before-2.txt) <(grep records after-2.txt)
```

Again NOT COMPLETE with exit 1, as expected; the `diff` shows that total line too, with a smaller number. Expect:

- `grades`: 0, or 1 if one roster record was the connection check (then STUDENTS was 199)
- `outsideIds`: 0
- `adminAuditLog`: STUDENTS more than before
- every other collection that changed is one the plan listed under `deleted`, and is smaller
- the same as before, to the record: `classes`, `assignments`, `assignmentKeys`, `classJoinCodes`, `teacherDirectory`, `disciplineSettings`

Show me every line that does not fit. Do not explain it away.

## 7. Report, then STOP

```
Commit of the checkout:                 GATE before the plan / before the run:
Plan: students / classes:               Plan sha256 / dry-run sha256:
Times, UTC, start and end: plan / run / resume (if any) / check:
My yes, word for word, and its time:
Run: the DONE line, exit code, runs needed:
"actual equals planned": how many PASS, how many FAIL, which:
Shared records deleted, as printed (rewards jobs: 0 of somebody outside the plan):
Rewards jobs: at the plan total / name nobody; at the end total / name nobody:
Under line 3: players tied to nobody / finished records still naming a deleted player:
Check: lines 1 to 5 as printed, line 6 if any, last line, exit code:
Counts before and after: every collection that changed:
What was left behind, and why (counts and collection names only):
Every refusal, STOP, retry or surprise, word for word:
```

Leave out names, ids, project ids and bucket names. Then STOP.

Keep SCRATCH, the export, WORK and `~/mathmaster-purge-2`. Deleting any of them is my own yes. Do not start the purge of LIVE, not even its plan: it has its own prompt and my own yes.
