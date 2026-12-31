# The second settings release, everybody reads the district's own settings: the prompt for the owner's terminal

**Filled in on 31 December**, after the merge. **It waits for the integrator's word:** the integrator reads `main`'s own checks on this commit, and gives the page to the owner only when they are green.

**This page is not a yes.** It proves once more that both places hold the same, then releases the website and the functions together. Each writing step has its own typed yes. Not run by anybody yet.

It comes after the small set for a second district (`BEFORE-SECOND-DISTRICT-RELEASE-PROMPT.md`), which is released and closed, and **before the record of the made-up demo district:** from then on the copy tool refuses.

**By when:** live by Monday 4 January 2027. It turns a switch, and the owner allows no switch change from Tuesday 5 to Friday 8 January (Q102). **On those four days this page is not started: STOP and ask the integrator.** The settings copy in step 3 is not done then either.

## For the owner: what changes

- Since the first settings release each save of the seven settings (bell schedule, course levels, assignment folders, marking periods, pacing, weekly goals, skill overrides) goes to two places. Everybody still reads the shared one.
- **From now on everybody in your district reads the district's own copy.** The two are the same, so nobody sees a difference. A save still goes to both.
- **What goes wrong if something was missed:** a setting that differs in the copy is suddenly the one everybody sees, a bell time for instance. That is why both are compared right before and right after.
- **A teacher whose page is older than the first settings release** saves only to the shared place, which nobody reads any more. The others would not see that change. So every teacher reloads before this.
- A second district will never see your settings, and you never theirs.

## What the integrator fills in

| | |
|---|---|
| Live before it | `06614a7ee2e262f35416b854c05e9f2f1dfc14c1`, website and functions |
| The commit to release | `39c9edb0c2582c0b894734e84a6e5f164bf5177e` |
| Its tree | starts `64c2a6711931`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull request | `1041` |
| Program files changed | four: `functions/shared/districtTenancy.mjs` (the switch `readDistrictSettings`), `src/platform/district/ownSettingsSwitch.js` (`readOwn`), and notes in `functions/lib/sharedSettings.js` and `functions/shared/sharedSettingsDocs.mjs` |
| Functions, rules, index | 287 functions, every definition the same; no rule and no index changes |
| What is sent | `functions,path-admin,hosting`. `path-admin` carries its own copy of `functions/shared/`. No `indexes` and no `rules`: nothing in them changes. About two and a half hours: the functions first, the website last |
| The owner's yes | `Q922` for this release. **Until the owner has said yes to it, this page does not start.** The merge was under `Q909` and `Q910`. **It turns a switch:** `readDistrictSettings` from `false` to `true` on the server, and with it `OWN_SETTINGS` from `saveBoth` to `readOwn` in the website |

Measured on 28 December on the rules lane's commit `9c9f13f819e7`, which stands on the small set. Audit four: take. Cut again on 30 December on R8 and the small set: every change of the program and of the tests is the audited one, line for line; new is only the records of `docs/plans/switch-ledger/`, and audit four took those too on 31 December. The lane's full test run, one line of a test file earlier: 27,223 tests, none failed; one of its 42 emulator jobs did not pass there and passes on this commit. The full run again on 31 December on the tree as it is merged (`64c2a6711931`): 25,081 tests, none failed, two skipped; rules 590 of 590; every emulator and browser run passed. What a person downloads first grows by 1 or 2 bytes.

Tried on an earlier commit with the same program files and tools (only tests differ), on the test emulators with made-up settings: every copy, compare and readiness command below; the functions' definitions are the small set's. **Not tried:** the release tool, the walk by a person, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- **Keep every file in `release-reports/` and in the folders of the releases before this one** (`~/mathmaster-r7`, `~/mathmaster-r8`, `~/mathmaster-small`): nothing deleted, moved or changed there.
- Not in this prompt, each its own yes: every other release, a second district's record, `refuseInactiveDistrict`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'39c9edb0c2582c0b894734e84a6e5f164bf5177e'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

The checkout still stands on the small set's commit, `06614a7ee2e262f35416b854c05e9f2f1dfc14c1`. That is right: step 1 moves it. The integrator has read these checks already; this asks once more, on this computer.

Expect: `39c9edb0c2582c0b894734e84a6e5f164bf5177e`, then `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Do not start step 1; ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the first line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: the small set's page says yes to all its points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-settings2
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-settings2/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-settings2"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='06614a7ee2e262f35416b854c05e9f2f1dfc14c1'
export NEW='39c9edb0c2582c0b894734e84a6e5f164bf5177e'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-settings2/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-settings2/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-settings2/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-settings2/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-settings2/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-settings2/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-settings2/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-settings2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-settings2/names.sh && npx firebase login:list
. ~/mathmaster-settings2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-settings2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `64c2a6711931`; the log shows exactly one line, `Merge pull request #1041`. `Provenance OK`, exit 0. In the first list **eight** switches are `true`, `readDistrictSettings` for the first time; only `refuseInactiveDistrict` is `false`. In the second list **`OWN_SETTINGS = 'readOwn'`**, `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, the other three `false`. Hosting and Functions both run `06614a7ee2e262f35416b854c05e9f2f1dfc14c1`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. Before the copy (reads only)

**Every teacher has loaded MathMaster since the first settings release, or has no page open.** I ask each teacher and tell you: all of them. No tool can see it. STOP until then.

```
. ~/mathmaster-settings2/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true --expect scopeJobWalks=true --expect claimRequired=true --expect knownDistrictsFromRecords=true > "$NOTES/ready-1.txt" ; grep -E '^[A-Z ]+ +(1|2|4|6|7|9)\.' "$NOTES/ready-1.txt" ; grep '^NOT READY' "$NOTES/ready-1.txt"
```

Expect: lines 1, 2, 6 (both), 7 and 9 READY. **No line NOT READY, except line 4** with `differs from its source` or `not copied`: step 3 mends that. STOP otherwise.

## 3. The copy (this writes, on its own yes)

**From here to the end of step 7 no teacher but me changes a setting.**

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt" | tail -4
. ~/mathmaster-settings2/names.sh && grep -cE '^  (to copy|already equal|differs|no source) .* -> districts/tx-desoto/(settings|status)/' "$NOTES/copy-plan.txt"
. ~/mathmaster-settings2/names.sh && grep -E 'DIFFERS:|^  to copy ' "$NOTES/copy-plan.txt"
```

- The second prints **`10`**. STOP on another number.
- The third names what would be written. Only these seven may be there: `classSchedule`, `courseProfiles`, `assignmentFolders`, `gradingPeriods`, `classPacing`, `weeklyPathGoals`, `skillOverrides`. **STOP if a line names `districts/tx-desoto/status/`.**
- `no source` means that nobody has ever saved that setting. That is fine.
- The tool calls the district's copy the newer one when they differ. Here it is not: a page from before the first settings release saves to the shared place alone, and **the shared one is right.** If anything differs here, such a page is still open somewhere: ask the teachers again.

**Nothing in the third, and the first prints `Nothing differs.`** → go to step 4. `SOMETHING DIFFERS: … the shared document is gone` → STOP, the integrator.

Otherwise read me the names, and wait until I type exactly:

`yes, put the shared settings over the district's copy: <the names, with commas>`

COPY_PLAN is the code after `Plan fingerprint:`.

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Expect `COPIED.`, exit 0. `REFUSED`: nothing was written; somebody saved in between: this step again from its top, with a new yes. `WRITTEN`, `NOT KNOWN` or `Stopped`: STOP, and run nothing but the dry run.

If this step is ever done a second time, `settings-copy-2` in the place of `settings-copy`.

## 4. The walk (I do this in the app)

First, what is there now:

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-1.txt" | tail -4
. ~/mathmaster-settings2/names.sh && awk '/ -> /{n=$NF;sub(/.*\//,"",n)} $1=="source"{print n,$2}' "$NOTES/walk-1.txt" > "$NOTES/walk-1-codes.txt" ; wc -l < "$NOTES/walk-1-codes.txt"
```

It must say `Nothing differs.`, then `10`. STOP otherwise.

I am signed in as the teacher of the made-up class `R2 check`, on a page I have just loaded, with that class chosen. **I write down each value before I change it.**

| | What I do | What I should see |
|---|---|---|
| 1 | Weekly Path: another number at `Sessions per week` | The new number stays, no message `Weekly goal not saved` |
| 2 | Pacing: another number at `How far ahead, in parts` | It stays, no message `Pacing not saved` |
| 3 | Pacing, `Skill overrides`: `Recommend` at one skill | It is marked, no message `Override not saved` |
| 4 | Class settings (or `Class & Bell Schedule`): I change nothing, and press `Save Course Settings` | `Course settings saved` |

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-2.txt" | tail -4
. ~/mathmaster-settings2/names.sh && awk '/ -> /{n=$NF;sub(/.*\//,"",n)} $1=="source"{print n,$2}' "$NOTES/walk-2.txt" > "$NOTES/walk-2-codes.txt" ; wc -l < "$NOTES/walk-2-codes.txt"
. ~/mathmaster-settings2/names.sh && diff "$NOTES/walk-1-codes.txt" "$NOTES/walk-2-codes.txt" | grep '^>' | cut -d' ' -f2
```

Expect: **`Nothing differs.`**, `10`, and exactly these four names: `courseProfiles`, `classPacing`, `weeklyPathGoals`, `skillOverrides` (in any order). So each save reached both places. **`SOMETHING DIFFERS` or a name missing: STOP.** A name more: somebody else saved; ask who, and go on if the first line is right.

Then I put the three values back as I wrote them down, load the page again, and see the old values.

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-3.txt" | tail -4
. ~/mathmaster-settings2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/walk-end.txt"
```

`Nothing differs.` again.


## 5. An hour later (reads only)

At least one hour after `walk-end.txt`:

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/hour.txt" | tail -4
. ~/mathmaster-settings2/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/walk-end.txt")"
```

Expect `Nothing differs.`; no refusal and no error with words. **`SOMETHING DIFFERS`:** an old page is still open somewhere. Step 2 and step 3 again, with a new yes, and this step again an hour later.

## 6. The plan, and my yes (reads only)

```
. ~/mathmaster-settings2/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-settings2/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-settings2/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-settings2/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-settings2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-settings2/names.sh && node scripts/release-firebase.mjs --only functions,path-admin,hosting | tee "$NOTES/plan.txt"
```

Expect: only the four files of the table; `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `functions,path-admin,hosting`; at the end `Plan only.` **STOP on any difference, and if `indexes`, `rules` or `database` is named.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests, about how long, and the time. Then wait until I type exactly:

`yes, the second settings release (Q922): turn on readDistrictSettings, set OWN_SETTINGS to readOwn, nothing differs`

**The comparison that decides,** right before the release, at most 30 minutes before I type the project's id:

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/last-before.txt" | tail -4
```

`Nothing differs.`, or STOP and no release today.

## 7. The release (this changes the live site)

**Until this step is done nobody changes a setting.**

```
. ~/mathmaster-settings2/names.sh && tmux new-session -d -s settings2 -c "$CHECKOUT" && tmux pipe-pane -t settings2 "cat >> $NOTES/release.log"
. ~/mathmaster-settings2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t settings2 '. ~/mathmaster-settings2/names.sh && node scripts/release-firebase.mjs --execute --only functions,path-admin,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-settings2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-settings2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-settings2/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-settings2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions both the new commit, `= local HEAD`; `Functions verified` and `Browser access verified` above; exit 0; `JOBS SAME`. **If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `functions,path-admin,hosting`: for `path-admin` `path-admin,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

**At once:**

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/after.txt" | tail -4
```

`Nothing differs.` **`SOMETHING DIFFERS`: STOP and show me the name.** Somebody saved on an old page, and the others do not see it. The integrator says whether the copy of step 3 brings it back.

## 8. The made-up class (`R2 check`)

Every page is loaded again first. **Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | What I do | What I should see |
|---|---|---|
| 1 | I sign out and in with Google: one staff account, the main administrator and the teacher of `R2 check`. Made-up student one signs in by PIN, made-up student two with Google | Home, three times |
| 2 | **A teacher's settings screens now read the district's own copy.** I open Class settings (or `Class & Bell Schedule`) and look at the bell schedule, the marking periods, the assignment folders and the course levels | Everything as before the release, and **no** message `Your school's settings could not be read` |
| 3 | As the class's teacher I change `Sessions per week` in Weekly Path; made-up student one loads their page again | The student sees the new number |
| 4 | I put the number back, load again | The old number, for me and for the student |
| 5 | A teacher who agreed to it looks at their bell times and folders | As before |
| 6 | I upload the small lesson (below) and assign it to `R2 check` only; each student solves its one question, `5x = 35`, and submits | Both see the lesson; feedback; both grades reach me |

**Row 2 cannot show by itself which copy a screen read:** the two are the same, so the screens look the same. Three things together prove it: step 1 printed `OWN_SETTINGS = 'readOwn'` and `readDistrictSettings=true`; step 7 showed that the website and the functions run that commit; and the message does not come.

**The lesson of row 6 comes from a file.** The assignment maker has no editor for one exact question. First you write the file:

```
. ~/mathmaster-settings2/names.sh && cat > "$NOTES/class-check-lesson.json" <<'LESSON'
{
  "schemaVersion": 5,
  "assignment": { "title": "R2 check, second settings release", "courseId": "algebra1" },
  "sections": [
    { "role": "practice", "title": "Practice", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x = 35" }
    ] }
  ]
}
LESSON
. ~/mathmaster-settings2/names.sh && node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); console.log("LESSON FILE READS")' "$NOTES/class-check-lesson.json" && ls "$NOTES/class-check-lesson.json"
```

Expect `LESSON FILE READS` and the file's place. Then I use **Upload Assignment File** and choose that file. **Not `Paste AI Assignment`:** this computer shares its clipboard, and it gave back other text before. `Regular due date`: the end of the next day. `Final late due date`: empty. The lesson has one Practice section and names no standard, so a note that the question has no standard or no DOK is right.

**Two things that are no fault:** a line in the log `saved in Classroom but not returned` for a made-up student who never turned the work in in Classroom; and a grade that is not in Classroom yet before the due time.

**STOP on anything refused or missing.** Write the words and the time down.

**STOP if anybody reads "Your school's settings could not be read", or sees wrong bell times.** Then, now:

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walked.txt" | tail -4
```

**Wait.** At least one hour after `release-end.txt`, and not before:

```
. ~/mathmaster-settings2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/hour-after.txt" | tail -4
. ~/mathmaster-settings2/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"
```

`Nothing differs.` both times; no refusal and no error with words. A line with `sharedSettingsFallback` is no error: it names a setting nobody has ever saved.

**The way back:** on a new yes, a release of `06614a7ee2e262f35416b854c05e9f2f1dfc14c1`, **functions and website together,** through the integrator. Nothing is lost: every save went to both places. **Once a second district has a record, even the made-up one, this release stays on.** Without it the server would write that district's family messages, Teams notices and discipline form status over yours, and show it yours. **Never put back a website older than the first settings release while the functions read the copies:** it would save where the server no longer looks, and no test can see that.

## When may the next step (the record of the demo district) start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 8: every row is right.
3. `Nothing differs.` at once and an hour later, and no error.
4. Nobody reported a wrong bell time, marking period or class setting.
5. The integrator says what comes next, and that its page is ready. For the demo district's record that page is `DEMO-DISTRICT-SKELETON.md`.

The same day, when all five say yes. If another release comes first, it starts from this commit. **One last comparison comes right before the demo's record:** after it the tool still compares, and never copies again.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
Teachers asked (a number, no names):      Copied: which settings, or none:
Compares, each with its time:             The walk: the four names:
My yeses, word for word, and their times: Release: start, end UTC, last line:
Rows of the made-up class:                The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
