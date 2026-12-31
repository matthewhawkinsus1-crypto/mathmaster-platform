# The small set for a second district, nothing of one district shows in the other: the prompt for the owner's terminal

**Filled in on 31 December**, after the merge. **It waits for the integrator's word:** the integrator reads `main`'s own checks on this commit, and gives the page to the owner only when they are green.

**This page is not a yes.** It releases six small changes on a typed yes of its own. **No switch is turned.** It writes no record. Not run by anybody yet.

The order: R4, the first settings release, the mended readiness line 6, the settings copy, **the rules' switch, then R6, then R5, then R7, then R8 (the grader that gives up), then this small set.** After it comes the second settings release, and only then the record of the made-up demo district.

**By when:** live by Monday 4 January 2027, with time left on that day or before it for the second settings release after it.

## For the owner: what changes

- Three places on the server did not yet ask whose district a record is. With one district that is no fault. With two, one district could have met something of the other.
- **Late answers of a student who is in no class** are listed for the main administrator. From now on only those of the administrator's own district.
- The other two places are the starting values for lessons and a class's rules on a lesson. Both are still switched off, so nothing there runs yet.
- Two tools for the terminal now write the district on the notes they make.
- With one district nobody sees a difference.

## What the integrator fills in

| | |
|---|---|
| Live before it | `666581f983f99f29c7fbdcb9f8bbc100b1544eec`: R8 |
| The commit to release | `06614a7ee2e262f35416b854c05e9f2f1dfc14c1` |
| Its tree | starts `20e7f785377b`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull request | `1040` |
| Functions | 287 before and after, every definition the same. Changed files: `functions/gradingFunctions.js`, `functions/lib/lateAnswerClasses.js`, `functions/shared/lessonRulesStore.mjs`, `functions/shared/teachingSettingsStore.mjs` |
| Website, rules, index | no source of the website, no rule and no index changes. The website is sent all the same: the tool does so whenever `functions/shared/` changes |
| What is sent | `functions,path-admin,hosting`. `path-admin` carries its own copy of `functions/shared/`. No `indexes` and no `rules`: nothing in them changes. About two and a half hours |
| The owner's yes | `Q899` for this release. **It is asked only once `main`'s checks are green; until the owner has said yes to it, this page does not start.** The owner's yes to the merge was `Q897` |

Measured on 28 December on the last-three-switches lane's commit `2e15628c9e26`, which stands on R4, the first settings release, the mended line 6 and the district claims work. Audit four: take on every patch of the set. Cut again on 30 December on R8 (`666581f983f9`): every change of the program and of the tests is the audited one, line for line; new is only one records commit under `docs/plans/switch-ledger/`. Audit four: take on that too, nothing owed. The lane's full test run on the set's end, before the last seven test files came in: 25,041 tests, none failed. The full run again on 31 December on the tree as it is merged (`20e7f785377b`): 25,068 tests, of which six failed because one package was missing on the test machine; with the packages installed new, those two files pass, 30 of 30. Rules 590 of 590, and every emulator and browser run passed.

Tried on the lane's commit of a few hours before, which differs in nine test files and nothing else, on the test emulators with made-up records and a made-up administrator, with the rules' switch on: step 2's report is READY with everything in order, and NOT READY with one record without a label and with one account without a record. The switches read as step 1 says, and the functions' definitions are R4's. **Not tried:** the release tool, not even its plan, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- **Keep every file in `release-reports/` and in the folders of the releases before this one** (`~/mathmaster-r7`, `~/mathmaster-r8`): nothing deleted, moved or changed there.
- Not in this prompt, each its own yes: every other release, the switch of the two-district rules, a second district, `refuseInactiveDistrict`, `OWN_SETTINGS`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'06614a7ee2e262f35416b854c05e9f2f1dfc14c1'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

The checkout still stands on R8's commit, `666581f983f99f29c7fbdcb9f8bbc100b1544eec`. That is right: step 1 moves it. The integrator has read these checks already; this asks once more, on this computer.

Expect: `06614a7ee2e262f35416b854c05e9f2f1dfc14c1`, then `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Do not start step 1; ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the first line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: R8's page says yes to all its points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-small
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-small/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-small"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='666581f983f99f29c7fbdcb9f8bbc100b1544eec'
export NEW='06614a7ee2e262f35416b854c05e9f2f1dfc14c1'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-small/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-small/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-small/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-small/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-small/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-small/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-small/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-small/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-small/names.sh && npx firebase login:list
. ~/mathmaster-small/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-small/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `20e7f785377b`; the log shows exactly one line, `Merge pull request #1040`. `Provenance OK`, exit 0. In the first list **seven** switches are `true`: the four of R2's page (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`) and `scopeJobWalks`, `claimRequired` and `knownDistrictsFromRecords`. `refuseInactiveDistrict` and `readDistrictSettings` are `false`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `saveBoth`, the other three `false`. Hosting and Functions both run `666581f983f99f29c7fbdcb9f8bbc100b1544eec`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-small/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-small/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-small/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,12,19,21,22,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| **1**, 2, 8, 9, 11, 21, 23, 24, 25 | READY |
| **6**, staff and students | **READY.** `have no record to read` may be more than 0 only when all of them are `disabled, not judged` |
| **The last line of the report** | READY |
| **4** | **READY**, `every settings document the program copies is there and equal to its source` |
| 10 | NOTED, with the words `every record in the collections the scheduled jobs walk carries an active district, exactly, or none` |
| **12**, **19**, **22** | READY, or NOTED with a number: students in no class, students whose record does not name their class's teacher, and lessons in no class. **NOTED does not stop this release:** with one district nobody is refused. But each must be READY before the demo district's record exists, so tell me the three numbers, and the integrator plans the mending now. NOT READY: STOP |
| **7** | **READY**, `platformFlags/districtTenancy.enforced is true, expected true`: the rules' switch is on. STOP otherwise |

**STOP on anything else, and on any line that says NOT READY.** The report is good for today only.

**Only line 4 is NOT READY, with `differs from its source` or `not copied`?** Then a teacher saved a setting on a page opened before the first settings release. The shared one is right, and nobody reads the copy yet. Step 5 of the first settings release's page puts it right, with that step's own checks and its own typed yes, and these two commands in the place of its first and its writing one:

```
. ~/mathmaster-small/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-small/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Then this step's report again: line 4 must then read READY. If it happens a second time, `settings-copy-2` in the place of `settings-copy`.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-small/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-small/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-small/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-small/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-small/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-small/names.sh && node scripts/release-firebase.mjs --only functions,path-admin,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `functions,path-admin,hosting`; at the end `Plan only.` **STOP on any difference, and if `indexes`, `rules` or `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release the small set (Q899), with every line as R8 left it`

## 4. The release (this changes the live site)

```
. ~/mathmaster-small/names.sh && tmux new-session -d -s releasesmall -c "$CHECKOUT" && tmux pipe-pane -t releasesmall "cat >> $NOTES/release.log"
. ~/mathmaster-small/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t releasesmall '. ~/mathmaster-small/names.sh && node scripts/release-firebase.mjs --execute --only functions,path-admin,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-small/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-small/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-small/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-small/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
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
| 1 | I sign in with Google as the main administrator; a teacher signs in with Google; made-up student one by PIN; made-up student two with Google | Home, four times |
| 2 | I, and then the teacher, stay on Home for a minute, outside a class hour, with no class shown to the room | Either nothing about it, or a list `Answers that arrived after the close`: both are right. Decide nothing there. **STOP if it says `Late answers could not be read`** |
| 3 | I upload the small lesson (below) and assign it to `R2 check`; each student solves its one question, `5x = 35`, and submits | Both see the lesson; feedback; both grades reach me |

**The lesson of row 3 comes from a file.** The assignment maker has no editor for one exact question. First you write the file:

```
. ~/mathmaster-small/names.sh && cat > "$NOTES/class-check-lesson.json" <<'LESSON'
{
  "schemaVersion": 5,
  "assignment": { "title": "R2 check, small set", "courseId": "algebra1" },
  "sections": [
    { "role": "practice", "title": "Practice", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x = 35" }
    ] }
  ]
}
LESSON
. ~/mathmaster-small/names.sh && node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); console.log("LESSON FILE READS")' "$NOTES/class-check-lesson.json" && ls "$NOTES/class-check-lesson.json"
```

Expect `LESSON FILE READS` and the file's place. Then I use **Upload Assignment File** and choose that file. **Not `Paste AI Assignment`:** this computer shares its clipboard, and it gave back other text before. The lesson has one Practice section and names no standard, so a note that the question has no standard or no DOK is right. I assign it to `R2 check` only.

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**Still owed, from R6's page and R7's: the check of the first class day.** It belongs to the evening of the first day on which a class has used MathMaster. Neither this release nor the next one waits for it. It is run with this page's folder, and it takes the place of the command on R8's page:

```
. ~/mathmaster-small/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true > "$NOTES/ready-class-day.txt" ; grep -E '^[A-Z ]+ +11[.]|^(NOT READY|NOTED) +3[.]' "$NOTES/ready-class-day.txt" ; grep -cE '^READY +3[.]' "$NOTES/ready-class-day.txt"
```

Expect two lines: line 11 READY, then a number that is not 0. **NOT READY, or any line 3 above the number: STOP and tell the integrator, before the next class day.** A record was saved without a label, and its job does not find it.

**The way back:** on a new yes, a release of `666581f983f99f29c7fbdcb9f8bbc100b1544eec` through the integrator. The server then lists late answers as before. **This set comes off before R8 and R7.** Once a second district has a record it stays on. No record was changed, so there is nothing to undo in the records. The rules' switch stays on; its own way back is `back.sh`, on its own page.

## When may the next step start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-small/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end, shows no refusal and no error with words.
4. Nobody reported that they cannot sign in, or that something is missing.
5. The integrator says what comes next. **A second district is not made active by this page.** Next is the second settings release (`SETTINGS-TWO-RELEASE-PROMPT.md`), then the record of the demo district, `DEMO-DISTRICT-SKELETON.md`: the settings copy is refused as soon as a second record exists. Before that record, lines 12, 13, 19, 21, 22, 23 and 24 must be READY too.

The same day, when all five say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Report before / after (READY, time):      Lines that were not READY:
My yes, word for word, and its time:      Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
