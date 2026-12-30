# R8, an answer that a grader never finishes: the prompt for the owner's terminal

**Filled in on 30 December**, after the merge. **It waits for the integrator's word:** the integrator reads `main`'s own checks on this commit, and gives the page to the owner only when they are green.

**This page is not a yes.** It releases R8, a mend of the program, on its own typed yes. It turns no switch on or off and writes no record. Not run by anybody yet.

The order: R7, then the second publishing of the Path questions, then R8. The Path questions were published on 30 December (`course-path-v2-e92b856a1bb2b5d6`), and their log line has its label. **That page must be closed before this one starts.**

## For the owner: what changes

- **What was wrong:** a few unusual expressions could keep the grader working without end. Then the student got no answer from it.
- **From now on** the grader gives up after a set number of rounds. The student reads: "This expression could not be worked out. Write it another way." It counts like a move that cannot be read.
- **In Step Algebra**, after a move that the board refuses, the board no longer shows that move as if it had been placed. The student can change it or cancel it.
- **A right answer is still right, and a wrong one still wrong.** No work that is stored is graded again. Teachers and students see no other difference.

## What the integrator fills in

| | |
|---|---|
| Live before it | `23f5bdcca7c9688419a0d0801bdf166149317472`: R7 |
| The commit to release | `666581f983f99f29c7fbdcb9f8bbc100b1544eec` |
| Its tree | starts `0d5191cb13bc`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in order | `1038` (tests only) and `1039` (R8) |
| Functions | 287 before and after, every definition the same. Changed files: `functions/shared/algebra/simplifyFirstMatch.mjs`, and one new, `functions/shared/algebra/simplifyDidNotSettle.mjs` |
| Website | the same two files, which the website uses too, and `src/StepByStepAlgebraCore.jsx` |
| Rules, indexes, jobs, switches | no change |
| What is sent | `functions,path-admin,hosting`. **`path-admin` too:** it carries its own copy of `functions/shared/`. No `indexes` and no `rules`, because nothing in them changes. All 287 functions go, so allow about two and a half hours |
| The owner's yes | `Q843` for this release. The owner's yes to the merge was `Q841` |

Tried on 30 December on the files as they are merged, 1038 and 1039 on R7 (the same tree, `0d5191cb13bc`):

- 287 definitions identical; the changed files are those of the table; no package, rule or index changes.
- Rows 3 to 6 of step 5, except `Submit`, on the site's own Step Algebra board in a test browser with a made-up question. Row 5 on a phone's screen too. The words of step 5 are the board's own.
- Step 2 was tried for R7's page, and nothing that it runs has changed.
- The lane reports its full test run: 25,062 tests, none failed. Audit seven: take on both patches.

**Not tried:** the release tool, not even its plan; `Submit` and the server's marking; and anything against the real project. What is sent was read from the release tool's own list, `scripts/lib/releasePlan.mjs`: a file in `functions/shared/` goes to `functions`, `path-admin` and `hosting`.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- **Keep every file in `release-reports/` and `~/mathmaster-r7`**: nothing deleted, moved or changed there.
- Not in this prompt, each its own yes: the buttons for the Path questions and for ASVAB, SAT, ACT and TSIA2, every other release, the switch of the two-district rules, a second district, `refuseInactiveDistrict`, `OWN_SETTINGS`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'666581f983f99f29c7fbdcb9f8bbc100b1544eec'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

The checkout still stands on R7's commit, `23f5bdcca7c9688419a0d0801bdf166149317472`. That is right: step 1 moves it. The integrator has read these checks already; this asks once more, on this computer.

Expect: `666581f983f99f29c7fbdcb9f8bbc100b1544eec`, then `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Do not start step 1; ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the first line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: R7's page and the page of the two mended Path questions say yes to all their points; if a test-practice button was pressed since, its page is closed too; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-r8
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r8/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r8"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='23f5bdcca7c9688419a0d0801bdf166149317472'
export NEW='666581f983f99f29c7fbdcb9f8bbc100b1544eec'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r8/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r8/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r8/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r8/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r8/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r8/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r8/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r8/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r8/names.sh && npx firebase login:list
. ~/mathmaster-r8/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r8/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `0d5191cb13bc`; the log shows exactly two, `1038` and then `1039`. `Provenance OK`, exit 0. In the first list **seven** switches are `true`: the four of R2's page (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`) and `scopeJobWalks`, `claimRequired` and `knownDistrictsFromRecords`. `refuseInactiveDistrict` and `readDistrictSettings` are `false`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `saveBoth`, the other three `false`. Hosting and Functions both run `23f5bdcca7c9688419a0d0801bdf166149317472`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-r8/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-r8/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-r8/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,12,19,21,22,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| **1** | **READY**: the district's own record exists, is valid and is active |
| **2** | READY: no other district has a record |
| 8, **9**, 11, 21, 23, 24, 25 | **READY** |
| **6**, staff and students | **READY.** `have no record to read` may be more than 0 only when all of them are `disabled, not judged` |
| **The last line of the report** | READY |
| **4** | **READY**, `every settings document the program copies is there and equal to its source` |
| 10 | NOTED, with the words `every record in the collections the scheduled jobs walk carries an active district, exactly, or none` |
| **12**, **19**, **22** | READY, or NOTED with a number: students in no class, students whose record does not name their class's teacher, and lessons in no class. **NOTED does not stop this release:** with one district nobody is refused. But each must be READY before the demo district's record exists, so tell me the three numbers, and the integrator plans the mending now. NOT READY: STOP |
| **7** | **READY**, `platformFlags/districtTenancy.enforced is true, expected true`: the rules' switch is on. STOP otherwise |

**STOP on anything else, and on any line that says NOT READY.** The report is good for today only.

**Only line 4 is NOT READY, with `differs from its source` or `not copied`?** Then a teacher saved a setting on a page opened before the first settings release. The shared one is right, and nobody reads the copy yet. Step 5 of the first settings release's page puts it right, with that step's own checks and its own typed yes, and these two commands in the place of its first and its writing one:

```
. ~/mathmaster-r8/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-r8/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Then this step's report again: line 4 must then read READY. If it happens a second time, `settings-copy-2` in the place of `settings-copy`.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-r8/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r8/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-r8/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r8/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r8/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r8/names.sh && node scripts/release-firebase.mjs --only functions,path-admin,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `functions,path-admin,hosting`; at the end `Plan only.` **STOP on any difference, and if `indexes`, `rules` or `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release R8 (Q843), the grader that gives up`

## 4. The release (this changes the live site)

```
. ~/mathmaster-r8/names.sh && tmux new-session -d -s release8 -c "$CHECKOUT" && tmux pipe-pane -t release8 "cat >> $NOTES/release.log"
. ~/mathmaster-r8/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release8 '. ~/mathmaster-r8/names.sh && node scripts/release-firebase.mjs --execute --only functions,path-admin,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r8/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r8/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r8/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r8/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions both the new commit, `= local HEAD`; `Functions verified` and `Browser access verified` above; exit 0; `JOBS SAME`. **If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `functions,path-admin,hosting`: for `path-admin` `path-admin,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

## 5. The made-up class (`R2 check`)

**Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | What I do | What I should see |
|---|---|---|
| 1 | I sign out and in with Google as the main administrator; a teacher signs in with Google; made-up student one by PIN; made-up student two with Google | Home, four times |
| 2 | I assign a small practice lesson to `R2 check` with one Step Algebra question, `5x = 35` | Both students see it |
| 3 | Student one divides **both** sides by 5 and crosses out the two 5s. In the box for the right side a **wrong** number, 8, then `Check my simplification` | `That is not equal to 35/5. Try the arithmetic again.` The equation is not changed, and no try is used |
| 4 | Student one writes 7 in its place, `Check my simplification`, then `Submit` | `x = 7`, `The equation is solved.`, and after `Submit` it is marked right |
| 5 | Student two divides both sides by **0** | `Multiplying or dividing both sides by zero is not allowed.` The division is **not** left standing on either side. This is the mended board |
| 6 | Student two writes 5 in the place of 0, and goes on as in row 4 | Marked right |
| 7 | I look at both students' work on that lesson | Both right |

**Do not look for an expression that the grader gives up on.** The tests hold that case, and it is not tried on the live site.

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**Still owed, from R6's page and R7's: the check of the first class day.** It belongs to the evening of the first day on which a class has used MathMaster. Neither this release nor the next one waits for it. It is run with this page's folder, and it takes the place of the command on R7's page:

```
. ~/mathmaster-r8/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true > "$NOTES/ready-class-day.txt" ; grep -E '^[A-Z ]+ +11[.]|^(NOT READY|NOTED) +3[.]' "$NOTES/ready-class-day.txt" ; grep -cE '^READY +3[.]' "$NOTES/ready-class-day.txt"
```

Expect two lines: line 11 READY, then a number that is not 0. **NOT READY, or any line 3 above the number: STOP and tell the integrator, before the next class day.** A record was saved without a label, and its job does not find it.

**Since R5 the tool that pays late-pass bonuses needs `--district tx-desoto`.** Without it, it refuses. That stays so.

**The way back:** on a new yes, a release of `23f5bdcca7c9688419a0d0801bdf166149317472` through the integrator. That is R7's program: the grader then has no limit again. The same three parts go. No record was changed, so there is nothing to undo in the records, and every switch stays as it is.

## When may the next step start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-r8/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end, shows no refusal and no error with words.
4. Nobody reported that they cannot sign in, or that something is missing.
5. The integrator says what comes next. **A second district is not made active by this page.** Still to come, each on its own yes: the ASVAB button and the SAT / ACT / TSIA2 button (`TEST-PRACTICE-REFRESH-PROMPT.md`), if not pressed yet; the small set for a second district (`BEFORE-SECOND-DISTRICT-RELEASE-PROMPT.md`); the second settings release (`SETTINGS-TWO-RELEASE-PROMPT.md`); then the record of the demo district.

The same day, when all five say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Report before / after (READY, time):      Lines that were not READY:
My yes, word for word, and its time:      Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
