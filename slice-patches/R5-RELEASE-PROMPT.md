# R5, an unmarked sign-in counts only while there is one district: the prompt for the owner's terminal

**It is not ready to paste.** Only the commit to release is still missing, `<R5_COMMIT>`. The integrator fills it in once it is merged, and says so. Until then nothing here can run: `names.sh` refuses a blank.

**This page is not a yes.** It releases R5, the switch `claimRequired`, on its own typed yes. It writes no record. Not run by anybody yet.

The order: R4, the first settings release, the mended readiness line 6, the settings copy, **the rules' switch, then R6, then R5, then R7.** The switch is on when this page starts, and it stays on.

## For the owner: what changes

- Today a sign-in without the district's mark counts as your district's. It still does, as long as there is only one district. Nobody who can sign in today is refused.
- **Once a second district is made active, a person or a staff record without the mark is refused.** So this release protects that later day.
- If the list of districts cannot be read for a moment, a person reads "try again" instead of being let in by a guess.
- The release tool itself refuses this release without a readiness report that is READY from top to bottom.
- It also carries a safety update of one part that the server uses, `node-forge` (your Q687). Nobody sees it.

## What the integrator fills in

| | |
|---|---|
| Live before it | `9c66336b559e99ab2a5b130501ab909295211c06`: R6 |
| The commit to release | `<R5_COMMIT>` |
| Its tree | starts `fdfa6f175641`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in order | `1033` (the safety update of `node-forge`, a longer time limit for the checks, and tests) and `1034` (R5) |
| Functions | 287 before and after, every definition the same. Changed files: `functions/shared/districtTenancy.mjs` (the switch), `functions/lib/districtRequest.js`, `districtGuard.js`, `districtStamp.js`, `oneKnownDistrict.js`; and from 1033 the two lists of parts, `functions/package-lock.json` and `functions-path-admin/package-lock.json` |
| Website, rules, index | no source of the website, no rule and no index changes. The website is sent all the same: the tool does so whenever `functions/shared/` changes |
| What is sent | `indexes,functions,path-admin,rules,hosting`, the tool's full order, about two and a half hours |
| The owner's yes | `Q697` for this release (`Q696` was the merge) |
| Since R6 | the Path questions were published on 30 December, closed at 01:21Z, and their log line has its label. No program was released: the live build is still R6's |

Measured on 28 December on the last-three-switches lane's commit `d6fdd3328e85`, which stands on R4, the first settings release, the mended line 6 and the district claims work. Audit four: take on every patch of the set. The lane's full test run on the set's end, before the last seven test files came in: 25,041 tests, none failed.

Tried on the lane's commit of a few hours before, which differs in seven test files and nothing else, on the test emulators with made-up records and a made-up administrator, with the rules' switch on: step 2's report is READY with everything in order, and NOT READY with one record without a label and with one account without a record. The check inside the release tool, alone, took the first report and refused the last. The switches read as step 1 says, and the functions' definitions are R4's. **Tried again on 30 December on the merged files, 1033 and R5 together (tree `fdfa6f175641`):** the same answers, 287 definitions identical, and the changed files are those of the table. **Not tried:** the release tool, not even its plan, the count of addresses, and anything against the real project.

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

Ask me to confirm, and wait: R6's page and the page of the Path questions say yes to all their points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-r5
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r5/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r5"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='9c66336b559e99ab2a5b130501ab909295211c06'
export NEW='<R5_COMMIT>'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r5/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r5/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r5/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r5/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r5/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r5/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r5/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r5/names.sh && npx firebase login:list
. ~/mathmaster-r5/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r5/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `fdfa6f175641`; the log shows exactly two, `1033` and then `1034`. In the first list **six** switches are `true`: the four of R2's page (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`) and `scopeJobWalks` and `claimRequired`. `refuseInactiveDistrict` and `readDistrictSettings` are `false`, and so is `knownDistrictsFromRecords`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `saveBoth`, the other three `false`. Hosting and Functions both run `9c66336b559e99ab2a5b130501ab909295211c06`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Is everything ready? (reads only)

```
. ~/mathmaster-r5/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-r5/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-r5/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,8,9,10,11,21,23,24,25].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| **The last line of the report** | **READY.** The release tool refuses anything else |
| no line | NOT READY |
| 1, 2, 8, 9, 11, **21** | **READY** |
| **6**, staff and students | READY, as on R6's page |
| **23**, my own administrator's record | **READY.** If it says there is no staff record: I sign out and in once, the record is then labelled (kind `teacherDirectory`, on its own yes, as on R4's page), and the report is made again |
| **24**, every teacher's record | **READY** |
| **25** | READY |
| **4** | **READY**, `every settings document the program copies is there and equal to its source` |
| 10 | NOTED, with the words of R6's page |
| **7** | **READY**, `platformFlags/districtTenancy.enforced is true, expected true`: the rules' switch is on. STOP otherwise |

**STOP on anything else, and on any line that says NOT READY.** The report is good for today only.

**Only line 4 is NOT READY, with `differs from its source` or `not copied`?** Then a teacher saved a setting on a page opened before the first settings release. The shared one is right, and nobody reads the copy yet. Step 5 of the first settings release's page puts it right, with that step's own checks and its own typed yes, and these two commands in the place of its first and its writing one:

```
. ~/mathmaster-r5/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-r5/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Then this step's report again: line 4 must then read READY. If it happens a second time, `settings-copy-2` in the place of `settings-copy`.

**The addresses the functions let in without a staff record.** No report sees them. This prints only how many there are, no address:

```
. ~/mathmaster-r5/names.sh && gcloud functions describe platformBuildInfo --gen2 --region us-central1 --project "$LIVE" --format=json > "$NOTES/info.json" && node -e 'const v=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/info.json","utf8")).serviceConfig;if(!v)throw new Error("STOP: not read");console.log("addresses:",String((v.environmentVariables||{}).INITIAL_TEACHER_EMAILS||"").split(",").filter((x)=>x.trim()).length)' ; rm "$NOTES/info.json"
```

The release sets them again, from files on this computer. The same count there, for each file:

```
. ~/mathmaster-r5/names.sh && node -e 'const fs=require("fs");const n=fs.readdirSync("functions").filter((x)=>/^\.env/.test(x)&&!x.endsWith(".example"));console.log("files:",n.length);for(const x of n){const l=fs.readFileSync("functions/"+x,"utf8").split(/\r?\n/).filter((y)=>/^\s*(export\s+)?INITIAL_TEACHER_EMAILS\s*=/.test(y));console.log(x,"addresses:",l.map((y)=>(y.match(/@/g)||[]).length).join("+")||0)}'
```

`addresses: 0` everywhere → go on. Any other number, or an error → STOP. I look at each address myself, in private: each needs a staff record with the district.

## 3. The plan, and my yes (reads only)

```
. ~/mathmaster-r5/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r5/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-r5/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r5/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r5/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r5/names.sh && node scripts/release-firebase.mjs --only indexes,functions,path-admin,rules,hosting | tee "$NOTES/plan.txt"
```

Expect: only the changed files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `indexes,functions,path-admin,rules,hosting`; at the end `Plan only.` Above it stands `This release turns claimRequired on: …`: that is right. Under it the tool prints a command of its own that ends `> readiness.json`: **do not run it.** Step 2 has made the report already; its name is `ready.json`. **STOP on any difference, and if `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, release R5 (Q697), with the readiness report READY from top to bottom`

## 4. The release (this changes the live site)

```
. ~/mathmaster-r5/names.sh && tmux new-session -d -s release5 -c "$CHECKOUT" && tmux pipe-pane -t release5 "cat >> $NOTES/release.log"
. ~/mathmaster-r5/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release5 '. ~/mathmaster-r5/names.sh && node scripts/release-firebase.mjs --execute --only indexes,functions,path-admin,rules,hosting --readiness ~/mathmaster-r5/ready.json' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r5/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r5/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r5/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r5/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Before the question for the project's id it says `Readiness report for "tx-desoto" accepted`. `it is refused: …` → nothing was deployed: STOP, and show me the reasons.

Expect: Hosting and Functions both the new commit, `= local HEAD`; `Functions verified` and `Browser access verified` above; exit 0; `JOBS SAME`. **If it stops part-way:**

- **First, for every command below that goes on:** the tool never prints the report's name, and refuses without it when functions still have to go. So you always put ` --readiness ~/mathmaster-r5/ready.json` straight after `--execute`, also in a command that is to be run "exactly". Where it is not needed the tool ignores it. This is the only change allowed. A report older than one day is refused: make step 2's again.
- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `indexes,functions,path-admin,rules,hosting`: for the rules `rules,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions and rules.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

## 5. The made-up class (`R2 check`)

**Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | What I do | What I should see |
|---|---|---|
| 1 | **First I, the main administrator,** sign out and in with Google. In another window I stay signed in | Home, and all my classes |
| 2 | A teacher who agreed to try it signs out and in with Google | Home, and their classes |
| 3 | Made-up student one signs out, and in by PIN; answers one question | Home; feedback |
| 4 | Made-up student two signs out, and in with Google; answers one question | Home; feedback |

**STOP on anything refused or missing.** Write the words and the time down.

Then step 2's three commands once more, with `ready-after.json` in the place of `ready.json`. The same answers.

**After this release the tool that pays late-pass bonuses needs `--district tx-desoto`.** Without it, it refuses.

**The way back:** on a new yes, a release of `9c66336b559e99ab2a5b130501ab909295211c06` through the integrator. An unmarked sign-in then counts as your district's again, whatever there is. **R5 must be off before any release that turns R2's switches off.** No record was changed, so there is nothing to undo in the records. The rules' switch stays on; its own way back is `back.sh`, on its own page.

## When may the next R7 start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 5: every row is right, and the report after it too.
3. `. ~/mathmaster-r5/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after the release's end, shows no refusal and no error with words.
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
