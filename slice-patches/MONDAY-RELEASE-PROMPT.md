# The Monday release, the new student view and the finished work that was switched off: the prompt for the owner's terminal

**NOT READY TO PASTE YET.** Two things are missing: the number of the owner's yes, which stands as `<NUMBER>`, and the integrator's own reading. **While `<NUMBER>` stands on this page: STOP, start nothing.**

**This page is not a yes.** It has two writing steps, the index file and the release, and each has its own typed yes. Not run by anybody yet.

It comes after the second settings release, which was closed on 1 January 2027.

**By when:** Monday 4 January 2027, with every step and the look an hour later done that day. The release takes about two and a half hours, so step 5 starts by early afternoon. It turns switches, and the owner allows no switch change from Tuesday 5 to Friday 8 January (Q102). **On those four days this page is not started: STOP and ask the integrator.** After them it can go on Saturday 9 January or later.

**A release that began on Monday and is not complete at midnight** has some or all of its functions out and the old website. It may be finished on Tuesday 5 January (Q952; my words: "Students don't come back until Wednesday. So that is not a problem."). It is finished as early that day as possible, with the command step 5 names and no other part, and the walk and the look an hour later are done that day too. **Only a release that began on Monday under its own yes:** none is begun on Tuesday. **If it is not complete by Tuesday evening: STOP and ask the integrator;** students are back on Wednesday 6 January. The old website works with the new functions, but until the website is out a pasted look-alike answer can be marked wrong on the screen and right by the server.

## For the owner: what changes

**Students:**

- **Every student opens MathMaster in the new student view.** The same work, grades and saves, on new screens. For every student at once: yes, the integrator confirmed it on 1 January after the last journeys (Q926).
- **The way back for one student** is a link: the site's address with `?classic=1` at the end. That student then has today's view on that device. `?studentView=new` brings the new one back. There is no button for it. A Chromebook that forgets everything at sign-out forgets this too.
- **An old browser keeps today's view by itself:** Chrome before 105, Safari before 15.4, Firefox before 121. Nothing is said on the screen, and nothing is wrong.
- On a phone, closing a worked example no longer brings the keypad up at once, and on the smallest phones the task makes room for the work while the keypad is up.
- On a short Chromebook screen the calculator fits, and the graphing calculator's keys stay in sight. Its resize button no longer lies over the Enter key.
- On a phone or a turned tablet the box a student types in stays in sight above the number keypad.
- Worked examples move, step by step, when the student presses Next or Play. Classwork can open with notes, if the teacher ticked it.
- On a Test, a tool a student never touched counts as "no answer yet". No score changes.
- An answer pasted with look-alike letters or digits is no longer wrong for that reason alone.

**Teachers:**

- Web links that came with a lesson are listed before it can be saved: Keep or Remove.
- "How new lessons start": due time, late work and more, once for all classes or for one.
- After a Test is released, an ordinary teacher sees which questions the class missed. **The main administrator is not shown this.**
- The request a teacher copies for an AI is longer: it says how to write each kind of question.
- A teacher who chose Classic keeps it.

**You, the main administrator:** a new first tab in Administration, "Your school".

**Nobody sees:** right answers are counted by how hard the question was, and each scheduled job leaves one small record, which is deleted after 14 days.

## What the integrator fills in

| | |
|---|---|
| Live before it | `39c9edb0c2582c0b894734e84a6e5f164bf5177e`, website and functions |
| The commit to release | `f53ee8e72f1da74497179b69b697ef8cd5b6b15a` |
| Its tree | starts `261cd45ad920`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests, in this order | 1. the keypad set #1043 (1, 1b, 1c, 1d, 2, 2b, 2c, 2d, 3-after-2, 4, 5, 6, 8, 7, and 9 and 10, which are for tests only) · 2. the new student view, with a teacher's Classic choice #1044 (25, three of them, `main-11`, `19c` and `19d`, for tests and checks only) · 3. the switch-on set, with the look-alike set #1045 (17) · 4. the export's mend #1046 (1) · 5. the demo's two patches #1047 (2) · 6. #1048, two sets in one: checks of today's view, tests only (1), and nothing lies on the graphing calculator's keys (`19e`, students see it) (1) |
| How many merges that is | 6 |
| Program files changed | `133 files changed, 3259 insertions(+), 668 deletions(-)` (the last line of `git diff --stat` in step 4) |
| Functions, rules, index | 287 functions, every definition the same; no rule, no index and no database rule changes |
| What is sent | first the index file alone, only if step 2 says it is needed; then `functions,path-admin,hosting`, **the functions before the website**: "How new lessons start" needs them. About two and a half hours |
| The owner's yes | `<NUMBER>` for this release. The parts have theirs: Q288, Q900, Q901, Q906, Q931 (keypad), Q935, Q936 (`main-5`, `main-6`), Q942 (`main-8`), Q947 (`main-7`), Q948 (the look-alike set), Q744, Q768, Q940, Q941 (student view 16 to 18), Q923 to Q926, Q929, Q934, Q945 (student view), Q927 (Classic choice), Q747, Q748, Q912 to Q915, Q917 to Q921, Q932 (switch-on set; Q747, Q748 and Q921 are 0009's), Q933 (index file), Q950 (`19d`), Q1025 (`19e`), Q952 (finishing on Tuesday), Q902 (export), Q943 and Q904 (the demo's two patches). **Until the owner has said yes to `<NUMBER>`, this page does not start** |

**The look-alike set is in this release,** with its switch `FOLD_LOOK_ALIKE_CHARACTERS` on. **It changes how answers are marked:** a letter or digit that looks right but was pasted, or typed on another keyboard, as a different character (`４９` for `49`) gets the mark its plain spelling gets, right or wrong. Work already marked is not marked again. Functions and website must hold it together: between the two, a screen can say one thing and the server another.

**The demo's two patches are in this release.** They prepare the screens of a made-up demo district, with their switch `SCREENS_FOLLOW_DISTRICT` off. For people nothing changes: with the switch off the website is the same file for file. One part is live at once: a sign-in asks the server one more question, which screens the person's district has, and for this district the answer is the same as before. If that question fails, the sign-in goes on without its answer: it never stops a sign-in.

**The functions are out no later than the website, always.** The switch-on set and the demo's patches change what the server does, and a new website must not meet the old functions. The release does it in that order by itself.

**The switches, before and after.** Step 1 prints every one of them.

| Switch | Live now | After |
|---|---|---|
| `NEW_STUDENT_VIEW` | false | **true** |
| `RECORD_RIGHT_BY_DOK` | false | **true** |
| `useToolRule` | false | **true** |
| `recordScheduledRuns` | false | **true** |
| `LESSON_LINK_CHECK` | false | **true** |
| `AUTHORING_CARDS` | false | **true** |
| `TEACHING_SETTINGS` | false | **true** |
| `recommendations`, in two files | false in one, not there in the other | **true** in both |
| `YOUR_SCHOOL` | false | **true** |
| `MOVING_EXPLANATIONS` | false | **true** |
| `CLASSWORK_NOTES` | false | **true** |
| `FOLD_LOOK_ALIKE_CHARACTERS` | false | **true** |

Twelve switches go on. `SCREENS_FOLLOW_DISTRICT` is new and stays **false**.

**What a person downloads first**, in bytes, compressed:

| | Live now | After | Change |
|---|---|---|---|
| Sign-in | 137,746 | 138,086 | +340 |
| A student's Home | 667,382 | 669,576 | +2,194 |
| A teacher's Home | 788,058 | 760,635 | −27,423 |

The owner's yes: **Q949** (+340 / +2,195 / −27,422; it replaces Q946 and Q938). Both Homes are one byte smaller than that, which is no change.

Measured on 2 January on the merged commit, tree `261cd45ad920`, against the live commit, both built with the same fixed stamp. A student's Home is counted with the two files of the new view that it waits for (`NEW_STUDENT_HOME_KEYS` in `scripts/lib/firstLoadBudget.mjs`); a count without them reads about 30,000 bytes too low. There the functions were 287 before and after with every definition the same, and no rule and no index changed. The two files of step 7 were read by the program's own checker there and are valid.

**Not tried:** the release tool, the walk by a person, and anything against the real project. Never seen with the switch on, by anybody: a Test's screens with an untouched tool in a real browser; a real AI given the longer request; the item analysis with button and server together; a whole school. In the lanes' runs a whole Live Challenge failed once: at its second lobby the teacher's console did not count a student within 15 seconds. It did not happen again in 10 more tries, and the cause is not known; these changes do not touch the console or its server code.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- **If the words NOT READY stand at the top of this page, STOP.** It was not finished.
- **If anything differs from this page, STOP and show me.**
- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`, not for the index file either.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- **The live project's id is typed by me, when the tool asks for it.** You never type it, write it into a file or put it into an answer. In the commands it stands as `$LIVE`.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- **Keep every file in `release-reports/` and in the folders of the releases before this one** (`~/mathmaster-r7`, `~/mathmaster-r8`, `~/mathmaster-small`, `~/mathmaster-settings2`): nothing deleted, moved or changed there.
- Not in this prompt, each its own yes: every other release, a second district's record, `refuseInactiveDistrict`, any switch that is not in the table above, any launch step.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## Before step 1: is `main` green? (reads only)

```
date
cd ~/mathmaster-platform && git fetch origin && git rev-parse origin/main
cd ~/mathmaster-platform && node --input-type=module -e "const g=await import('./scripts/lib/ciGateStatus.mjs');const r=await g.fetchCiGate({repo:'matthewhawkinsus1-crypto/mathmaster-platform',sha:'f53ee8e72f1da74497179b69b697ef8cd5b6b15a'});console.log('MAIN GATE:',r.state,r.error||r.url||'')"
```

Expect: a date that is **not** 5, 6, 7 or 8 January; `f53ee8e72f1da74497179b69b697ef8cd5b6b15a`; `MAIN GATE: passed`. Go on only then.

- `running` or `missing`: the checks of `main` are not finished. They take about 45 minutes. Ask again later with the same command.
- `failed`: STOP and tell the integrator, who puts it right. Never an override.
- `unknown`: GitHub did not answer. Once more after five minutes; then STOP.
- Another commit on the second line: `main` has moved. STOP and tell the integrator.

## 1. Look (reads only)

Ask me to confirm, and wait: the integrator says this page is next; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-monday
grep '^export PATH=' ~/mathmaster-settings2/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-monday/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-monday"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='39c9edb0c2582c0b894734e84a6e5f164bf5177e'
export NEW='f53ee8e72f1da74497179b69b697ef8cd5b6b15a'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-monday/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-monday/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-monday/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-monday/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-monday/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-monday/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-monday/names.sh && npx firebase login:list
. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-monday/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `261cd45ad920`; the log shows exactly 6 lines, the pull requests of the table in its order and no other. `Provenance OK`, exit 0. Hosting and Functions both run `39c9edb0c2582c0b894734e84a6e5f164bf5177e`. 17 jobs, all `ENABLED`. Two things look odd here and are right before the release: the functions' commit is printed with its first 12 characters only, and `≠ local HEAD` stands at both. **STOP on any other difference.**

**The switches:**

```
. ~/mathmaster-monday/names.sh && git grep -E '^(export )?const (NEW_STUDENT_VIEW|RECORD_RIGHT_BY_DOK|LESSON_LINK_CHECK|AUTHORING_CARDS|TEACHING_SETTINGS|YOUR_SCHOOL|MOVING_EXPLANATIONS|CLASSWORK_NOTES|SCHEDULED_RUN_SWITCHES) = ' -- src functions
. ~/mathmaster-monday/names.sh && git grep -E '^ +(useToolRule|recommendations): (true|false)' -- functions/lib/testBlankAnswer.js functions/shared/districtProfileData.mjs src/platform/district/districtLaterScreens.js
. ~/mathmaster-monday/names.sh && git grep -E '^(export )?const (OWN_SETTINGS|BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|LESSON_RULES|PASTED_LIST_ROSTERING|FOLD_LOOK_ALIKE_CHARACTERS|HELD_RESULTS_WAIT|MASTERED_NEEDS_HARDER_RIGHT|LATE_PASS_FINISH|SCREENS_FOLLOW_DISTRICT) = ' -- src functions
. ~/mathmaster-monday/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
```

- **The first: nine lines, all on.** Eight end in `= true;`, and the ninth reads `SCHEDULED_RUN_SWITCHES = Object.freeze({ recordScheduledRuns: true });`.
- **The second: three lines, all `true`:** `useToolRule` once, `recommendations` in two files.
- **The third: one is new on, the rest as before:** `OWN_SETTINGS = 'readOwn'`; `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`; `FOLD_LOOK_ALIKE_CHARACTERS = true`; the other six are `false`, `SCREENS_FOLLOW_DISTRICT` among them. Ten lines.
- **The fourth has not changed:** eight are `true`, only `refuseInactiveDistrict` is `false`.

STOP on any difference.

## 2. Is the 14-day rule already on? (reads only)

The records of the scheduled jobs are to be deleted 14 days after they are written. The rule for it is in the index file, and earlier releases have already sent that file, so it is probably on.

```
. ~/mathmaster-monday/names.sh && git diff --stat "$OLD" HEAD -- firestore.indexes.json
. ~/mathmaster-monday/names.sh && gcloud firestore fields ttls list --project "$LIVE" | tee "$NOTES/ttl-before.txt"
```

Expect nothing from the first. In the second look for the entry of `scheduledJobRuns` and `expireAt`, and read its `state`:

- **`ACTIVE`: it is on. Skip step 3 and say so.** Nothing is sent, and its yes is not needed.
- `CREATING`: it is on its way. Skip step 3 as well.
- The entry is not there, or `INACTIVE`: step 3.
- `NEEDS_REPAIR`, or an error: STOP and tell the integrator.

## 3. The index file (this writes, on its own yes, only when step 2 says so)

```
. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --only indexes | tee "$NOTES/plan-indexes.txt"
```

Expect under `Steps, in order:` exactly one step, `firestore:indexes`, and at the end `Plan only.` Above the steps stand lines like `functions because …` and `hosting because …`: they only say what has changed, and they do not count. STOP if there is a second step, or if it says that something would be deleted.

Tell me what my yes covers, and wait until I type exactly:

`yes, send the index file (Q933): records of scheduled jobs are deleted after 14 days`

- The records of the scheduled jobs go 14 days after they are written. They hold no person.
- The same file holds such a rule for students' own goal words. That feature is off, so there is nothing to delete.
- Any index in the file that is not out yet goes out with it. No index is deleted.

```
. ~/mathmaster-monday/names.sh && tmux new-session -d -s monday-index -c "$CHECKOUT" && tmux pipe-pane -t monday-index "cat >> $NOTES/indexes.log"
tmux send-keys -t monday-index '. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --execute --only indexes' Enter
```

It asks for the project's id. I open that window with `tmux attach -t monday-index` and type it there; Ctrl and B, then D, leaves the window without stopping anything. Expect `Release complete: firestore:indexes.` `Failed step:`: STOP. Then:

```
. ~/mathmaster-monday/names.sh && gcloud firestore fields ttls list --project "$LIVE" | tee "$NOTES/ttl-after.txt"
```

 **It takes ten minutes or more until the rule reads `ACTIVE`; another state now is no fault, and the release does not wait for it.**

## 4. The plan, and my yes (reads only)

```
. ~/mathmaster-monday/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-monday/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-monday/names.sh && git diff --stat "$OLD" HEAD -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json | tee "$NOTES/files.txt" | tail -1
. ~/mathmaster-monday/names.sh && git diff --name-only "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-monday/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-monday/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --only functions,path-admin,hosting | tee "$NOTES/plan.txt"
```

Expect: `133 files changed, 3259 insertions(+), 668 deletions(-)`; nothing from the second; 287 functions on both sides and `Every function's definition is identical.`; `Provenance OK`, exit 0; the steps in the order of `functions,path-admin,hosting`; at the end `Plan only.` In the trial it was 43 steps: 39 groups of functions, two checks, one last function alone (`closeOverdueLiveChallengeRounds`), path-admin, hosting. The two checks may say `else path-admin, rules and Hosting wait`; those are only words. **STOP on any difference, and if indexes, rules or database have a STEP of their own.**

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

**My own look, before the release** (I change nothing and save nothing): I open Setup, `Schedule` (in the Classic view `Class & Bell Schedule`), `A/B Bell Schedule`, `Edit normal bell times`, and take a picture or write down, **for the A day and for the B day,** every period's tick (does it meet on this day), its start and its end. The buttons for that are `A Day` and `B Day` under `Edit normal bell times`. **Never `Use A Day Today` or `Use B Day Today` above them: they change today's day. And I do not press `Save A/B Schedule`.** It is compared in row T17.

STOP here. Tell me the commit, the pull requests, about how long, and the time it would end. **If it would end too late to do step 7 and the look an hour later today, say so; then it does not start.** Then wait until I type exactly:

`yes, the Monday release (<NUMBER>): turn on the twelve switches of the table, the new student view for every student among them`

## 5. The release (this changes the live site)

```
. ~/mathmaster-monday/names.sh && tmux new-session -d -s monday -c "$CHECKOUT" && tmux pipe-pane -t monday "cat >> $NOTES/release.log"
. ~/mathmaster-monday/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t monday '. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --execute --only functions,path-admin,hosting' Enter
```

It prints the plan again and asks for the project's id. I open that window with `tmux attach -t monday`. If it is the plan I said yes to, I type the id there. Ctrl and B, then D, leaves the window without stopping the release. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-monday/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-monday/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-monday/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-monday/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions both the new commit, `= local HEAD`; `Functions verified` and `Browser access verified` above; exit 0; `JOBS SAME`. **If it stops part-way** (and past midnight: the rule at the top of this page first):

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `functions,path-admin,hosting`: for `path-admin` `path-admin,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

## 6. The new student view, on a made-up student, first

**Before anything else of the made-up class.** Each page is loaded again first: a page that was open keeps today's view until then. SITE is the site's address.

First I write the lesson's file, assign it (step 7 explains the parts), and only then look as a student:

```
. ~/mathmaster-monday/names.sh && cat > "$NOTES/class-check-lesson.json" <<'LESSON'
{
  "schemaVersion": 5,
  "assignment": { "title": "R2 check, Monday release", "courseId": "algebra1" },
  "classroomIntegration": { "additionalLinks": [ { "title": "A made-up link", "url": "https://www.example.org/made-up" } ] },
  "sections": [
    { "role": "classwork", "title": "Classwork", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x + 3 = 2x - 9" }
    ] },
    { "role": "practice", "title": "Practice", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x = 35" },
      { "prompt": "What is 7 times 7? For this check, copy one of these into the box: ５０ or ４９", "studentActions": ["evaluateExpression"], "responses": [ { "id": "product", "label": "Product", "answer": "49" } ] }
    ] }
  ]
}
LESSON
. ~/mathmaster-monday/names.sh && node scripts/check-teacher-import.mjs "$NOTES/class-check-lesson.json" ; echo "exit $?"
```

Expect `preflight: valid`, `0 error(s)`, `6 warning(s)`, exit 0. The warnings are right: the three questions name no DOK and no standard.

I sign in as the teacher of `R2 check`, use **Upload Assignment File** and choose that file. **Not `Paste AI Assignment`:** this computer shares its clipboard, and it gave back other text before. Now rows T1 and T2 of step 7 are done on the way. `Regular due date`: the end of the next day. `Final late due date`: empty. I assign it to `R2 check` only.

| | What I do | What I should see |
|---|---|---|
| S1 | Made-up student one signs in by PIN on this computer | The new Home. The places are in a row or at the side: Home, Assignments, Grades, My Path, Rewards, Tests |
| S2 | The student goes to each place once and back | Each opens. No empty page, no error |
| S3 | The student opens the lesson, solves the Practice question `5x = 35`, submits, and goes to Grades | Feedback on the answer, and the lesson with its grade |
| S4 | The student opens the Classwork question. **First comes the note of row T2, then a worked example: no fault.** The student presses `Go to Classwork`, closes the example, types half an answer, loads the page again and opens the question again | The half answer is still there |
| S5 | **The way back:** the same student opens `SITE/?classic=1` | Today's student view, with the same work and grades. It stays today's view after another reload |
| S6 | The same student opens `SITE/?studentView=new` | The new view again |
| S7 | **On a real Chromebook, by my own hands:** student two signs in with Google, opens the lesson, solves **the Practice question `5x = 35`** by keyboard and touchpad (**not Classwork: rows T3 and T4 need it untouched**), submits, and presses Full screen once | The new Home; nothing covers the answer box or Submit; the answer counts. If the question offers the graphing calculator: open it, show its keys, type 1 and press the middle of Enter; a new line comes. `Full screen is not available here` is no fault |
| S8 | **On a real phone, by my own hands:** student one signs in by PIN, opens a question, taps its box so that the number keypad comes, types, turns the phone on its side and back | The places are in a bar at the bottom. **The box being typed in stays in sight above the keypad** each time. If a worked example is open and the student closes it, the keypad does not jump up by itself. Submit can be reached |
| S9 | I, as the teacher, open the preview of a student | Today's student view. That is right: the preview does not change |

**If the Chromebook or the phone shows today's view in S7 or S8,** look at the browser's version first. Chrome before 105, Safari before 15.4 and Firefox before 121 keep today's view on purpose. With a newer one: STOP.

**If a place does not open, an answer is lost, a grade is wrong or something covers Submit: STOP, at once, and tell the integrator the words, the device and the time.** That is the way back for the student view below, on my yes.

## 7. The made-up class (`R2 check`), a row for each switch

**Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | Switch | What I do | What I should see |
|---|---|---|---|
| T0 | none | One staff account, main administrator and teacher of `R2 check`, signs out and in with Google. Student one by PIN, student two with Google | Home, three times |
| T1 | `LESSON_LINK_CHECK` | While I bring the lesson in (step 6), I open Check | `A web link you did not type here`, with `https://www.example.org/made-up`, as words. Saving waits. I press Remove: `You have looked at every web link.`, and saving works |
| T2 | `CLASSWORK_NOTES` | Before I save it, I tick `Open Classwork with fill-in-the-word notes` and type: `An [[equation]] uses an equals sign to show that two expressions are equal.` | The card with its word shown as a filled blank |
| T3 | `CLASSWORK_NOTES` | Student two opens Classwork for the first time | The note first, with an empty blank. The student can fill it in or go to Classwork at once. It is not graded |
| T4 | `MOVING_EXPLANATIONS` | Student two goes on to the Classwork question | A worked example on **another** equation opens. Nothing moves until Next or Play is pressed; then each step moves and stops. With `No movement`, or reduced motion on the device, the finished step comes at once: also right |
| T5 | `TEACHING_SETTINGS` | The steps under this table, "Row T5 by hand" | The new lesson begins with my value. The lesson of step 6 has not changed. **`Your choices could not load`: STOP** |
| T6 | `AUTHORING_CARDS` | In the assignment maker I press `Copy Complete AI Build Request` and paste it into an empty text window. I send it to nobody | It holds the heading `How to write each action`. If something else comes out, it is this computer's clipboard: once more |
| T7 | `YOUR_SCHOOL` | As the main administrator I open Administration | `Your school` is the first tab. Administration still opens on `Classes & rosters`. The tab opens and shows my school |
| T8 | `useToolRule` | Student one takes the short Test (below): answers the equation, and on the scatterplot question **only looks, and touches nothing**. Then I go to the last page before turning in | The scatterplot question stands under `No answer yet`. Then the student turns it in |
| T9 | `recommendations` | I release the Test's result. **If the teacher of `R2 check` is an ordinary teacher's account,** that teacher opens the short Test and presses `Test item analysis`. **If it is the main administrator's account, this row cannot be done** | A table: Question, Answered, Correct, Share correct. With fewer than 8 students: `Too few to read (fewer than 8)`. With the main administrator's account there is no such button, and that is right: write `T9 NOT LOOKED AT: the class's teacher is the main administrator` in the report, and go on |
| T10 | `RECORD_RIGHT_BY_DOK` | Nothing: there is nothing to see | Step 1 printed `true`, and step 5 showed that commit live |
| T11 | `recordScheduledRuns` | Nothing here: step 8 reads it | |
| T12 | `NEW_STUDENT_VIEW` | Step 6 | |
| T13 | none | A teacher who chose Classic before loads their page again. If there is none, write so | Still Classic |
| T14 | none | I open the lesson's results | Both students' work and grades |
| T15 | `SCREENS_FOLLOW_DISTRICT`, off | I sign in as the teacher of `R2 check`, and student one signs in, as always. Both look at Home, the assignments and the grades | Everything as in the rows above. No demo screen and no demo word anywhere. **A sign-in that is refused or hangs: STOP** |
| T16 | `FOLD_LOOK_ALIKE_CHARACTERS` | Student one does the steps under this table | `５０` is wrong, `４９` is right, on the student's screen and in my results |
| T17 | none | I open the bell schedule again and compare it with what I took down in step 4: the A day and the B day, every tick, start and end. The same buttons as there, and nothing saved | All the same. **Anything different: STOP** |

**Row T5 by hand:**

1. Setup, Class settings, `How new lessons start`, `Choose`. (That is the new teacher view. In Classic it is the button `Change how new lessons start` in the assignment maker.) At `These are for` I choose `R2 check`. At `Days until it is due` I write down the number **and the small line under it:** `Your choice.`, or that it comes from somewhere else.
2. I put in another number, **from 2 to 6** (from 7 on Save may refuse it, because late work ends after 7 days). **I read once more that `R2 check` stands at `These are for`,** and press Save. **I read the line beside the button at once:** `Saved for R2 check. New lessons start this way. Lessons already made do not change.` **If it says `Saved for all my classes`, it was saved for real classes too: at once, on the same page with `All my classes` chosen, I open `What changed, and undo` and press `Undo` at the top line. That restores exactly what was there. Then STOP.**
3. I upload the lesson file of step 6 once more, remove its web link, and tick `R2 check` in the review. The line `Filled in from how you start lessons for R2 check` comes, and the lesson is due after my number of days. I close without saving. (Not with the short Test: a lesson with a Test keeps MathMaster's usual dates.)
4. **Putting it back.** If the small line of step 1 did not say `Your choice.`, I press `Go back to …` at that box: typing the old number again would leave a choice of its own. If it did, I put the old number in. Then Save, and the small line reads as in step 1.

**Messages on the screen can go away by themselves.** In every row I read a `Saved` message, or a red one, within a few seconds, or take a picture. If it was gone before I read it, I load the page again and look at the value; I do not save twice.

**What a student sees in these rows is new with the lesson of step 6 and the short Test,** so it shows at once. I use those two and no older lesson. A student's week in My Math Path is fixed when they first open it, so nothing there proves a switch today.

**Row T16 by hand,** on any computer or Chromebook:

1. Made-up student one opens the lesson of step 6, section Practice, the question `What is 7 times 7?`. The wide digits `５０` and `４９` stand in the question itself, so nothing has to come from this page or from another device.
2. The student marks `５０` in the question (a double-click on the number marks it), copies it (Ctrl and C), clicks in the answer box and pastes (Ctrl and V). **The digits in the box are wider than usual ones.** If something else stands there, empty the box and copy once more.
3. Submit: **wrong**, `Not quite. You have 2 tries left.` That is right, as 50 is wrong.
4. The page can move after Submit, so wait until it stands still. Empty the box first (Ctrl and A, then Backspace). Then the same with `４９`: **right**, `Correct! This question is complete.` Before this release it was wrong. If the box refuses the text as too long, too much was copied: empty it and copy only the number. No try is used.
5. I open the lesson's results as the teacher: the same marks. **If the student's screen and my results differ: STOP.**

(Tried on 1 January in a browser on a made-up school, in the new view and in today's: steps 1 to 4 as written. Step 5 was not looked at.)

If the digits cannot be marked or pasted on that device, the student uses another one. If it works on none, write `T16 NOT DONE` and why. Typing an ordinary 49 shows nothing about this switch.

**The short Test of T8** comes from a file too:

```
. ~/mathmaster-monday/names.sh && cat > "$NOTES/short-test.json" <<'SHORT'
{
  "schemaVersion": 5,
  "assignment": { "title": "R2 check, short Test", "courseId": "algebra1", "gradingPurpose": "test" },
  "assessmentPolicy": { "mode": "testCycle", "passingScore": 70 },
  "testBlueprint": {
    "blueprintId": "r2-check-monday", "version": 1, "title": "R2 check, short Test", "courseId": "algebra1",
    "targets": [
      { "targetId": "two-step", "label": "Solve a two-step equation", "alignmentKey": "texas:A.5A", "dok": 1, "difficultyBand": 3, "representation": "symbolic", "questionCount": 1, "weight": 1, "anchor": true, "familyIds": ["mm_A_5A_v2_two-step"] },
      { "targetId": "data-lab", "label": "Read a scatterplot", "alignmentKey": "texas:A.4A", "dok": 2, "difficultyBand": 2, "representation": "graph", "questionCount": 1, "weight": 1, "anchor": false, "familyIds": ["mm_A_4A_v2_correlation-positive-noisy"] }
    ]
  },
  "sections": [
    { "role": "review", "title": "Review", "questions": [
      { "prompt": "Solve step by step.", "studentActions": ["solveStepByStep"], "equationLatex": "5x = 35" }
    ] }
  ]
}
SHORT
. ~/mathmaster-monday/names.sh && node scripts/check-teacher-import.mjs "$NOTES/short-test.json" ; echo "exit $?"
```

Expect `preflight: valid`, `0 error(s)`, `3 warning(s)`, exit 0. The warnings are right. Then:

1. I upload it with **Upload Assignment File** and assign it to `R2 check` only. I set no Test day: then it is open at any time.
2. I open its results, press **Open secure Test sessions for this class** (it ends in `for all assigned classes` if no class is chosen in the gradebook; here that is the same one class), and then **Waive Review** for student one.
3. Student one does row T8. I press **Release 1 Test result**. The question that was left alone counts as zero, as it always did.

**Two things that are no fault:** a line in the log `saved in Classroom but not returned` for a made-up student who never turned the work in in Classroom; and a grade that is not in Classroom yet before the due time.

**STOP on anything refused or missing.** Write the words and the time down.

## 8. An hour later, and the next day (reads only)

At least one hour after `release-end.txt`, and not before:

```
. ~/mathmaster-monday/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"
. ~/mathmaster-monday/names.sh && node scripts/scheduled-runs-report.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/runs-hour.txt"
```

Expect: no refusal and no error with words. In the table the jobs that run every few minutes have runs. **`MISSING` or `TOO FEW` is right today** for the jobs of the night, the week, and all that have not had a full day. STOP on `FAILED`, or if no job at all has a run.

**The day after,** in the morning. This only reads, so it is allowed from 5 to 8 January:

```
. ~/mathmaster-monday/names.sh && node scripts/scheduled-runs-report.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/runs-day.txt"
. ~/mathmaster-monday/names.sh && gcloud firestore fields ttls list --project "$LIVE" | tee "$NOTES/ttl-day.txt"
```

**In the morning a healthy night looks broken in this table. Right on Tuesday morning are** (if the release was finished on Tuesday, this look is on Wednesday morning, and the table is shown to the integrator as it is)**:**

- `TOO FEW` at the jobs that repeat through the day: they have not had a full day yet.
- `MISSING` at `publishWeeklyPathGrades`: it runs on Mondays at 7:00, which was before the release. It stays `MISSING` until Monday 11 January.
- `OK` at the four jobs of the night: `expireAskTeacherQuestions`, `prunePlatformHealth`, `purgeExpiredLessonImports`, `reduceStudentAnswerHistory`.

Tell the integrator if one of those four is not `OK`, at any `FAILED`, at a repeating job with no run at all, or if the entry of `scheduledJobRuns` is not `ACTIVE`. Nothing is changed that day.

## The way back

Always on a new yes from me and through the integrator. **From 5 to 8 January turning back one faulty switch is allowed, on my own yes for that one fault (Q937).** Nothing else is, but for finishing on Tuesday a release begun on Monday (Q952): no switch is turned on, and the way back of the whole release is a STOP and a question to me. For one student there is the link: `SITE/?classic=1` on their device. It needs no release.

**The whole release:** the old commit `39c9edb0c258` itself cannot be sent again: the release tool refuses a commit that does not hold all of `main`. The way round that it prints is a `MATHMASTER_DEPLOY_ALLOW_…` variable, and that is never used. So the integrator puts the old program back on `main` as a **new** commit, its checks pass, and that commit is released on its own page. **How long:** about 45 minutes for the checks, then the website alone, or about two and a half hours with the functions. **The website may go back first:** the old website works with the new functions. Nobody uses the release history in the Firebase console for this unless the integrator says so. No work and no grade is lost. What teachers chose in "How new lessons start", the notes on a lesson and the jobs' records stay stored and are not read. **Never the new website with the old functions.**

**One switch:** the integrator sets the word back to `false`, and it goes out as a release of its own. That takes about 45 minutes of checks, then the website alone, or about two and a half hours if functions have to go out:

| Switch | What goes back | What has to go out |
|---|---|---|
| `NEW_STUDENT_VIEW` | Every student has today's view, whatever their link says. Their work is the same | website |
| `LESSON_LINK_CHECK` | Links are not asked about | website |
| `AUTHORING_CARDS` | The shorter request for an AI | website |
| `YOUR_SCHOOL` | The tab is gone | website |
| `recommendations`, in **both** files | The button and its table are gone | functions, path-admin, website |
| `TEACHING_SETTINGS` | New lessons start as before; the choices stay stored | functions, path-admin, website |
| `MOVING_EXPLANATIONS` | Worked examples stand still | functions, path-admin, website |
| `FOLD_LOOK_ALIKE_CHARACTERS` | Such an answer is wrong again; what was marked stays | functions, path-admin, website |
| `CLASSWORK_NOTES` | Classwork opens at once; the notes stay on the lesson | functions, path-admin, website |
| `RECORD_RIGHT_BY_DOK` | Nothing to see; the count stops | functions, path-admin, website |
| `useToolRule` | An untouched tool may count as answered again; no score changes | functions |
| `recordScheduledRuns` | No new records | functions |

**The demo's two patches** have no switch to turn back: theirs is off already. If a sign-in goes wrong because of them, the integrator takes the first patch out, and functions, path-admin and website go out again.

**The 14-day rule** is turned off by sending the index file with `"ttl": false` at that entry. Taking the entry out does not turn it off. Records already deleted do not come back.

## When may the next release start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting and Functions run the same commit.
2. Step 6: every row is right, with the Chromebook and the phone in my own hands.
3. Step 7: every row is right, or `NOT LOOKED AT` with its reason.
4. Step 8, the hour: no refusal, no error with words, and jobs have runs.
5. Nobody reported lost work, a wrong grade or a screen that does not open.
6. The integrator says what comes next, and that its page is ready.

The same day, when all six say yes. **The first launch step comes as its own release after this one (Q930). Nothing that turns a switch starts from 5 to 8 January:** what is not ready on Monday 4 January waits until Saturday 9 January or later.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed, all four lists:
The 14-day rule before / after:           Index file sent, or skipped and why:
My yeses, word for word, and their times: Release: start, end UTC, last line:
Rows S1 to S9 (which Chromebook, phone):  Rows T0 to T17, and T9 seen or not:
The hour's log: refused / 403 / errors:   Scheduled jobs: with runs / FAILED:
When may the next start, 1 to 6:          Report files' names:
```
