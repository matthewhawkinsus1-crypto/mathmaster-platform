# R6, each nightly job stays in its own district: the prompt for the owner's terminal

**Filled in on 29 December**, after the merge. The integrator gives it to the owner.

**This page is not a yes.** It releases R6, the switch `scopeJobWalks`, on its own typed yes. It writes no record. Not run by anybody yet.

The order: R4, the first settings release, the mended readiness line 6, the settings copy, **the rules' switch, then R6, then R5, then R7.** The switch is on when this page starts, and it stays on. **The district claims work comes onto `main` only after that switch,** together with this release: it changes a file the functions read, and the switch's page stops when `main` holds one that is not live.

## For the owner: what changes

- Some work is done by jobs that nobody starts: turning in typed answers at the due time, closing live rounds, sending grades to Classroom again. From now on each job looks only at records with your district's label.
- With every record labelled, nobody sees a difference.
- **What goes wrong if something was missed:** a record with no label is found by no job. A typed answer would not be turned in by itself. Nothing is deleted.

## What the integrator fills in

| | |
|---|---|
| Live before it | `f151716d8ab1e6f6e3592993fe17b2447763e4cf`: the first settings release, website only; functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`. The mended line 6 came onto `main` after it, but was never released: it is a tool |
| The commit to release | `9c66336b559e99ab2a5b130501ab909295211c06` |
| Its tree | starts `1ed10363a8a9`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in order | `1030` (the mended line 6: a tool, already on `main`, nothing of it is sent) and `1031` (R6) |
| Functions | 287 before and after, every definition the same. Changed files: `functions/shared/districtTenancy.mjs` (the switch), and `functions/lib/districtRequest.js`, which changes only what R7 turns on later |
| Website, rules, index | no source of the website, no rule and no index changes. The website is sent all the same: the tool does so whenever `functions/shared/` changes |
| What is sent | `indexes,functions,path-admin,rules,hosting`, the tool's full order, about two and a half hours |
| The owner's yes | `Q688` |

Measured on 28 December on the last-three-switches lane's commit `a90dd7daead7`, which stands on R4, the first settings release, the mended line 6 and the district claims work. Audit four: take on every patch of the set. The lane's full test run on the set's end, before the last seven test files came in: 25,041 tests, none failed.

The commit to be merged, `cc396c10894a`, adds one patch to it: four tests' own records get their district; two test files, nothing else.

Tried on the lane's commit of a few hours before, which differs in seven test files and nothing else, on the test emulators with made-up records and a made-up administrator, with the rules' switch on: step 2's report is READY with everything in order, and NOT READY with one record without a label and with one account without a record. The switches read as step 1 says, and the functions' definitions are R4's. **Not tried:** the release tool, not even its plan, and anything against the real project.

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

## 1. Look (reads only)

Ask me to confirm, and wait: the page before this one says yes to all its points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-r6
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r6/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r6"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='f151716d8ab1e6f6e3592993fe17b2447763e4cf'
export NEW='9c66336b559e99ab2a5b130501ab909295211c06'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r6/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r6/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r6/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r6/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r6/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r6/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r6/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r6/names.sh && npx firebase login:list
. ~/mathmaster-r6/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r6/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `1ed10363a8a9`; the log shows exactly two, `1030` and then `1031`. In the first list **five** switches are `true`: the four of R2's page (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`) and `scopeJobWalks`. `refuseInactiveDistrict` and `readDistrictSettings` are `false`, and so are `claimRequired` and `knownDistrictsFromRecords`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `saveBoth`, the other three `false`. Hosting runs `f151716d8ab1e6f6e3592993fe17b2447763e4cf`, Functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-r6/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-r6/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-r6/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,21,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| 1, 2, 8, 21, 23, 24 | READY |
| **6**, staff and students | **READY.** `have no record to read` may be more than 0 only when all of them are `disabled, not judged`. NOT READY: STOP |
| **3**, every kind | **READY.** One record without a label: STOP, label it first as on R4's page |
| **4** | **READY**, `every settings document the program copies is there and equal to its source` |
| **9** | **READY** |
| **10** | NOTED, with the words `every record in the collections the scheduled jobs walk carries an active district, exactly, or none`. This line never says READY. **NOT READY, or other words: STOP.** "Or none" is why line 3 counts too |
| **11** | **READY** |
| **25** | **READY**, `all 7 are in the project's list and built`. `not read`, missing or still being built: STOP; without its index a job fails at its first run |
| **7** | **READY**, `platformFlags/districtTenancy.enforced is true, expected true`: the rules' switch is on. STOP otherwise |

**STOP on anything else, and on any line that says NOT READY.** The report is good for today only.

**Only line 4 is NOT READY, with `differs from its source` or `not copied`?** Then a teacher saved a setting on a page opened before the first settings release. The shared one is right, and nobody reads the copy yet. Step 5 of the first settings release's page puts it right, with that step's own checks and its own typed yes, and these two commands in the place of its first and its writing one:

```
. ~/mathmaster-r6/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-r6/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Then this step's report again: line 4 must then read READY. If it happens a second time, `settings-copy-2` in the place of `settings-copy`.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-r6/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r6/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-r6/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r6/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r6/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r6/names.sh && node scripts/release-firebase.mjs --only indexes,functions,path-admin,rules,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `indexes,functions,path-admin,rules,hosting`; at the end `Plan only.` **STOP on any difference, and if `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release R6 (Q688), with every record labelled and the seven indexes READY`

## 4. The release (this changes the live site)

```
. ~/mathmaster-r6/names.sh && tmux new-session -d -s release6 -c "$CHECKOUT" && tmux pipe-pane -t release6 "cat >> $NOTES/release.log"
. ~/mathmaster-r6/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release6 '. ~/mathmaster-r6/names.sh && node scripts/release-firebase.mjs --execute --only indexes,functions,path-admin,rules,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r6/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r6/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r6/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r6/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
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
| 1 | I sign in with Google as the main administrator; a teacher signs in with Google; made-up student one by PIN; made-up student two with Google | Home, four times |
| 2 | I assign a small lesson to `R2 check`, three questions answered by typing a number, due one hour from now, the box `Final late due date` empty. Write the minute down as DUE | Both students see it |
| 3 | Before DUE each student types a number on one question, does **not** submit, waits until it is saved, and closes the window | Nothing more |
| 4 | **Fifteen minutes after DUE** I look at both grades | Both answers were turned in by themselves and are graded. **This is the proof that the jobs still find their records** |

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**Lines 3 and 11 are the ones that show whether a job missed a record:** line 3 counts records without a label, line 11 those that waited past their job's time. Both must read READY here as before the release.

**Once more in the evening of the first day a class has used MathMaster.** The next release does not wait for this:

```
. ~/mathmaster-r6/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true > "$NOTES/ready-class-day.txt" ; grep -E '^[A-Z ]+ +11[.]|^(NOT READY|NOTED) +3[.]' "$NOTES/ready-class-day.txt" ; grep -cE '^READY +3[.]' "$NOTES/ready-class-day.txt"
```

Expect two lines: line 11 READY, then a number that is not 0. **NOT READY, or any line 3 above the number: STOP and tell the integrator, before the next class day.** A record was saved without a label, and its job does not find it.

**The way back:** on a new yes, a release of `f151716d8ab1e6f6e3592993fe17b2447763e4cf` through the integrator. The jobs then look at every record again. No record was changed, so there is nothing to undo in the records. The rules' switch stays on; its own way back is `back.sh`, on its own page.

## When may the next R5 start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-r6/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end and fifteen minutes after DUE, shows no refusal and no error with words.
4. Nobody reported that they cannot sign in, or that something is missing.
5. The integrator has filled in the next page and said it is ready.

The same day, when all five say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Report before / after (READY, time):      Lines that were not READY:
My yes, word for word, and its time:      Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
