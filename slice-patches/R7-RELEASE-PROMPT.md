# R7, the districts are read from their own records: the prompt for the owner's terminal

**Filled in on 30 December**, after the merge. The integrator gives it to the owner.

**This page is not a yes.** It releases R7, the switch `knownDistrictsFromRecords`, on its own typed yes. It writes no record. Not run by anybody yet.

The order: R4, the first settings release, the mended readiness line 6, the settings copy, **the rules' switch, then R6, then R5, then R7.** The switch is on when this page starts, and it stays on.

## For the owner: what changes

- Until now the program carries a fixed list with your one district. From now on it also knows every district whose own record is active and valid.
- Of the district work nobody sees anything. It makes a second district possible later; it makes none.
- **It also carries the question mends.** In the CAT-ASVAB simulation two questions that marked a wrong choice right are mended, 54 questions that speak of a table show it, and in two more the right choice can no longer be argued about or guessed from its place.
- My Math Path and Live Challenge get them only by two buttons afterwards, each on its own page and its own yes: the ASVAB button (`TEST-PRACTICE-REFRESH-PROMPT.md`), and the course questions, two of them, one in grade 6 and one in grade 7 (`PATH-PUBLISH-TWO-PROMPT.md`).
- **What goes wrong if your district's own record is ever missing, not valid or not active: every job that nobody starts fails**, and says so in the log. So nobody edits that record by hand.

## What the integrator fills in

| | |
|---|---|
| Live before it | `7ee7fe4b1eadfd8e52806f0e8027277406610ac8`: R5 |
| The commit to release | `23f5bdcca7c9688419a0d0801bdf166149317472` |
| Its tree | starts `c367b14effcb`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in order | `1035` (the four question mends) and `1036` (R7) |
| Functions | 287 before and after, every definition the same. Changed files: `functions/shared/districtTenancy.mjs` (the switch), `functions/lib/oneKnownDistrict.js`, `districtRequest.js`, `districtRecords.js` (a comment); and from the question mends `asvab_`, `grade6_` and `grade7_pathQuestionBank_seed.json` in `functions/seeds/pathQuestionBank/`, and `functions-path-admin/release/coursePathReleaseV2.manifest.json` |
| Website, rules, index | one file of the website changes, `src/platform/path/pathReleaseManifest.generated.js`: the name of the course questions' release, of the same length as before. No rule and no index changes. The website is sent all the same: the tool does so whenever `functions/shared/` changes |
| What is sent | `indexes,functions,path-admin,rules,hosting`, the tool's full order, about two and a half hours |
| The owner's yes | `Q732` for this release, with the readiness report READY from top to bottom (`Q731` was the merge). NOTED on line 10, and on 12, 19 or 22, is not NOT READY |

Measured on 28 December on the last-three-switches lane's commit `e9cc70b5e780`, which stands on R4, the first settings release, the mended line 6 and the district claims work. Audit four: take on every patch of the set. The lane's full test run on the set's end, before the last seven test files came in: 25,041 tests, none failed.

Tried on the lane's commit of a few hours before, which differs in seven test files and nothing else, on the test emulators with made-up records and a made-up administrator, with the rules' switch on: step 2's report is READY with everything in order, and NOT READY with one record without a label, with the district ended, and with one account without a record. **Tried again on 30 December on a trial merge of 1035 and R7 on R5:** the same answers, also with the district ended; 287 definitions identical, and the changed files are those of the table. The merged tree differs from the one tried in four files of notes under `docs/plans/switch-ledger/`, nothing else. The switches read as step 1 says, and the functions' definitions are R4's. **Not tried:** the release tool, not even its plan, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: every other release, the switch of the two-district rules, a second district, `refuseInactiveDistrict`, `OWN_SETTINGS`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'23f5bdcca7c9688419a0d0801bdf166149317472'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

Expect: `23f5bdcca7c9688419a0d0801bdf166149317472`, then `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Do not start step 1; ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the first line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: R5's page says yes to all its points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-r7
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r7/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r7"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='7ee7fe4b1eadfd8e52806f0e8027277406610ac8'
export NEW='23f5bdcca7c9688419a0d0801bdf166149317472'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r7/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r7/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r7/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r7/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r7/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r7/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r7/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r7/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r7/names.sh && npx firebase login:list
. ~/mathmaster-r7/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r7/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `c367b14effcb`; the log shows exactly two, `1035` and then `1036`. `Provenance OK`, exit 0. In the first list **seven** switches are `true`: the four of R2's page (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`) and `scopeJobWalks`, `claimRequired` and `knownDistrictsFromRecords`. `refuseInactiveDistrict` and `readDistrictSettings` are `false`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `saveBoth`, the other three `false`. Hosting and Functions both run `7ee7fe4b1eadfd8e52806f0e8027277406610ac8`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-r7/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-r7/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-r7/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,12,19,21,22,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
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
. ~/mathmaster-r7/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-r7/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Then this step's report again: line 4 must then read READY. If it happens a second time, `settings-copy-2` in the place of `settings-copy`.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-r7/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r7/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-r7/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r7/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r7/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r7/names.sh && node scripts/release-firebase.mjs --only indexes,functions,path-admin,rules,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `indexes,functions,path-admin,rules,hosting`; at the end `Plan only.` **STOP on any difference, and if `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release R7 (Q732), with the readiness report READY from top to bottom`

## 4. The release (this changes the live site)

```
. ~/mathmaster-r7/names.sh && tmux new-session -d -s release7 -c "$CHECKOUT" && tmux pipe-pane -t release7 "cat >> $NOTES/release.log"
. ~/mathmaster-r7/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release7 '. ~/mathmaster-r7/names.sh && node scripts/release-firebase.mjs --execute --only indexes,functions,path-admin,rules,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r7/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r7/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r7/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r7/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions both the new commit, `= local HEAD`; `Functions verified` and `Browser access verified` above; exit 0; `JOBS SAME`. **If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `indexes,functions,path-admin,rules,hosting`: for the rules `rules,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions and rules.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

## 5. The made-up class (`R2 check`)

**Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | What I do | What I should see |
|---|---|---|
| 1 | I sign out and in with Google as the main administrator; a teacher signs in with Google; made-up student one by PIN; made-up student two with Google | Home, four times |
| 2 | I assign a small lesson to `R2 check`, three questions answered by typing a number, due one hour from now, the box `Final late due date` empty. Write the minute down as DUE | Both students see it |
| 3 | Before DUE each student types a number on one question, does **not** submit, waits until it is saved, and closes the window | Nothing more |
| 4 | **Fifteen minutes after DUE** I look at both grades | Both answers were turned in by themselves and are graded. **This is the proof that the jobs find the district** |

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**Still owed from R6's page: the check of the first class day.** It belongs to the evening of the first day on which a class has used MathMaster. Neither this release nor the next one waits for it. It is run with this page's folder, and it takes the place of R6's command:

```
. ~/mathmaster-r7/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true > "$NOTES/ready-class-day.txt" ; grep -E '^[A-Z ]+ +11[.]|^(NOT READY|NOTED) +3[.]' "$NOTES/ready-class-day.txt" ; grep -cE '^READY +3[.]' "$NOTES/ready-class-day.txt"
```

Expect two lines: line 11 READY, then a number that is not 0. **NOT READY, or any line 3 above the number: STOP and tell the integrator, before the next class day.** A record was saved without a label, and its job does not find it.

**Since R5 the tool that pays late-pass bonuses needs `--district tx-desoto`.** Without it, it refuses. That stays so.

**The way back:** on a new yes, a release of `7ee7fe4b1eadfd8e52806f0e8027277406610ac8` through the integrator. The program then knows only its fixed list again. **R7 comes off before R5, and R5 before R6.** No record was changed, so there is nothing to undo in the records. The rules' switch stays on; its own way back is `back.sh`, on its own page.

## When may the next step start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-r7/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end and fifteen minutes after DUE, shows no refusal and no error with words.
4. Nobody reported that they cannot sign in, or that something is missing.
5. The integrator says what comes next. **A second district is not made active by this page.** Next are two buttons on the site, each on its own yes, first the course questions (`PATH-PUBLISH-TWO-PROMPT.md`), then ASVAB (`TEST-PRACTICE-REFRESH-PROMPT.md`). Then the small set for a second district (`BEFORE-SECOND-DISTRICT-RELEASE-PROMPT.md`, no switch), then the second settings release (`SETTINGS-TWO-RELEASE-PROMPT.md`), then the record of the demo district, `DEMO-DISTRICT-SKELETON.md`: the settings copy is refused as soon as a second record exists. Before that record, lines 12, 13, 19, 21, 22, 23 and 24 must be READY too.

The same day, when all five say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Report before / after (READY, time):      Lines that were not READY:
My yes, word for word, and its time:      Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
