# The second pilot release, the pilot report alone: the prompt for the owner's terminal

**It is not ready to paste.** The integrator fills in every `<…>` below once it is merged, and says so. Until then nothing here can run: `names.sh` refuses a blank.

**This page is not a yes.** It releases the pilot report **turned off**, on one typed yes. It starts no pilot and writes no record. Not run by anybody yet.

It comes after the first pilot release, and goes alone (your decision 67).

## For the owner: what changes

- **Nothing that a teacher or a student can see.** The pilot report, the start check and the end check are in the program, and off for every district.
- **Turning it on is the next step, not this one:** one line in the program, on its own yes and a release of its own. After that, once a pilot is started, a box "Pilot check" shows **only on a Test Cycle given to that pilot's classes alone** (Q892).
- Two commands come with it, to start a pilot and to store its weeks each Monday. Both refuse while the report is off.

## What the integrator fills in

| | |
|---|---|
| Live before it | `<PILOT1_COMMIT>`: the first pilot release |
| The commit to release | `<PILOT2_COMMIT>` |
| Its tree | starts `<PILOT2_TREE>`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in order | `<PILOT2_PULL_REQUESTS>` |
| Functions | **three more than before:** `createPilot`, `getPilotReport`, `storePilotWeeks`. Every other definition the same |
| Program files changed | 21 under `functions/` and 25 under `src/`, most of them the Test Cycle's. The integrator puts the list here: `<PILOT2_FILES>` |
| Rules, indexes, jobs | no change |
| What is sent | `functions,path-admin,hosting`, about two and a half hours |
| The owner's yes | `<NUMBER>` |

Measured on main `666581f983f9` with the first pilot release on it: 287 functions before, 290 after, no conflict. **It is measured again on `main` as it is once the first pilot release is on it.** **Not tried:** the release tool, the walk by a person, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- **Keep every file in `release-reports/`, `~/mathmaster-r7`, `~/mathmaster-r8`, `~/mathmaster-small`, `~/mathmaster-settings2` and `~/mathmaster-pilot1`**: nothing deleted, moved or changed there.
- Not in this prompt, each its own yes: turning the pilot report on, starting a pilot, the days opened, keeping every answer, every other release, a second district, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'<PILOT2_COMMIT>'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

The checkout still stands on the commit that is live now. That is right: step 1 moves it. The integrator has read these checks already; this asks once more, on this computer.

Expect: `<PILOT2_COMMIT>`, then `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Do not start step 1; ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the first line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: the page of the first pilot release says yes to all its points; no class is running and no student is taking a Test; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-pilot2
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-pilot2/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-pilot2"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='<PILOT1_COMMIT>'
export NEW='<PILOT2_COMMIT>'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-pilot2/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-pilot2/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-pilot2/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-pilot2/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-pilot2/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-pilot2/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-pilot2/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-pilot2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-pilot2/names.sh && npx firebase login:list
. ~/mathmaster-pilot2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-pilot2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `<PILOT2_TREE>`; the log shows exactly `<PILOT2_PULL_REQUESTS>`. `Provenance OK`, exit 0. In the first list **eight** switches are `true`; only `refuseInactiveDistrict` is `false`. In the second list `OWN_SETTINGS` is `readOwn`, `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, the other three `false`. Hosting and Functions both run `<PILOT1_COMMIT>`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-pilot2/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-pilot2/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect readDistrictSettings=true --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-pilot2/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,12,19,21,22,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| **1** | **READY**: the district's own record exists, is valid and is active |
| **2** | READY: no other district has a record |
| 8, **9**, 11, 21, 23, 24, 25 | **READY** |
| **6**, staff and students | **READY.** `have no record to read` may be more than 0 only when all of them are `disabled, not judged` |
| **The last line of the report** | READY |
| **4** | what the last page before this one says. `<LINE_4>` |
| 10 | NOTED, with the words `every record in the collections the scheduled jobs walk carries an active district, exactly, or none` |
| **12**, **19**, **22** | READY, or NOTED with a number: students in no class, students whose record does not name their class's teacher, and lessons in no class. **NOTED does not stop this release:** with one district nobody is refused. But each must be READY before the demo district's record exists, so tell me the three numbers, and the integrator plans the mending now. NOT READY: STOP |
| **7** | **READY**, `platformFlags/districtTenancy.enforced is true, expected true`: the rules' switch is on. STOP otherwise |

**STOP on anything else, and on any line that says NOT READY.** The report is good for today only.

### One Test Cycle on the program as it is now

Row 2 of the walk (step 5) looks at it again after the release. The Test comes from a file, because the assignment maker has no editor for it. First you write two files, alike but for the title:

```
. ~/mathmaster-r8/names.sh && cat > "$NOTES/short-test-before.json" <<'SHORT'
{
  "schemaVersion": 5,
  "assignment": { "title": "R2 check, short Test before", "courseId": "algebra1", "gradingPurpose": "test" },
  "assessmentPolicy": { "mode": "testCycle", "passingScore": 70 },
  "testBlueprint": {
    "blueprintId": "r2-check-short-test", "version": 1, "title": "R2 check, short Test", "courseId": "algebra1",
    "targets": [
      { "targetId": "two-step", "label": "Solve a two-step equation", "alignmentKey": "texas:A.5A", "dok": 1, "difficultyBand": 3, "representation": "symbolic", "questionCount": 1, "weight": 1, "anchor": true, "familyIds": ["mm_A_5A_v2_two-step"] },
      { "targetId": "context", "label": "Solve an equation from a story", "alignmentKey": "texas:A.5A", "dok": 2, "difficultyBand": 3, "representation": "context", "questionCount": 1, "weight": 1, "anchor": false, "familyIds": ["mm_A_5A_v2_context-equation"] }
    ]
  },
  "sections": [
    { "role": "review", "title": "Review", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x = 35" }
    ] }
  ]
}
SHORT
. ~/mathmaster-r8/names.sh && sed 's/short Test before/short Test after/' "$NOTES/short-test-before.json" > "$NOTES/short-test-after.json"
. ~/mathmaster-r8/names.sh && for f in before after; do node scripts/check-teacher-import.mjs "$NOTES/short-test-$f.json"; echo "exit $?"; done
```

Expect twice `preflight: valid`, `0 error(s)`, `3 warning(s)` and `exit 0`. The warnings are right: Corrections come from the student's own mistakes, and the one Review question names no DOK and no standard.

Then, on the site:

1. The teacher uses **Upload Assignment File** and chooses `short-test-before.json`. **Not `Paste AI Assignment`:** this computer shares its clipboard. The Test has two questions, drawn from the published My Math Path questions, and one Review question. Assign it to `R2 check` only. Set no Test day: then it is open at any time.
2. The teacher opens its results, presses **Open secure Test sessions for this class**, and then **Waive Review** for made-up student one.
3. Student one takes the Test and turns it in. The teacher presses **Release 1 Test result**. I write the score down.

**STOP on anything refused or missing**, and tell the integrator the words. **Not the two Tests that come with the program:** they are on hold until their questions have new numbers.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-pilot2/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-pilot2/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-pilot2/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-pilot2/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-pilot2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-pilot2/names.sh && node scripts/release-firebase.mjs --only functions,path-admin,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; from the comparison a first line ending `287 function(s) at <PILOT1_COMMIT>, 290 in this checkout.`, then exactly three lines `added`: `createPilot`, `getPilotReport`, `storePilotWeeks`, nothing removed or changed, and then `The definitions differ.`, and an exit of 1. Both are right this time; `Provenance OK`, exit 0; the steps in the order of `functions,path-admin,hosting`; at the end `Plan only.` **STOP on any difference, and if `indexes`, `rules` or `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release the pilot report, turned off (<NUMBER>)`

## 4. The release (this changes the live site)

```
. ~/mathmaster-pilot2/names.sh && tmux new-session -d -s releasep2 -c "$CHECKOUT" && tmux pipe-pane -t releasep2 "cat >> $NOTES/release.log"
. ~/mathmaster-pilot2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t releasep2 '. ~/mathmaster-pilot2/names.sh && node scripts/release-firebase.mjs --execute --only functions,path-admin,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-pilot2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-pilot2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-pilot2/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-pilot2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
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
| 2 | The teacher opens the Test Cycle made before this release (the end of step 2) | The score as it was. **No box "Pilot check"** |
| 3 | The teacher uploads `short-test-after.json` the same way and assigns it to `R2 check` only. **No box "Pilot check"** there either | Both students' cards say "Test", never "Start check" |
| 4 | The teacher presses **Open secure Test sessions for this class**. For student one, **Waive Review** | Student one can start the Test. Student two still has Review first |
| 5 | Student one takes the Test and turns it in | No score yet |
| 6 | The teacher presses **Release 1 Test result** | Student one sees the score, their own answers and which were right. The correct answers and worked solutions stay closed, because student two has not turned theirs in. **That is right** |
| 7 | The teacher looks at student one's grade for it in MathMaster | The same score |

Then the command that starts a pilot, which must refuse:

```
. ~/mathmaster-pilot2/names.sh && node scripts/start-pilot.mjs --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --pilot made-up-check --first-week 2027-02-22 --last-week 2027-03-01 --class made-up ; echo "exit $?"
```

Expect `The pilot report is off for tx-desoto in this checkout. Nothing was read.` and an exit that is not 0. **STOP if it says anything else.**

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**Since R5 the tool that pays late-pass bonuses needs `--district tx-desoto`.** Without it, it refuses. That stays so.

**The way back:** on a new yes, a release of `<PILOT1_COMMIT>` through the integrator. The same three parts go. The three new functions then stay behind, refusing, until the integrator says how they are removed. No record was changed.

## When may the next step start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-pilot2/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end, shows no refusal and no error with words.
4. Nobody reported that they cannot sign in, or that something is missing.
5. The integrator says what comes next: turning the pilot report on for your district, on its own yes and in a release of its own, by Friday 12 February. Then the pilot's record, by Friday 19 February.

The same day, when all five say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Report before / after (READY, time):      Lines that were not READY:
My yes, word for word, and its time:      Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
