# The next release, and the labels right after it: the prompt for the owner's terminal

**This page is not a yes.** Part one releases everything on `main` since the live build, with district R1. Part two copies the settings and labels the old records. Each asks for its own typed yes. Not run by anybody yet.

The commit is `7205e19b49f0f362d16bf3020dc7cd93d21679dd`, the merge of pull request 869, tree `3e2cb4993522`. **Nothing may be merged to `main` from the paste until part one is done:** each of its three stages checks again that the checkout holds all of `main`, and a merge in between stops the release halfway. It is pasted **after the 27 December check**, so that a difference found there has one possible cause.

## For the owner: what people will notice

1. Home opens sooner: about 41 KB less to load for a student, 38 KB less for a teacher (about 6% and 5%).
2. Pressing Submit with nothing entered no longer costs a student a try.
3. Work is kept: a typed My Math Path answer through a refresh, and a scratchpad drawing in My Math Path, Corrections and Recovery when the scratchpad is opened again (a refresh still clears the drawing).
4. When a Section Recovery's time ends, the answers saved by then are turned in. No score can go down. If a teacher moves the date later afterwards, a Recovery already turned in does not open again.
5. Secure Tests: one slip is one warning, times are announced, and an answer that did not save is tried again by itself.
6. Typed answers are read better, small decimals are judged fairly in more tools, and an equation is solved only when the letter stands alone.
7. Live Challenge: every winner's name shows, time never breaks a tie in the Rush games and Graph the Line, and rounds vary in level.
8. Printed worksheets and answer keys are redone: room to work, all parts and choices, fewer pages.
9. Students see on Home and in their lists that a late answer is waiting for the teacher. Teachers who have turned on the new teacher view get clearer page names and buttons there. It stays off unless a teacher chose it.
10. A new lesson's Warm-Up opens 7 minutes before class if the box is left empty, and assigning a lesson needs a class.

Not visible: the new student view, Plane Space, the teacher settings and the other new switches stay **off**. New My Math Path questions reach students only after your separate Path publish.

## What was measured, and what was not

Measured on tree `aaff82028b58` (the release adds only repairs to five test files to it; checked) against the live build `2bd2bc82a449`, with the release tool's own sorting code. Nothing was run against the live project.

| | |
|---|---|
| Targets the tool finds | indexes, functions, Path admin, Firestore rules, website. **Path admin is left out here:** its own yes, later |
| Functions | 282 live, **286** now. Added: `countReleasedResults`, `removeTestQuestionsFromPathBank`, `repairCollapsedQuestions`, `teachingSettings`. None removed, none with a changed definition. Path admin: 4 and 4, the same |
| Functions deployed | **all 286**, in 39 groups, because the functions' package list changed. The tool's own estimate is 88 minutes |
| Rules | 30 lines added, none removed. **One new line ALLOWS something:** a teacher may READ `heldEvidenceEvents` of their own students (Quiz and Test results waiting for release). It is the live rule for `evidenceEvents` without the student. Nobody may write there, and the switch that would fill it is off. The other new `allow` lines refuse everybody. One more line forbids browsers to change `questionRepairs` on a lesson |
| Index | one, on `heldEvidenceEvents`, field `source.assignmentId` |
| First load (gzip, exact build) | sign-in 134.0 to 134.2 KB; student Home 691.1 to 650.1; teacher Home 803.5 to 765.8 |
| Course Path release id | `course-path-v2-6e3353892414f158` live build, **`course-path-v2-65a44afd38ab611f`** in this one (1,161 to 1,178 questions) |
| Switches | two turn on: `stampNewWrites`, `dualWriteDistrictSettings`. No other existing switch changes; every new one is off |

**The order differs from the tool's.** Left alone, the tool sends the rules just before the website, and `finalizeStudentResponseCheckpoints` in the ninth group. Here part one runs the same tool three times: indexes and rules; that one function; then all functions and the website.

Part two's commands were run on the test emulators from this tree, with a record written by the live build's tool and made-up documents. The readiness lines quoted are what they printed there.

Not checked: what `gcloud` prints on the real project, how long the index takes, and how long the release really takes.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. Part one is a release. Part two copies settings and labels old records. Do not start part two before part one is done.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. The only exceptions are the finishing commands of part one, step 4.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when the tool or its report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read. They wait for the 27 December check.
- Not in this prompt, each its own yes later: the Path admin release, the My Math Path publish, any switch, "remove Test questions from the practice bank", any question repair, any import of new Test questions.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: the release

## 1. Look (reads only)

Ask me to confirm, and wait: nobody is working on the site for the next three hours; no Live Challenge round or dry run is open; nobody merges to `main`; automatic TEAMS sync is off everywhere.

Work in the usual checkout, `~/mathmaster-platform`: it holds the private settings files a release needs. Notes go in a new private folder:

```
mkdir -m 700 ~/mathmaster-next-release
command -v gcloud ; command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for each, Node 22, and **nothing** from `env`. Write `~/mathmaster-next-release/names.sh`; GCLOUD_DIR is the folder of the path `gcloud` printed. Do not add a `umask`: the files sent to Google must stay readable there.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-next-release"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD=2bd2bc82a4496bc877672c108650da6ec64af565
export NEW=7205e19b49f0f362d16bf3020dc7cd93d21679dd
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-next-release/names.sh &&`.** If it says STOP, stop.

**a. The commit.**

```
. ~/mathmaster-next-release/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-next-release/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-next-release/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
```

Expect: nothing from `status`. HEAD, origin/main and `7205e19b49f0f362d16bf3020dc7cd93d21679dd` are the same, and the tree starts `3e2cb4993522`. The log has 20 lines, these pull requests in this order: 960, 962, 996, 995, 997, 1000, 998, 1001, 999, 1002, 1004, 961, 1006, 1007, 1013, 1014, 1015, 1016, 1017, and **869**. STOP on another tree or another pull request.

**b. The switches.**

```
. ~/mathmaster-next-release/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-next-release/names.sh && git grep -hE '^(export )?const (NEW_STUDENT_VIEW|BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|PASTED_LIST_ROSTERING|AUTHORING_CARDS|HELD_RESULTS_WAIT|LESSON_LINK_CHECK|LIVE_CHALLENGE_CAREFUL_CLOCK|LIVE_CHALLENGE_FAIR_GUESSING|LIVE_CHALLENGE_PACE|MASTERED_NEEDS_HARDER_RIGHT|PATH_DATA_DISPLAYS|PLACE_A_POINT|PLANE_SPACE|PLANE_SPACE_FIT_FOR_GRADED_CHECKS|RECORD_RIGHT_BY_DOK|TEACHING_SETTINGS|YOUR_SCHOOL|ANTHROPIC_KEY_BOUND) = ' -- src functions
```

Expect: `stampNewWrites=true` and `dualWriteDistrictSettings=true`, the other seven `false`. Every line of the second command ends `= false;`. STOP on any other `true`.

**c. What is live, and the jobs.**

```
. ~/mathmaster-next-release/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-next-release/names.sh && npx firebase login:list
. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-next-release/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: Hosting and Functions both `2bd2bc82a449`; Labels 286 functions (282 default, 4 path-admin). 17 jobs, **all `ENABLED`**: two were paused for the purge. STOP if one is PAUSED or anything else is live.

**d. Is the platform ready?**

```
. ~/mathmaster-next-release/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true > "$NOTES/ready-before.txt" ; echo "exit $?"
. ~/mathmaster-next-release/names.sh && grep -vE '^READY +3\.' "$NOTES/ready-before.txt"
```

| Line | Must read |
|---|---|
| 1, 2, 8, 9, and both `5. switch …` | READY. Line 1 may add a note about features not stored: fine |
| 11, 12, 14 | READY or NOTED |
| 3 | NOT READY for each collection with old records: **expected**, part two labels them |
| **4 settings copy** | **NOT READY, "not copied: …": expected**, part two copies them |
| 5 (the list), 6, 7, 10, 13 | NOTED. Line 7: `platformFlags/districtTenancy does not exist`, or not enforced |
| 15 | NOTED, "student goals are off for this district". **STOP on anything else** |

Exit 1 is expected. Any other NOT READY: STOP.

**e. Is the answer history off?** Until now it was off because labelling was off. From this release it keeps every answer a student tries as soon as one field of this document is `true`. This prints only the names of fields that are true:

```
. ~/mathmaster-next-release/names.sh && node --input-type=module -e "
import {createRequire} from 'node:module';const r=createRequire(process.cwd()+'/functions/index.js');
const {initializeApp}=r('firebase-admin/app'),{getFirestore}=r('firebase-admin/firestore');
initializeApp({projectId:process.env.LIVE});const s=await getFirestore().doc('platformFlags/studentDataCapture').get();
const on=Object.entries(s.data()??{}).filter(([,v])=>v===true).map(([k])=>k);
console.log(on.length?'STOP: ON: '+on.join(', '):s.exists?'OK: the document is there and nothing in it is true':'OK: no such document');"
```

Expect `OK: no such document`, or `OK: the document is there and nothing in it is true`. Anything else: STOP.

## 2. The plan (reads only)

Two old, untracked files make the compare print every function as changed. Move them aside ("No such file" is fine):

```
. ~/mathmaster-next-release/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-next-release/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
. ~/mathmaster-next-release/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-next-release/names.sh && git diff "$OLD" HEAD -- firestore.rules firestore.indexes.json
. ~/mathmaster-next-release/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
```

Expect:

- Functions: 282 and 286, the four `added` names of the table at the top, nothing removed or changed.
- Rules: only `+` lines, 30 of them. Seven hold the word `allow`: six say `if false;`, and one is `allow read: if adminOfParent(…) || teachesPresenceStudent(studentId) || authorizedTeacher();` under `heldEvidenceEvents`. STOP if any other line allows something, or any rule line is removed. Read me that one line in plain words.
- Index: one new entry, `heldEvidenceEvents`.
- `Contains main: yes`, `CI gate: passed`, `Provenance OK`, exit 0. If GitHub answers 401, run `export GH_TOKEN="$(gh auth token)"` and try again in the same shell. If the checks are still running, wait and tell me.

Now the three stages, plans only:

```
. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --only indexes,rules
. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --functions finalizeStudentResponseCheckpoints
. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --only functions,hosting | tee "$NOTES/plan-3.txt"
```

Look at the `Steps, in order:` of each. The `because` lines above them name all five targets every time: that is what changed, not what is sent.

1. `firestore:indexes`, then `firestore:rules`. Nothing else.
2. One group: `finalizeStudentResponseCheckpoints` and `platformBuildInfo`, then the two checks.
3. `Functions: all 286`; 39 groups; the two checks before the last group; `hosting` last. **No `path-admin`.**

The NOTE "not mapped to a target" names `firestore.rules.district-draft` and ten files in `teacher-import-jsons/`: right, nothing deploys them. STOP on `database` or any other name before the `…`. Each ends `Plan only.`

## 3. Show me, and wait for my yes

STOP here. Tell me: the commit; the 20 pull requests; the three stages; 286 functions; that a teacher may read one new, empty place; the readiness lines that are not READY; the time now, and that it takes about two hours. Then wait until I type exactly:

`yes, release 7205e19b49f0: rules and index, functions, website`

That yes covers the three stages below, and one finishing command if a stage is cut off or a step fails, as step 4 says.

## 4. The release (this changes the live site)

Run each stage in tmux, and keep what it prints:

```
. ~/mathmaster-next-release/names.sh && tmux new-session -d -s release -c "$CHECKOUT" && tmux pipe-pane -t release "cat >> $NOTES/release.log"
tmux send-keys -t release '. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --execute --only indexes,rules' Enter
```

If the session needs it, set `GH_TOKEN` inside it first, as in step 2. Each stage prints its plan again and asks for the project's id. Read the plan. If it is the one I said yes to, type the id. Then touch nothing until it ends `Release complete: …`.

**Stage 1, rules and index.** When complete, wait for the index:

```
. ~/mathmaster-next-release/names.sh && gcloud firestore indexes fields describe source.assignmentId --collection-group=heldEvidenceEvents --database='(default)' --project "$LIVE"
. ~/mathmaster-next-release/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format="value(state)" | sort | uniq -c
```

Go on only when every `state` in both says READY. Ask again every few minutes. Not ready after 30 minutes, or an error: STOP. Waiting here is safe.

**Stage 2, the one function first.**

```
tmux send-keys -t release '. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --execute --functions finalizeStudentResponseCheckpoints' Enter
```

Expect `Release complete: functions.` and `Functions verified: platformBuildInfo serves` the new commit. It may also print `not in this release, still unreachable:` with `countReleasedResults`, `removeTestQuestionsFromPathBank`, `repairCollapsedQuestions` or `teachingSettings`: right, they come in stage 3. STOP on any other name there. Otherwise go straight on.

**Stage 3, all functions, then the website.** About an hour and a half.

```
tmux send-keys -t release '. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --execute --only functions,hosting' Enter
```

Expect `Release complete: functions, hosting.`, `Functions verified`, `Browser access verified`, and one of these two: `Live site started cleanly.`, or `Live-site check skipped: … Playwright is not installed here.` (then the private window in step 5 is that check). **STOP on `Live site did NOT start cleanly`.**

**If a stage stops part-way.** The website goes last, so people still have the old site, which works with the new functions and rules.

- It printed `Finish with:` → run that command exactly, once, in the same session.
- It printed `Release INCOMPLETE.` and `Failed step:` with the website, the rules or the index, and **no** `Finish with:` → STOP and show me. After my word, once, in the same session: `node scripts/release-firebase.mjs --execute --only hosting` for the website, or `node scripts/release-firebase.mjs --execute --only indexes,rules` for the rules or the index.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`: it may be an older stage's. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is `7205e19b49f0f362d16bf3020dc7cd93d21679dd`, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` or `path-admin` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. Nobody deploys around it: the integrator decides.

## 5. Is it right? (reads only)

```
. ~/mathmaster-next-release/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-next-release/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-next-release/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
. ~/mathmaster-next-release/names.sh && gcloud logging read 'severity>=ERROR AND (resource.type="cloud_run_revision" OR resource.type="cloud_function")' --project "$LIVE" --freshness=30m --limit 20 --format="value(timestamp,resource.labels.service_name,textPayload,jsonPayload.message)"
```

Expect: Hosting and Functions the new commit, `= local HEAD`; Labels two rows, **286 at the new commit and 4 (path-admin) still at `2bd2bc82a449`**; exit 0; `JOBS SAME`. Show me any error line with names left out; do not explain one away.

Then ask me to do these, and write down what I see:

1. A private window: the sign-in screen appears. I sign in as the administrator, and one teacher signs in with Google.
2. Home, one class and one lesson open. The lesson has its questions.
3. I make a class called `Release check`. In the Firebase console, `classes`, that class carries `district` = `tx-desoto`. **STOP if it does not:** new records are not being labelled, and part two must not run. Afterwards I delete the class in the app.

**No student signs in, and no class code is given out, before the release after this one (R2).**

## 6. The way back (only on a new yes, after the integrator has been told)

- **The website is broken for people:** I open Firebase console, Hosting, Release history, and roll back to the release before. It takes a minute. The old site ran with the new functions and rules during stage 3, so nothing else must go back with it. (Before the Path publish. After it, ask the integrator first.)
- **A function is broken:** STOP. The integrator prepares a repair, or a release with the two switches off, through `main` and its checks. The tool's report prints rollback commands with `MATHMASTER_DEPLOY_ALLOW_…`: do not run them.
- **Rules and index stay.** They add one read for teachers and take nothing away.
- **Records already labelled stay labelled.** The old code ignores the label. A record made while the switches are turned back has no label: the count just before R2 finds it.

Report part one, then STOP:

```
Commit and tree:                      Switches as printed:
My yes, word for word, and its time:  Stages 1, 2, 3: start, end UTC, last line of each:
Index READY after:                    Finish or resume needed (which, how often):
--whats-live rows:                    verify:deployed-build exit:
Jobs the same / all ENABLED:          Error lines in the log, how many, which functions:
By hand 1 / 2 / 3:                    Readiness lines not READY before:
Report files' names:                  Every STOP or surprise, word for word:
Still owed, each its own yes: Path admin; Path publish (course-path-v2-65a44afd38ab611f).
```

# Part two: the settings copy, then the labels

Right after part one, or any later day before R2. It writes to the live database. It changes no code, no grade and no setting's value: it copies up to ten settings documents, and adds the field `district` to old records. Nobody works on the site meanwhile.

## 1. Look (reads only)

```
. ~/mathmaster-next-release/names.sh && git rev-parse HEAD && git status --porcelain --untracked-files=no && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-next-release/names.sh && node scripts/backfill-district.mjs | tail -1
```

Expect: HEAD, Hosting and Functions all `7205e19b49f0f362d16bf3020dc7cd93d21679dd`, a clean tree, and `Stamping of new records is ON.` STOP otherwise: labels written before the release is live are followed by records without one.

## 2. The dry run (reads only)

```
. ~/mathmaster-next-release/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt"
. ~/mathmaster-next-release/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-before.json" > "$NOTES/labels-before.txt"
. ~/mathmaster-next-release/names.sh && cd "$NOTES" && grep -E ' records, [1-9][0-9]* without' labels-before.txt
. ~/mathmaster-next-release/names.sh && grep -vE ", 0 another district's$" "$NOTES/labels-before.txt"
```

- The copy: `N to copy, N already equal, 0 differ, N with no source`; the first, second and fourth make 10. STOP if `differ` is not 0. Never use `--overwrite`.
- The count: 121 collections, `NOT COMPLETE`, as expected.
- The last command shows only the heading and the closing lines. STOP if it shows a collection: that one holds another district's records.

Make the list. Nine collections are left out on purpose: they wait for the release R3, and the tool refuses them now. `assignments` and `grades` go last:

```
. ~/mathmaster-next-release/names.sh && cd "$NOTES" && grep -E ' records, [1-9][0-9]* without' labels-before.txt | awk '{print $1}' | grep -vxE 'askTeacherQuestions|assignmentQuestionReviews|helpAcknowledgements|liveSpotlightFrames|presence|studentResponseCheckpoints|studentWorkspaceDrafts|teacherPreferences|walkthroughSessions' > all.txt
. ~/mathmaster-next-release/names.sh && cd "$NOTES" && { grep -vxE 'assignments|grades' all.txt ; grep -xE 'assignments|grades' all.txt ; } > labels.txt ; cat labels.txt
```

## 3. Show me, and wait for my yes

STOP here. Show me the four numbers of the copy, and the list with how many records of each get the label. `assignments` goes 25 at a time with ten seconds between: tell me about how long that is. Ask for my full name for the reports. Then wait until I type exactly:

`yes, copy the settings and label these <number of lines in labels.txt> collections`

## 4. The settings copy

COPY_PLAN is the code after `Plan fingerprint:` in `copy-plan.txt`.

```
. ~/mathmaster-next-release/names.sh && node scripts/copy-district-settings.mjs --execute --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
. ~/mathmaster-next-release/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tail -4
```

Expect `COPIED.` and exit 0; then `0 to copy`, `0 differ`. If it says REFUSED, STOP: nothing was written.

## 5. The labels

Write `labels.sh` in the notes folder. For each collection it counts, labels, counts again, and stops at the first surprise:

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
. ~/mathmaster-next-release/names.sh && tmux new-session -d -s labels
tmux send-keys -t labels '. ~/mathmaster-next-release/names.sh && cd "$NOTES" && bash labels.sh "$LIVE" "MY FULL NAME"' Enter
```

It is finished when `labels.log` ends `ALL LABELLED: … collections`, the number of my yes. `stamped` may be a little under the first count if somebody saved a record meanwhile.

**If it says `STOP at …`, or was cut off:** STOP and show me the last 20 lines. Collections before that one are finished and stay as they are. If writing was cut off, the same collection's `--execute` command goes once more, by itself, with `--resume` and the same `--out`, started in the checkout. Then its `--count`: `0 carry none`, or STOP. Then ask me before the rest: `labels.txt` must hold only the collections still to do, and `labels.log` gets another name.

## 6. Is it right? (reads only)

```
. ~/mathmaster-next-release/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-after.json" > "$NOTES/labels-after.txt" ; grep -E ' records, [1-9][0-9]* without' "$NOTES/labels-after.txt"
. ~/mathmaster-next-release/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true > "$NOTES/ready-after.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-after.txt"
```

- Still without a district: at most the nine, and perhaps a few in `authThrottle` (sign-in attempts). STOP on any other. (Records a browser made since step 5 also show, in `assignments`, `assignmentAuthoringDrafts`, `modelingLabDefinitions`, `assignmentReviewScreenshots`, `parentContactLogs`, `studentSupportEvents`, `pathHistory` or `liveSpotlightRequests`: tell me, and go on.)
- Readiness: 1, 2, **4**, 8, 9, **13** and both `5. switch …` read READY. 11 and 12 read READY or NOTED: four of the nine hold old records. Line 3 is NOT READY only for those same collections. 15 is as before the release. The rest are NOTED. Exit 1 while one of the nine holds a record: expected.
- Ask me to open one class, one lesson and the bell schedule: they look as before.

**What browsers save after this is not covered yet.** Until later releases a teacher's browser writes new lessons, drafts, contact logs and the like without a district, and saves the bell schedule, course levels, folders, grading periods, pacing, weekly goals and skill overrides to the shared document only. So just before R2 the count **and the settings copy's dry run** run again. New records are labelled then. A setting that `differs` then is expected, and copying it again is that prompt's own step and yes.

**The way back**, only on a new yes. The copies: I delete them in the console under `districts/tx-desoto`, never `settings/policy`. Nothing reads them yet. The labels: leave them. They harm nothing, and the undo tool refuses while labelling of new records is on.

```
My yes, word for word, and its time:
Copy: to copy / equal / no source; COPIED (yes/no); second look 0 and 0:
Labels: collections, records labelled in all, start and end UTC, last line:
Any collection where stamped was not the count before, and by how much:
Still without a district, by collection:
Readiness 1 / 2 / 4 / 8 / 9 / 11 / 12 / 13:
By hand:                              Every STOP or surprise, word for word:
```

Leave out names, project ids and addresses. Then STOP. The next release, R2, is another day and another yes.
