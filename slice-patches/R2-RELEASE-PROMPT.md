# R2, the district label on every sign-in: the prompt for the owner's terminal

> **Not used.** Since 28 December `main` holds R2 and the seven together. The page is `R2-WITH-THE-SEVEN-RELEASE-PROMPT.md`.

**This page is not a yes.** It labels the records made since the last labels, brings the district's copy of the settings up to date, releases R2, tries it with a made-up class, and reads the log the next morning. Each writing step asks for its own typed yes. Not run by anybody yet.

**This page is for R2 alone.** If `main` holds the seven waiting pull requests too, use `R2-WITH-THE-SEVEN-RELEASE-PROMPT.md`. Never run both.

**It is not ready to paste.** The integrator fills in every `<…>` below once R2 is merged, and says so. Until then nothing here can run: `names.sh` refuses a blank.

It comes on a later day than the last release and its labels (`NEXT-RELEASE-PROMPT.md`, both parts done), and before R3, which is again another day. **Two days are needed:** an evening, and the next morning after 07:35.

## For the owner: what changes

- When somebody signs in, their sign-in is marked with the district. What they ask of the server is answered for the district of their own record: a teacher's staff record, a student's class.
- With one district, nobody should notice anything.
- What could go wrong is a refusal: a record whose label is wrong, or a student whose record or class names a teacher of another district. There is no other district yet, so there should be none. Everything is counted again just before, and tried with made-up people first.
- **A student who is in no class can still sign in**, and so can one whose class was deleted or has no teacher. While there is one district they are taken as in it. They must be put right before a second district is made, not before this release. Part one, step 5, counts them.
- When a student leaves a question for their teacher, the server now marks that question with the district too. This was built earlier and starts to work with R2. Nobody sees a difference.
- **No real student gets a class code until the made-up class has passed.**

## What the integrator fills in

| | |
|---|---|
| R2's commit and tree | `<R2_COMMIT>`, `<R2_TREE>` |
| Pull requests since the live build, in order | `<R2_PULL_REQUESTS>` (without 880 and 840: the two-district rules must not be in it) |
| Functions | 286 live, 286 now. None added, none removed, every definition the same. Path admin has the same 4 |
| Functions sent, and the tool's own estimate | **all 286**, in 39 groups, 88 minutes |
| Rules and index | nothing changes, and no package list changes. If another pull request does, this page needs one more stage before it is pasted |
| First load, before and after | student 650.1 KB, then 650.4 KB; teacher 765.8 KB, then 766.1 KB. Within the budget |
| Path admin | its own yes, later: `<PATH_ADMIN_COMMIT>` is what it runs today. The tool names it as a target here too, and it is left out |

The numbers were measured on 27 December, on R2's final commit `4e2e566c76c4888c1f1ff2a2b5dc40e14f474a95` (tree `f599d35b223cb6c740ceb96fb56ab110c53da422`) against `7205e19b49f0`, the build that is live when this page is used. The release itself is the merge commit, so its commit and tree stay blank until then. **If anything besides R2 is merged first, they are measured again.**

## What was tried, and what was not

Tried on 27 December on R2's final commit, `4e2e566c76c4` (R2 on top of the live build, nothing else): the two switches read `true`; the functions' definitions are the same; the label commands, the settings copy with and without `--overwrite`, and the readiness report ran on the test emulators with made-up documents (students in no class, in a deleted class and naming no teacher, and wrong labels, among them), and the lines quoted below are what they printed. `night.sh` ran against a stand-in for `gcloud`, with a good night and a bad one. The words to look for in the log were read out of the code of all 17 jobs.

Not tried: anything against the real project. So these are not known: the exact look of Google's own columns, and whether its log keeps a line for every run (step 3 of part three says what to do if not).

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. Part one counts, labels, copies settings and releases. Part two is a made-up class. Part three is the next morning.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. The only exceptions are the finishing commands of part one, step 7.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when the tool or its report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: the Path admin release, the My Math Path publish, "Paste a list", any other switch, the labels on the accounts that exist already, the rules that enforce the district, R3.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: count, label, copy, release

## 1. Look (reads only)

Ask me to confirm, and wait: nobody is working on the site for the next three hours; no Live Challenge round is open; nobody merges to `main` until part one is done; automatic TEAMS sync is off everywhere; no real student has a class code.

```
mkdir -m 700 ~/mathmaster-r2
command -v gcloud ; command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for each, Node 22, and **nothing** from `env`. Write `~/mathmaster-r2/names.sh`; GCLOUD_DIR is the folder of the path `gcloud` printed. Do not add a `umask`: the files sent to Google must stay readable there.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r2"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD=7205e19b49f0f362d16bf3020dc7cd93d21679dd
export NEW='<R2_COMMIT>'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r2/names.sh &&`.** If it says STOP, stop.

**a. The commit.**

```
. ~/mathmaster-r2/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r2/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r2/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r2/names.sh && git log --format='%s' "$OLD..HEAD" | grep -E '#(880|840)([^0-9]|$)'
```

Expect: nothing from `status`. HEAD, origin/main and `<R2_COMMIT>` are the same, and the tree starts `<R2_TREE>`. The third shows exactly `<R2_PULL_REQUESTS>`. **The last prints nothing.** STOP on any difference.

**b. The switches.**

```
. ~/mathmaster-r2/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r2/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r2/names.sh && test -f functions/shared/assignmentAnchors.mjs && echo "K2 present"
```

Expect: **four** `true`: `stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`. The other five `false`, `claimRequired` and `knownDistrictsFromRecords` above all. The second prints four lines that end `= false;`. The third prints `K2 present`: without that file the jobs refuse every published lesson. STOP on any difference, whatever anyone says.

**c. What is live, and the jobs.**

```
. ~/mathmaster-r2/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r2/names.sh && npx firebase login:list
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: Hosting and Functions both `7205e19b49f0`. Path admin may be older. 17 jobs, all `ENABLED`. STOP if anything else is live: if it is older, the last release was turned back, and it and its labels come first again.

## 2. Count again (reads only)

Since the last labels, what a teacher's browser made (lessons, drafts, contact logs and the like) has none. While there is one district, R2 takes a record without a label as that district's. Nothing may be left over all the same: a second district needs every label.

**These counts come from R2's own checkout, the one step 1 put on the new commit.** A report from an older checkout will not do: the older tool counts an empty label as another district's, and says nothing of a label that is not a word or names a district without a record.

```
. ~/mathmaster-r2/names.sh && node scripts/backfill-district.mjs | tail -1
. ~/mathmaster-r2/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-before.json" > "$NOTES/labels-before.txt"
. ~/mathmaster-r2/names.sh && grep -E ' records, [1-9][0-9]* without' "$NOTES/labels-before.txt"
. ~/mathmaster-r2/names.sh && grep -vE ", 0 another district's$" "$NOTES/labels-before.txt"
```

- The first ends `Stamping of new records is ON.`
- The last shows only the heading and the closing lines. STOP if it shows a collection: that one holds records with another district's label, or a wrong one (`no text`, `of a district with no record`, `of one not active`).
- `(3 with the field empty)` behind a count is fine: those have an empty label, and get the right one with the rest.

Make the list of what gets a label tonight. Ten are left out: nine wait for R3, and `authThrottle` (sign-in attempts) may have none. `assignments` and `grades` go last:

```
. ~/mathmaster-r2/names.sh && cd "$NOTES" && grep -E ' records, [1-9][0-9]* without' labels-before.txt | awk '{print $1}' | grep -vxE 'askTeacherQuestions|assignmentQuestionReviews|helpAcknowledgements|liveSpotlightFrames|presence|studentResponseCheckpoints|studentWorkspaceDrafts|teacherPreferences|walkthroughSessions|authThrottle' > all.txt
. ~/mathmaster-r2/names.sh && cd "$NOTES" && { grep -vxE 'assignments|grades' all.txt ; grep -xE 'assignments|grades' all.txt ; } > labels.txt ; cat labels.txt
```

**Empty: nothing to label.** Go to step 4. These eight are expected, because browsers write them: `assignments`, `assignmentAuthoringDrafts`, `modelingLabDefinitions`, `assignmentReviewScreenshots`, `parentContactLogs`, `studentSupportEvents`, `pathHistory`, `liveSpotlightRequests`. **STOP on any other:** the server should have labelled it by itself, and the integrator wants to know which one before R2 goes out.

## 3. Label them (this writes, on its own yes)

Show me the list with how many records of each. Ask for my full name for the reports. Then wait until I type exactly:

`yes, label these <number of lines in labels.txt> collections again`

Write `labels.sh` in the notes folder. It is the same as last time:

```
# bash labels.sh PROJECT "FULL NAME"   : one collection after another, from labels.txt. Stops at the first surprise.
P="$1"; WHO="$2"; HERE="$PWD"; cd "${CHECKOUT:?}" && cd "$HERE" || exit 1
[ -n "$P" ] && [ -n "$WHO" ] && [ -s labels.txt ] || { echo "STOP: project, name or labels.txt is missing"; exit 1; }
[ ! -e labels.log ] || { echo "STOP: labels.log is there already"; exit 1; }
tool() { ( cd "$CHECKOUT" && node scripts/backfill-district.mjs "$@" ) ; }
while read -r N; do
  echo "== $N"; date -u
  tool --count --project "$P" --collection "$N" --district tx-desoto < /dev/null || { echo "STOP at $N: the count before"; exit 1; }
  tool --execute --project "$P" --confirm-project "$P" --district tx-desoto --collection "$N" --operator "$WHO" --out "$HERE/label-$N" --i-understand-this-writes < /dev/null || { echo "STOP at $N: not COMPLETE"; exit 1; }
  tool --count --project "$P" --collection "$N" --district tx-desoto < /dev/null | tee last-count.txt
  grep -q ' already carry the district, 0 carry none, 0 carry another district' last-count.txt || { echo "STOP at $N: some are left"; exit 1; }
done < labels.txt > labels.log 2>&1
echo "ALL LABELLED: $(wc -l < labels.txt) collections" >> labels.log
```

```
. ~/mathmaster-r2/names.sh && tmux new-session -d -s labels
tmux send-keys -t labels '. ~/mathmaster-r2/names.sh && cd "$NOTES" && bash labels.sh "$LIVE" "MY FULL NAME"' Enter
```

It is finished when `labels.log` ends `ALL LABELLED: … collections`, the number of my yes. If it says `STOP at …` or was cut off: STOP, and show me the last 20 lines. What was labelled stays as it is. Do not start it again by yourself.

Then count once more. **From here until the release is over, nobody saves anything in the app:**

```
. ~/mathmaster-r2/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-after.json" > "$NOTES/labels-after.txt" ; grep -E ' records, [1-9][0-9]* without' "$NOTES/labels-after.txt"
```

Expect only collections of the ten. STOP on any other.

## 4. The settings, copied again (its own yes)

The district has its own copy of ten settings documents. Nothing reads those copies yet. Teachers' browsers save only to the shared documents, so a copy goes out of date whenever somebody saves the bell schedule, course levels, folders, grading periods, pacing, weekly goals or skill overrides. **The shared document is the right one, always.** This step puts it over the district's copy, never the other way round.

The dry run (reads only):

```
. ~/mathmaster-r2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-r2/names.sh && grep -cE '^  (to copy|already equal|differs|no source) .* -> districts/tx-desoto/(settings|status)/' "$NOTES/copy-plan.txt"
. ~/mathmaster-r2/names.sh && grep -E 'DIFFERS:|^  to copy ' "$NOTES/copy-plan.txt"
. ~/mathmaster-r2/names.sh && grep -A2 -E '^  no source ' "$NOTES/copy-plan.txt" | grep -E '^ +copy +[0-9a-f]{64}'
```

- The second prints **`10`**: all ten copies go to the district's own place, and to nowhere else. STOP on another number.
- The third shows each document that would be written: `DIFFERS:` with its name and the names of the fields, never what is in them; and `to copy` for a setting saved for the first time.
- Only these seven may be there: `classSchedule`, `courseProfiles`, `assignmentFolders`, `gradingPeriods`, `classPacing`, `weeklyPathGoals`, `skillOverrides`. **STOP if a line names `districts/tx-desoto/status/`:** the server writes those three, to both places at once, so they must be equal.
- The fourth prints nothing. A line means an old copy whose shared document is gone. This tool leaves it. Write it down for the integrator and go on: nothing reads it yet.

**Nothing in the third: all is equal.** Go to step 5.

Otherwise STOP here and read me each name, with its fields. I say whether somebody changed that setting since the last copy. If I do not know of a change, wait for the integrator. Then wait until I type exactly:

`yes, put the shared settings over the district's copy: <the names, with commas>`

COPY_PLAN is the code after `Plan fingerprint:` in `copy-plan.txt`. It holds the yes to exactly what I saw: if any of the documents changes in between, the tool refuses and writes nothing.

```
. ~/mathmaster-r2/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
. ~/mathmaster-r2/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tail -4
```

Expect `COPIED.`, where `overwritten` or `copied` stands beside the names of my yes and `left: …` beside all others; exit 0; then `0 to copy`, `0 differ`.

- `REFUSED`: nothing was written. STOP. If it says the documents are not as the dry run read them, somebody saved a setting: this step starts again from its dry run, with a new yes.
- When a copy differs, the tool's own words call the district's copy the newer one. That will be true later. Today it is not: nothing but this tool and the server's double saving writes there.
- `WRITTEN`, `NOT KNOWN` or `Stopped`: STOP. Run nothing but the dry run.
- There is no undo, and none is needed: nothing reads the copies, and the shared documents are only read here.

**The copies go out of date again with the next save.** They are compared once more, by this same step, right before `readDistrictSettings` ever goes on. Not before then, unless a prompt says so.

## 5. Is the platform ready for R2? (reads only)

```
. ~/mathmaster-r2/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; echo "exit $?"
. ~/mathmaster-r2/names.sh && grep -vE '^READY +3\.' "$NOTES/ready-before.txt"
. ~/mathmaster-r2/names.sh && grep -E '^[A-Z ]+ +3\..*(whose district is no text|naming a district that has no record|whose record is not active)' "$NOTES/ready-before.txt"
```

| Line | Must read |
|---|---|
| 1, 2, 4, 8, 9, 13, 20, 21 | READY |
| 5, the four `switch …` lines | READY |
| **12** grades in no class | READY or NOTED. NOTED: write the number down and go on. They can sign in, and must be in a class before a second district is made. **NOT READY: STOP** |
| **19** roster rows not naming their class's teacher | READY or NOTED. The same: write the number down and go on. **NOT READY: STOP** |
| 3 | NOT READY only for collections of the nine, and only with the words `… without a district` (perhaps `(… with the field empty)`): **expected**, they wait for R3. STOP on any other collection. STOP on any other words, whatever the collection: the third command must print nothing |
| **6** staff, students | staff NOT READY: **expected**. Existing accounts have no label yet, and R2 gives it at the next sign-in. Students the same, or NOTED `no accounts yet`: right too, there are few accounts since 27 December. But both lines must say **`0 carry another district's`** |
| 7 | NOTED: `platformFlags/districtTenancy does not exist`, or not enforced. STOP if it is enforced |
| 11, 14, 22, 23, 24 | READY or NOTED |
| 5 (the list), 10, 15 | NOTED |

Exit 1 is expected. Any other NOT READY: STOP. Show me every line that is not READY.

## 6. The plan, and my yes (reads only)

Two old, untracked files make the compare print every function as changed. Move them aside ("No such file" is fine):

```
. ~/mathmaster-r2/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r2/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
. ~/mathmaster-r2/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r2/names.sh && git diff --stat "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --only functions,hosting | tee "$NOTES/plan.txt"
```

Expect:

- Functions: 286 and 286, and `Every function's definition is identical.`
- Rules and index: the `git diff` prints **nothing**. STOP if it prints a file.
- `Contains main: yes`, `CI gate: passed`, `Provenance OK`, exit 0. If GitHub answers 401, run `export GH_TOKEN="$(gh auth token)"` and try again in the same shell. If the checks are still running, wait and tell me.
- `Functions: all 286, as --only functions asks, whatever the diff changed.`
- The plan, under `Steps, in order:`: all 286 functions in 39 groups, the two checks before the last group, `hosting` last. **No `path-admin`, no rules, no index, no `database`.** The `because` lines above may name `path-admin`: that is what changed, not what is sent. It ends `Plan only.`

STOP here. Tell me: the commit; the pull requests; how many functions; the two switches that turn on; the readiness lines that are not READY; the time now, and about how long it takes (88 minutes by the tool's estimate). Then wait until I type exactly:

`yes, release R2 (Q14)`

## 7. The release (this changes the live site)

```
. ~/mathmaster-r2/names.sh && tmux new-session -d -s release2 -c "$CHECKOUT" && tmux pipe-pane -t release2 "cat >> $NOTES/release.log"
. ~/mathmaster-r2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release2 '. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --execute --only functions,hosting' Enter
```

If the session needs it, set `GH_TOKEN` inside it first, as in step 6. It prints the plan again and asks for the project's id. Read the plan. If it is the one I said yes to, type the id. Then touch nothing.

Expect `Release complete: functions, hosting.`, `Functions verified`, `Browser access verified`, and one of these two: `Live site started cleanly.`, or `Live-site check skipped: … Playwright is not installed here.` (then the private window in part two is that check). **STOP on `Live site did NOT start cleanly`.** Then write down the end:

```
. ~/mathmaster-r2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
```

**If it stops part-way.** The website goes last, so people still have the old site, which works with the new functions.

- It printed `Finish with:` → run that command exactly, once, in the same session.
- It printed `Release INCOMPLETE.` and `Failed step:` with the website, and **no** `Finish with:` → STOP and show me. After my word, once, in the same session: `node scripts/release-firebase.mjs --execute --only hosting`.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is `<R2_COMMIT>`, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` or `path-admin` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. Nobody deploys around it: the integrator decides.

## 8. Is it right? (reads only)

```
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions the new commit, `= local HEAD`; Path admin as before; exit 0; `JOBS SAME`. Go on to part two the same evening.

# Part two: the made-up class

I do this; you write down what I see. **Made-up people only.** I need: my own teacher account; a second Google account of mine that is on nobody's roster, for the student; and a TEST course in Google Classroom that my teacher account owns and that this second account has joined. **If a step refuses, STOP there:** write the message word for word, and the time.

| | What I do | What I should see |
|---|---|---|
| 1 | In a private window I open the site | The sign-in screen |
| 2 | As a teacher I sign out, and sign in again with Google | Home, and all my classes are there |
| 3 | In Administration I make a class called `R2 check` with **me as its teacher**, and add two made-up students with made-up IDs, **digits only**. Then I make its class code (`Create code`) | The class, both students, and a class code |
| 3b | On the Google Classroom page (if it says so, `Connect Google Classroom` first) I map the TEST course to `R2 check`. Under `Link the Google roster, so grades can be sent` I press `Import Roster` and link my second account to student two's ID (`Confirm link`) | It says `Linked` for that account |
| 4 | **By PIN.** In another private window: student one's ID, `First time here?`, the class code, a PIN twice, `Set my PIN and sign in`. Then sign out, and in again with the ID and PIN alone | Student Home, both times |
| 5 | **By Google.** In a third private window the second Google account signs in. It says the account is not connected yet and asks for student two's ID and the class code. Then sign out, and in again with Google alone | Student Home, both times. The second time it asks for nothing |
| 6 | As the teacher I assign a small lesson to `R2 check`, with at least three Classwork questions answered by typing a number, and post it to the TEST course. It is due **tonight at 11:59 PM, and I empty the box `Final late due date`**: it starts out filled with a day next week, and the app refuses the same minute as the due date. (If part two will not be done by 11 PM: another evening) | Both students see it |
| 7 | Student two answers one question and submits it. On another question, in the hints, they press `Leave a question for my teacher`, type a line and send it | Feedback, as always. `Your question is with your teacher.` |
| 8 | The teacher looks at student two's grade, and at the TEST course a few minutes later | Student two's grade is in MathMaster, and in Classroom |
| 9 | Student one, and student two on another question, **type a number as the whole answer to a Classwork question and do not submit it** (a question answered by typing a number; another kind may be one the server cannot grade by itself), wait until it is saved, and close the window | Nothing more. The night turns these in after 11:59 PM |

Then I look in the Firebase console. `district` = `tx-desoto` must be on: `classes`, the new class; `grades`, both students; `assignments`, the new lesson; `askTeacherQuestions`, the new question (questions from before R2 have none yet: they wait for R3). Then you run:

```
. ~/mathmaster-r2/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-after.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-after.txt"
```

Expect as in part one, step 5. Line 4 may read NOT READY for a setting I saved during the made-up class: tell me which, and go on. Lines 12 and 19 are READY or NOTED, with the same numbers as before. In line 6 the number before `carry the district's label` is now at least 1 for staff and at least 2 for students, and both still say `0 carry another district's`.

Write `night.sh` in the notes folder. It only reads the log, and hides addresses and long numbers in what it shows:

```
# bash night.sh PROJECT START_UTC   : reads the log from START_UTC until now. Changes nothing.
P="$1"; START="$2"; END="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; cd "${NOTES:?}" || exit 1
[ -n "$P" ] && [[ "$START" =~ ^20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9:]{8}Z$ ]] || { echo "STOP: project or start time is missing"; exit 1; }
[[ "$START" < "$END" ]] || { echo "STOP: the start is in the future"; exit 1; }
JOBS="closeoverduelivechallengerounds deleteexpiredstudentspotlightframes drainclassroompushqueue expireaskteacherquestions expirestalestudentpresence finalizeabandonedsecureexams finalizestudentresponsecheckpoints finishaccessmoves pruneplatformhealth publishteamssynctargetsonschedule publishweeklypathgrades purgeexpiredlessonimports queueclassroomgradecheckpoints queueclassroomsectiongradecheckpoints reducestudentanswerhistory retrylivechallengeachievementjobs submitdisciplineformsonschedule"
TRIGGERS="syncgradetoclassroom syncsectiongradetoclassroom queuereleasedassessmentgrades shadowassignmentkeys stampcreatedaskteacherquestion"
any() { printf 'resource.labels.service_name=('; printf '%s' "$(echo $* | sed 's/ / OR /g')"; printf ')'; }
hide() { sed -E 's/[[:alnum:]._%+-]+@[[:alnum:].-]+/[address]/g; s#grades/[^ ),]+#grades/[id]#g; s/student [^ ,]+/student [id]/g; s/[0-9]{6,}/[n]/g'; }
TIME="timestamp>=\"$START\" AND timestamp<=\"$END\""
read_log() { gcloud logging read "$TIME AND $1" --project "$P" --limit 50000 --format="$2"; }
read_log 'severity>=WARNING AND (resource.type="cloud_run_revision" OR resource.type="cloud_function" OR resource.type="cloud_scheduler_job")' 'value(timestamp,severity,resource.labels.service_name,httpRequest.status,textPayload,jsonPayload.message)' > night-errors.txt || { echo "STOP: the log could not be read"; exit 1; }
read_log "resource.type=\"cloud_run_revision\" AND log_id(\"run.googleapis.com/requests\") AND $(any $JOBS)" 'value(resource.labels.service_name,httpRequest.status,timestamp)' > night-requests.txt || { echo "STOP: the log could not be read"; exit 1; }
read_log "resource.type=\"cloud_run_revision\" AND severity<WARNING AND NOT log_id(\"run.googleapis.com/requests\") AND $(any $JOBS $TRIGGERS)" 'value(timestamp,resource.labels.service_name,textPayload,jsonPayload.message)' > night-words.txt || { echo "STOP: the log could not be read"; exit 1; }
read_log 'resource.type="cloud_run_revision" AND log_id("run.googleapis.com/requests") AND httpRequest.status=403' 'value(resource.labels.service_name)' > night-403.txt || { echo "STOP: the log could not be read"; exit 1; }
echo "From $START to $END"
MIN="$(node -p "Math.floor((Date.parse('$END') - Date.parse('$START')) / 60000)")"
least() { case "$1" in closeoverdue*|drainclassroom*|finalizestudent*) echo $((MIN * 9 / 10));; retrylive*) echo $((MIN * 9 / 150));; expireask*|purgeexpired*|pruneplatform*|reducestudent*|publishteams*|submitdiscipline*) echo 1;; publishweekly*) echo 0;; *) echo $((MIN * 9 / 50));; esac; }
echo "== RUNS over $MIN minutes: how many, which job, the answer, the last one"
for J in $JOBS; do awk -v j="$J" -v least="$(least "$J")" '$1 == j {a = ($2 ~ /^[0-9]+$/) ? $2 : "NO ANSWER"; t = $NF; n[a]++; if (t > last[a]) last[a] = t; if (a == "200") good++; all++} END {if (!all) printf "%6d  %s  NO RUN\n", 0, j; for (s in n) printf "%6d  %s  %s  %s\n", n[s], j, s, substr(last[s], 1, 16); if (all && good < least) printf "        %s  TOO FEW: at least %d expected\n", j, least}' night-requests.txt; done
grep 'the only district known' night-errors.txt > night-served.txt; grep -v 'the only district known' night-errors.txt > night-wrong.txt
echo "== WARNINGS AND ERRORS: $(wc -l < night-wrong.txt) lines"; hide < night-wrong.txt | head -60
echo "== REFUSED FOR ITS DISTRICT"; grep -iE 'district|did not run|nothing was done|not checkpointed' night-wrong.txt | hide > night-refused.txt; if [ -s night-refused.txt ]; then cat night-refused.txt; else echo "none"; fi
echo "== SERVED WITHOUT A LABEL: how many times, what"; if [ -s night-served.txt ]; then grep -oE 'classes/.*the only district known' night-served.txt | sort | uniq -c; else echo "none"; fi
echo "== A PERSON WAS REFUSED (403): how many, which function"; sort night-403.txt | uniq -c
echo "== WORDS: how many, which function, the first words"; cut -f2- night-words.txt | hide | cut -c1-110 | sort | uniq -c
```

```
. ~/mathmaster-r2/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"
```

It is run now for its refusals; the 17 jobs are judged tomorrow. Expect:

- `REFUSED FOR ITS DISTRICT`: `none`. **Any line: STOP.** The table at the end says what each means.
- `SERVED WITHOUT A LABEL`: `none`, or lines `classes/… names no district: taken as …` or `classes/… no longer exists: …`. **Not a STOP: nobody was refused.** Write them down for the integrator, and go on.
- `WARNINGS AND ERRORS`: show me each line. A number that starts with 4 and no words is usual here: a first sign-in that still needed its class code. Words, or a number that starts with 5: STOP.
- `A PERSON WAS REFUSED (403)`: nothing. If a function is listed, tell me which and how often; a mistyped class code can do it. I say whether it was me. If not, STOP.
- `WORDS`: `Synced … grade` from `syncgradetoclassroom`: the grade went to Classroom.

**It passed when all ten rows and these lines are right.** Only then may real students get class codes. Keep `R2 check` until the morning is done.

**The way back**, by where we are. Before step 7: nothing to undo; labels and copies are read by nothing that refuses. During step 7: finish as step 7 says; a mix of old and new functions works, because both know the label. After it, evening or morning: if people are refused or the site is broken, STOP and tell the integrator at once. On a new yes the integrator prepares a release with R2's two switches off and the older two on, through `main` and its checks. That takes hours, so do part one on an evening before a day without classes if there is one. The labels on records and sign-ins stay; the older code ignores them. Do not roll back the website alone: the refusals come from the functions. Do not run a printed command with `MATHMASTER_DEPLOY_ALLOW_…`.

# Part three: the morning after (reads only)

After **07:35** Chicago time, so that the two morning jobs have run too.

## 1. Still R2, and the jobs

```
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="table(name.basename(),schedule,timeZone,state,lastAttemptTime,status.code)" | tee "$NOTES/jobs-morning.txt"
. ~/mathmaster-r2/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")" | tee "$NOTES/night.txt"
```

Expect: `<R2_COMMIT>` live. 17 jobs, all `ENABLED`; the last column empty or 0; `lastAttemptTime` within the last few minutes for those that run every 1, 5 or 15 minutes.

## 2. What a good night looks like

- `REFUSED FOR ITS DISTRICT`: `none`.
- `SERVED WITHOUT A LABEL`: as last evening. Write the lines down for the integrator, and go on.
- `WARNINGS AND ERRORS`: nothing newer than the made-up class. A line with only a number that starts with 4 is a request that was refused or not complete: a wrong PIN, a first sign-in without a class code, a stranger's visit. Show me every line there is, and do not explain one away. If it counts more than 60, the rest is in `night-wrong.txt`. **Any line with words, or a number that starts with 5: STOP.**
- `RUNS`: every job has the answer `200` and no other, as often as the table says. **`NO RUN` is not a pass.** Most jobs write no word when they had nothing to do, so the runs are the proof. **`TOO FEW` or `NO ANSWER`: STOP.** The last run (UTC) of a job that runs every 1, 5 or 15 minutes is within the last 20 minutes. The evening run may say it; it is judged in the morning only. A 200 does not prove that work was done: a job whose feature is switched off answers 200 and does nothing. The bold words cover that.
- `WORDS`: the lines in bold below are there. **They are the proof that the night's work was really done.**

| Job, and when (Chicago) | Runs | Words when all is well | Words that mean trouble |
|---|---|---|---|
| `finalizeStudentResponseCheckpoints`, every minute | about 60 an hour | **`Deadline response checkpoint batch complete`, at least once: the answers left unsubmitted**. Also `Recovery turn-in batch complete`. Else silent | `Could not finalize a response checkpoint`, `Could not turn in a Recovery's saved answers`, `Could not look for Recoveries whose time has ended` |
| `drainClassroomPushQueue`, every minute | about 60 an hour | **`Classroom push queue`, at least once**. Else silent | any error |
| `closeOverdueLiveChallengeRounds`, every minute | about 60 an hour | silent, or `liveChallenge.serverSweep` | `liveChallenge.serverSweep.failed`, `….roomFailed`, `….rescheduleFailed`. Also tell me of `….disabled`: that sweep is switched off |
| `queueClassroomGradeCheckpoints`, every 5 minutes | about 12 an hour | **`Queued Classroom grade checkpoints`, at least once: the lesson that came due**. Else silent | `… assignment(s) were not checkpointed.`, `Whole-assignment checkpoint scan stopped at its limit` or `… is near its limits` |
| `queueClassroomSectionGradeCheckpoints`, every 5 minutes | about 12 an hour | silent | `… assignment(s) were not checkpointed.`, `Section checkpoint scan stopped at its limit` or `… is near its limits` |
| `finalizeAbandonedSecureExams`, every 5 minutes | about 12 an hour | silent, or `Abandoned secure exam batch complete` | `Could not finalize an abandoned secure exam`, `Could not defer an abandoned secure exam` |
| `finishAccessMoves`, every 5 minutes | about 12 an hour | silent, or `Student records moved to their current teachers` | `Moving a student's records to their teacher failed; it will be tried again` |
| `expireStaleStudentPresence`, every 5 minutes | about 12 an hour | silent, or `Expired stale student presence documents` | any error |
| `deleteExpiredStudentSpotlightFrames`, every 5 minutes | about 12 an hour | silent, or `Deleted expired Student Spotlight frames` | any error |
| `retryLiveChallengeAchievementJobs`, every 15 minutes | about 4 an hour | silent | `liveChallenge.finalization.…` or `liveChallenge.classPoints.…` with `failed`, `queryFailed`, `abandoned` or `recoveryMissingPrivateState` |
| `purgeExpiredLessonImports`, 03:17 | 1 | **`Lesson import retention sweep`**, always | `A lesson import could not be purged; it will be tried again tomorrow.` |
| `expireAskTeacherQuestions`, 03:17 | 1 | **`Ask my teacher questions past their retention removed`**, always, also when it removed 0 | any error |
| `prunePlatformHealth`, 03:41 | 1 | **`Platform health retention sweep`**, always | any error |
| `reduceStudentAnswerHistory`, 04:23 | 1 | silent: no school year it knows has ended | any error |
| `publishTeamsSyncTargetsOnSchedule`, every 30 minutes, 06:00 to 22:00 | 3 or 4 since 06:00, and those of last evening | **`TEAMS sync scheduled publish`**, every run | `TEAMS sync: the target builder is not deployed; nothing was published.` |
| `submitDisciplineFormsOnSchedule`, every 10 minutes, 07:00 to 18:00 | 3 or 4 since 07:00 | **`Discipline forms on schedule`**, every run, if the tracker is on | `Discipline: the district form changed or could not be read; nothing was sent.` |
| `publishWeeklyPathGrades`, Mondays 07:00 | 1 on a Monday; on another day `NO RUN` is right | On a Monday, **`Weekly Path grade publishing: no classes have it enabled`**, or `… starting` and then `Weekly Path grades published` | `Weekly Path grade publishing failed for one class` |

**The five that run when a record is saved:**

| Function | Words when all is well | Words that mean trouble |
|---|---|---|
| `syncGradeToClassroom` | **`Synced … grade`** | `Grade passback failed`; `Grades saved in Classroom but not returned` |
| `syncSectionGradeToClassroom` | silent | `Section grade passback failed`; `Section grades saved in Classroom but not returned` |
| `queueReleasedAssessmentGrades` | silent, or `Queued released assessment grade passback for …` | any error |
| `shadowAssignmentKeys` | **`Assignment answer-key shadow copy changed`** for the new lesson: look for it in last evening's part | `Assignment answer keys could not be stored in shadow` |
| `stampCreatedAskTeacherQuestion` | **`askTeacherQuestions: stamped from its student's class`**: student two's question, in last evening's part | `left unstamped`; `Overwritten` |

**The words of a refused district.** `night.sh` looks for them in every function, not only in these. `NAME` is the function. Any one of them: STOP.

| The log says | What it means |
|---|---|
| `NAME: nothing the browser cannot write gives this record's district (…); the trigger did not run.` | Something names another district: the class's teacher, the student's teacher or the student's own record. Or its label is not a word, or a second district is known. Their grade did not go to Classroom |
| `NAME: the record names "…", but what the browser cannot write (…) says "…"; the trigger did not run.` | The record and its class name two different districts |
| `NAME: the record names "…", which is not a known active district; …` or `NAME: what the browser cannot write (…) names "…", which is not a known active district; …` | A label is misspelt, or the district is not active |
| `NAME: the list of districts could not be read; nothing was done.`, `NAME: the list of districts is not a list of district ids.`, `NAME: no district to run for; nothing was done.` | That job did nothing at all in that run |
| `The district records could not be read, so a record naming no district was given none.` | A read failed for a moment, and that one request or trigger did not finish |
| `NAME: … is not a known district; its pass was not run` | The same, for one district |
| `NAME failed for one district; the others still run.`, `NAME failed for … of … district(s)` | Cannot appear with one district. If it does, there are two |
| `District records marked active are left out of the scheduled jobs' districts.`, `District records could not be read; …`, `A district's record could not be read; …` | The district's own record is wrong, or could not be read for a moment |
| `…: no district from what the student cannot write (…); left unstamped.`, `…: the record named "…"; its student's class says "…". Overwritten.` | A new record got no label, or a wrong one was put right |

**What the log does not say.** A person who is refused leaves a `403` and no words. On their screen it reads `This account is not assigned to a district.`, `That record belongs to another district.`, `This student's class is not assigned to a district yet. Ask your teacher.` `This student is not in a class, so MathMaster cannot tell which district …` or `This student's roster record and class name different districts. Ask your teacher.` Others leave an error line with `503`: `Your account's record could not be read just now. Try again.` `MathMaster could not check your district just now. Try again.` (or `this student's district`), `This student's class or roster record names no teacher, …` and `This student's roster record names a class taught by a different teacher, …`

A STOP here: the way back is at the end of part two.

## 3. If the RUNS part is empty

If **every** job says `NO RUN`, but `jobs-morning.txt` shows fresh attempts with an empty or 0 last column, Google's log does not keep the runs. Then that list is the proof of each job's last run, and the bold words are the proof of the night. Tell me so. If only **some** say `NO RUN`: STOP.

## 4. By hand

Ask me:

1. Were the two answers left unsubmitted turned in, and are they graded in MathMaster?
2. Did student two's grade in the TEST course change with the answer turned in overnight? (Student one has no Google account: theirs stays in MathMaster.)
3. Does a teacher still see all their classes this morning?

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed; K2 present:
Labelled again: collections, records:     Still without a district, by collection:
Readiness before, lines not READY:        Lines 6, 12, 19 before / after:
Settings copied again: which, or all equal:
My yeses, word for word, and their times:
Release: start, end UTC, last line:       Finish or resume needed (which, how often):
--whats-live rows:                        verify:deployed-build exit:        Jobs the same:
Made-up class, rows 1 to 9 and 3b:               The four collections' labels in the console:
Evening log: refused / 403 / errors / served without a label:
Morning: runs, job by job, with the answer:
Morning: each bold word found (yes/no):   Refused / 403 / warnings and errors / served:
By hand 1 / 2 / 3:                        Report files' names:
Every STOP or surprise, word for word:
```

Leave out names, project ids and addresses. `R2 check` is removed on the integrator's word, in this order: the Classroom post; both students (`Permanently delete`); the lesson, which is refused while a student has work on it; then the class, which is refused while it has students. These stay: its class code (refused once the class is gone), the course's mapping, and lines in the admin audit log. The TEST course is mine to delete in Google. Owed later: every student and class counted in lines 12 and 19, or served without a label, put right before a second district is made; the settings compared once more, right before `readDistrictSettings` goes on. Next is R3, on another day and another yes.
