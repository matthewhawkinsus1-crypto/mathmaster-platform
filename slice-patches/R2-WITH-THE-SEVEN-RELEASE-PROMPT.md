# R2 together with the seven waiting pull requests: the prompt for the owner's terminal

**This page is not a yes.** It labels the records made since the last labels, brings the district's copy of the settings up to date, releases R2 with the seven pull requests that waited for it, tries it with a made-up class, and reads the log the next morning. Each writing step asks for its own typed yes. Not run by anybody yet.

**`main` holds R2 and all seven since 28 December (pull request 1024).** So this is the page; `R2-RELEASE-PROMPT.md`, for R2 alone, is not used.

**It is filled in. It starts when the integrator says so,** and not before the settings copy and the labels of the last release are done.

It comes after the last release and its labels (`NEXT-RELEASE-PROMPT.md`, both parts done; part one is). **Part two of that page runs on the old checkout, `7205e19b49f0`:** nobody pulls `main` before it is finished. This page pulls, in step 1. It may be the same day. Parts one and two are one sitting; part three is the next morning after 07:35. **When the next step may start is at the end of part two:** it need not wait for the morning.

## For the owner: what changes

- When somebody signs in, their sign-in is marked with the district. What they ask of the server is answered for the district of their own record: a teacher's staff record, a student's class.
- With one district, nobody should notice anything of the label.
- What could go wrong is a refusal: a record whose label is wrong, or a student whose record or class names a teacher of another district. There is no other district yet, so there should be none. Everything is counted again just before, and tried with made-up people first.
- **A student who is in no class can still sign in**, and so can one whose class was deleted or has no teacher. While there is one district they are taken as in it. They must be put right before a second district is made, not before this release. Part one, step 5, counts them.
- When a student leaves a question for their teacher, the server now marks that question with the district too. This was built earlier and starts to work with R2. Nobody sees a difference.
- **No real student gets a class code until the made-up class has passed.**

**What people will notice from the seven others:**

- **A finished Recovery counts for a student who answered nothing else on the lesson. An average can go up or down.** After a Recovery only, the parts a student never touched stay blank in the section columns of TEAMS and Google Classroom; there is no automatic zero. Where Classroom has one column for the whole lesson, it is one number, and the untouched parts still count in it.
- Case review names a reason for a later last day only when one is on record.
- When sign-in fails, people read plain words and what to try, not an error code.
- The forms in Administration no longer erase what you type next while the last save finishes.
- A typed answer stays with the question it was typed on, and a question that has not changed keeps the work on it.
- A teacher's screens answer faster: only the student record that changed is read again.
- A support record that was refused is sent again, and the next student on a shared Chromebook has their own.

**What goes out and shows nothing yet:** a lesson keeping the rules it was given with (off), a record of each scheduled job's run (off), the tools for the demo district, and better counting in the student deletion's certificate. The My Math Path package goes to the server too; students get it only when you publish it, which is not on this page.

## What is released

| | |
|---|---|
| The commit to release | `e621c17f0d0d` |
| Its tree | starts `ed3346ee1ea3`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests since the live build | one merge, **1024**. It holds 870 (R2), 1018, 1019, 1020, 1021, 1022 and 1023. Not 880 and 840: the two-district rules must not be in it |
| Functions | 286 live, **287** now. Added: `writeLessonRules`, which runs when a lesson is saved and ends at once while its switch is off. None removed, every other definition the same |
| Functions sent, and the tool's own estimate | **all 287**, in 39 groups, 88 minutes. The index, Path admin, the rules and the website come on top: allow two and a half hours |
| **Path admin rides inside this release** | It is still on `2bd2bc82a449`, the build before the last release, so it comes up two releases at once: the same 4 functions, every definition the same. New in it: the shared program files, the check of the main administrator without the address in the code, and the package `course-path-v2-65a44afd38ab611f` (1178 questions) in the place of `course-path-v2-6e3353892414f158` |
| **The My Math Path publish stays apart** | Sending Path admin publishes nothing: students keep the questions they have until I press the button, on a yes of its own. Not before this release: until then the server holds the older package |
| Rules | two lines added, beside comments: no browser may write `lessonRules` on a lesson. They only refuse. None removed |
| Index | two entries for `scheduledJobRuns`: `expireAt` (old records are deleted by themselves) and `counts` (not indexed). Nothing writes there while its switch is off, so nobody waits for them |
| Database rules, package lists of the functions | nothing changes |
| First load, before and after | student 650.1 KB, then 650.3 KB; teacher 765.8 KB, then 768.1 KB. Within the budget |

The numbers were measured on 27 December on the joined branch, against `7205e19b49f0`, the live build. The merge commit has the same tree, `ed3346ee1ea371a98f559f33bb116258a371afc4`, so it is the same program, file for file. On 28 December the functions, the switches, the rules and the index were measured once more on the merge commit itself, and Path admin against its own older build, `2bd2bc82a449`.

**The order in which the parts go out** is the tool's own, in one run: the index; the Live Challenge clock by itself; **the two Classroom grade functions**, together with the one that reads a student's answer, and if one of them fails no later function goes; all other functions; the two checks; Path admin; the rules; the website last.

## What was tried, and what was not

Tried on 27 December on the joined branch (the same files): the two switches read `true`; the functions' definitions are the same, but for the one added; the label commands, the settings copy with and without `--overwrite`, and the readiness report ran on the test emulators with made-up documents (students in no class, in a deleted class and naming no teacher, and wrong labels, among them), and the lines quoted below are what they printed. `night.sh` ran against a stand-in for `gcloud`, with a good night, a bad one and a good evening of 70 minutes. The words to look for in the log were read out of the code of all 17 jobs.

Not tried: anything against the real project. The release tool was not run, not even its plan: the step order and the counts below are read out of its code. The first look at a real plan is step 6. So these are not known: the exact look of Google's own columns, and whether its log keeps a line for every run (step 3 of part three says what to do if not).

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. Part one counts, labels, copies settings and releases. Part two is a made-up class. Part three is the next morning.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. The only exceptions are the finishing commands of part one, step 7.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when the tool or its report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: the My Math Path publish, "Paste a list", any other switch, the labels on the accounts that exist already, the rules that enforce the district, R3.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: count, label, copy, release

## 1. Look (reads only)

Ask me to confirm, and wait: the settings copy and the labels of the last release (part two of its page) are done; nobody is working on the site for the next four hours; no Live Challenge round is open; nobody merges to `main` until part one is done; automatic TEAMS sync is off everywhere; no real student has a class code.

```
mkdir -m 700 ~/mathmaster-r2
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r2/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`: the files sent to Google must stay readable there.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r2"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD=7205e19b49f0f362d16bf3020dc7cd93d21679dd
export NEW='e621c17f0d0d38ef8997d5f501265dc174d9cd1d'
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

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same, `e621c17f0d0d…`, and the tree starts `ed3346ee1ea3`. The third shows exactly one line: `Merge pull request #1024 …`. **The last prints nothing.** STOP on any difference.

**b. The switches.**

```
. ~/mathmaster-r2/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r2/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW|LESSON_RULES) = ' -- src functions
. ~/mathmaster-r2/names.sh && git grep -h 'const SCHEDULED_RUN_SWITCHES' -- functions/lib
. ~/mathmaster-r2/names.sh && test -f functions/shared/assignmentAnchors.mjs && echo "K2 present"
```

Expect: **four** `true`: `stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`. The other five `false`, `claimRequired` and `knownDistrictsFromRecords` above all. The second prints five lines that end `= false;`. The third holds `recordScheduledRuns: false`. The fourth prints `K2 present`: without that file the jobs refuse every published lesson. STOP on any difference, whatever anyone says.

**c. What is live, and the jobs.**

```
. ~/mathmaster-r2/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r2/names.sh && npx firebase login:list
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: Hosting and Functions both `7205e19b49f0`; under `Labels`, 286 there and the 4 of Path admin still at `2bd2bc82a449`. 17 jobs, all `ENABLED`. STOP if anything else is live: if it is older, the last release was turned back, and it and its labels come first again.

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
. ~/mathmaster-r2/names.sh && git diff "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r2/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --only indexes,functions,path-admin,rules,hosting | tee "$NOTES/plan.txt"
```

Expect:

- Functions: 286 and 287; added `writeLessonRules`; none removed, and none with a changed definition. It ends `The definitions differ.`, because of the one added. STOP on any other name.
- The `git diff`, only lines that start with `+`, besides comments and the headings:
  - `firestore.indexes.json`: two entries, both `scheduledJobRuns`, `expireAt` with `"ttl": true` and `counts` with `"ttl": false`.
  - `firestore.rules`: two lines, each `&& !….hasAny(['lessonRules'])`. **No line that holds `allow` is added or changed, and none is removed.**
  - Nothing of `database.rules.json`. STOP on any difference.
- `Contains main: yes`, `CI gate: passed`, `Provenance OK`, exit 0. If GitHub answers 401, run `export GH_TOKEN="$(gh auth token)"` and try again in the same shell. If the checks are still running, wait and tell me.
- `Functions: all 287, as --only functions asks, whatever the diff changed.`
- The plan, under `Steps, in order:`: `firestore:indexes` first; then 39 function groups, the first with `calibrateLiveChallengeClock` alone, the second with `syncGradeToClassroom`, `syncSectionGradeToClassroom` and `inspectStudentResponse`; the two checks before the last group; then `functions:path-admin`, `firestore:rules`, and `hosting` last. **STOP on `database`, or on another order.** It ends `Plan only.`

STOP here. Tell me: the commit; the pull requests; how many functions; the two switches that turn on; the two rule lines, in plain words; the readiness lines that are not READY; the time now, and about how long it takes (88 minutes for the functions by the tool's estimate, about two and a half hours in all). Then wait until I type exactly:

`yes, release R2 (Q14) and the seven: index, functions, Path admin, rules, website`

## 7. The release (this changes the live site)

```
. ~/mathmaster-r2/names.sh && tmux new-session -d -s release2 -c "$CHECKOUT" && tmux pipe-pane -t release2 "cat >> $NOTES/release.log"
. ~/mathmaster-r2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release2 '. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --execute --only indexes,functions,path-admin,rules,hosting' Enter
```

If the session needs it, set `GH_TOKEN` inside it first, as in step 6. It prints the plan again and asks for the project's id. Read the plan. If it is the one I said yes to, type the id. Then touch nothing.

Expect `Release complete:` with the index, the functions, Path admin, the rules and hosting, then `Functions verified` and `Browser access verified`.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then write down the end:

```
. ~/mathmaster-r2/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
```

**If it stops part-way.** The website goes last, so people still have the old site, which works with the new functions.

- It printed `Finish with:` → run that command exactly, once, in the same session. It may hold two commands joined with `&&`, and may name `path-admin`, `rules` and `hosting`: right here.
- It printed `Release INCOMPLETE.` and `Failed step:`, and **no** `Finish with:` → STOP and show me. After my word, once, in the same session, by the step that failed:
  - the index: nothing else was sent. The whole command of this step again;
  - Path admin: `node scripts/release-firebase.mjs --execute --only path-admin,rules,hosting`;
  - the rules: `node scripts/release-firebase.mjs --execute --only rules,hosting`;
  - the website: `node scripts/release-firebase.mjs --execute --only hosting`.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` starts `e621c17f0d0d`, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. Nobody deploys around it: the integrator decides.

## 8. Is it right? (reads only)

```
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting and Functions the new commit, `= local HEAD`; under `Labels` **one** row, 291 at the new commit (`default 287, path-admin 4`); exit 0; `JOBS SAME`. STOP on a second row: a function was left behind.

Then I open Administration → My Math Path content coverage. It opens. The release on the server and the one of the website are now the same, `course-path-v2-65a44afd38ab611f`. **I press nothing there:** the publish is its own yes. Go on to part two in the same sitting.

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
| 6 | As the teacher I assign a small lesson to `R2 check`, with at least three Classwork questions answered by typing a number, and post it to the TEST course. It is due **one hour from now, and I empty the box `Final late due date`**: it starts out filled with a day next week, and the app refuses the same minute as the due date. Tell me the minute; write it down as DUE | Both students see it |
| 7 | Student two answers one question and submits it. On another question, in the hints, they press `Leave a question for my teacher`, type a line and send it | Feedback, as always. `Your question is with your teacher.` |
| 8 | The teacher looks at student two's grade, and at the TEST course a few minutes later | Student two's grade is in MathMaster, and in Classroom |
| 9 | **Before DUE:** student one, and student two on another question, **type a number as the whole answer to a Classwork question and do not submit it** (a question answered by typing a number; another kind may be one the server cannot grade by itself), wait until it is saved, and close the window | Nothing more |
| 10 | **Fifteen minutes after DUE** I look at both students' grades, and at the TEST course | Both answers were turned in by themselves and are graded. Student two's grade in the course changed with it. (Student one has no Google account: theirs stays in MathMaster) |
| 11 | In Administration I type a third made-up student and press save, and at once type the next name in the form. Then I leave it | The first is saved, and what I typed afterwards is still there |

Then I look in the Firebase console. `district` = `tx-desoto` must be on: `classes`, the new class; `grades`, both students; `assignments`, the new lesson; `askTeacherQuestions`, the new question (questions from before R2 have none yet: they wait for R3). Then you run:

```
. ~/mathmaster-r2/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-after.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-after.txt"
```

Expect as in part one, step 5. Line 4 may read NOT READY for a setting I saved during the made-up class: tell me which, and go on. Lines 12 and 19 are READY or NOTED, with the same numbers as before (row 11's student is in `R2 check`, or line 12 counts one more). In line 6 the number before `carry the district's label` is now at least 1 for staff and at least 2 for students, and both still say `0 carry another district's`.

Write `night.sh` in the notes folder. It only reads the log, and hides addresses and long numbers in what it shows:

```
# bash night.sh PROJECT START_UTC   : reads the log from START_UTC until now. Changes nothing.
P="$1"; START="$2"; END="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; cd "${NOTES:?}" || exit 1
[ -n "$P" ] && [[ "$START" =~ ^20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9:]{8}Z$ ]] || { echo "STOP: project or start time is missing"; exit 1; }
[[ "$START" < "$END" ]] || { echo "STOP: the start is in the future"; exit 1; }
JOBS="closeoverduelivechallengerounds deleteexpiredstudentspotlightframes drainclassroompushqueue expireaskteacherquestions expirestalestudentpresence finalizeabandonedsecureexams finalizestudentresponsecheckpoints finishaccessmoves pruneplatformhealth publishteamssynctargetsonschedule publishweeklypathgrades purgeexpiredlessonimports queueclassroomgradecheckpoints queueclassroomsectiongradecheckpoints reducestudentanswerhistory retrylivechallengeachievementjobs submitdisciplineformsonschedule"
TRIGGERS="syncgradetoclassroom syncsectiongradetoclassroom queuereleasedassessmentgrades shadowassignmentkeys stampcreatedaskteacherquestion writelessonrules"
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

**At least one hour after the release ended, and 15 minutes after DUE:**

```
. ~/mathmaster-r2/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")" | tee "$NOTES/evening.txt"
```

Expect:

- `RUNS`, now, for the ten jobs that run every 1, 5 or 15 minutes: only the answer `200`, no `TOO FEW`, no `NO RUN`, no `NO ANSWER`. (`publishTeamsSyncTargetsOnSchedule`, `submitDisciplineFormsOnSchedule` and the daily ones are judged tomorrow. If **every** job says `NO RUN`, see part three, step 3.)

- `REFUSED FOR ITS DISTRICT`: `none`. **Any line: STOP.** The table at the end says what each means.
- `SERVED WITHOUT A LABEL`: `none`, or lines `classes/… names no district: taken as …` or `classes/… no longer exists: …`. **Not a STOP: nobody was refused.** Write them down for the integrator, and go on.
- `WARNINGS AND ERRORS`: show me each line. A number that starts with 4 and no words is usual here: a first sign-in that still needed its class code. Words, or a number that starts with 5: STOP.
- `A PERSON WAS REFUSED (403)`: nothing. If a function is listed, tell me which and how often; a mistyped class code can do it. I say whether it was me. If not, STOP.
- `WORDS`: `Synced … grade` from `syncgradetoclassroom`: the grade went to Classroom. After DUE: `Deadline response checkpoint batch complete`, `Queued Classroom grade checkpoints` and `Classroom push queue`, each at least once.

**It passed when all twelve rows and these lines are right.** Only then may real students get class codes. Keep `R2 check` until the morning is done.

## When may the next release start?

The next is the label on the accounts that exist already (`CLAIMS-BACKFILL-PROMPT.md`), then R3. **It may start the same day when all of these are true.** Show me the list, each with yes or no:

1. The release is complete, and step 8 of part one was right in every line.
2. The made-up class passed: twelve rows, the four labels in the console, and the readiness report.
3. The evening log is right, read at least one hour after the release ended and 15 minutes after DUE.
4. No person told me of a refusal or of something missing, and nobody is in the middle of a Live Challenge round.
5. Nothing had to be finished or repeated in the release, or the integrator has looked at it and said go on.
6. The integrator has filled in the next page and said it is ready.

One `no`: the next waits. **What a same-day start leaves open:** the jobs that run only at night and in the morning have not run on R2 yet. If one fails tomorrow, it can have more than one cause. Part three is still done tomorrow, once, for everything that went out.

**The way back**, by where we are. Before step 7: nothing to undo; labels and copies are read by nothing that refuses. During step 7: finish as step 7 says; a mix of old and new functions works, because both know the label. After it, evening or morning: if people are refused, STOP and tell the integrator at once. On a new yes the integrator prepares a release with R2's two switches off and the older two on, through `main` and its checks. The seven others stay. That takes hours, so do part one on an evening before a day without classes if there is one. If only one of the seven is wrong, the integrator prepares a release without that one, the same way. The rules and the index stay: they only refuse one more thing, and nothing uses them. The labels on records and sign-ins stay; the older code ignores them. Do not roll back the website alone for a refusal: that comes from the functions. Do not run a printed command with `MATHMASTER_DEPLOY_ALLOW_…`.

# Part three: the morning after (reads only)

After **07:35** Chicago time, so that the two morning jobs have run too. If another release followed on the same day, this part is still done, once: the live commit is then the newer one, and that page's own checks come beside these.

## 1. What is live, and the jobs

```
. ~/mathmaster-r2/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r2/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="table(name.basename(),schedule,timeZone,state,lastAttemptTime,status.code)" | tee "$NOTES/jobs-morning.txt"
. ~/mathmaster-r2/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")" | tee "$NOTES/night.txt"
```

Expect: `e621c17f0d0d` live, or the commit of the release that followed. 17 jobs, all `ENABLED`; the last column empty or 0; `lastAttemptTime` within the last few minutes for those that run every 1, 5 or 15 minutes.

## 2. What a good night looks like

- `REFUSED FOR ITS DISTRICT`: `none`.
- `SERVED WITHOUT A LABEL`: as last evening. Write the lines down for the integrator, and go on.
- `WARNINGS AND ERRORS`: nothing newer than the made-up class. A line with only a number that starts with 4 is a request that was refused or not complete: a wrong PIN, a first sign-in without a class code, a stranger's visit. Show me every line there is, and do not explain one away. If it counts more than 60, the rest is in `night-wrong.txt`. **Any line with words, or a number that starts with 5: STOP.**
- `RUNS`: every job has the answer `200` and no other, as often as the table says. **`NO RUN` is not a pass.** Most jobs write no word when they had nothing to do, so the runs are the proof. **`TOO FEW` or `NO ANSWER`: STOP.** The last run (UTC) of a job that runs every 1, 5 or 15 minutes is within the last 20 minutes. The evening run may say it; it is judged in the morning only. A 200 does not prove that work was done: a job whose feature is switched off answers 200 and does nothing. The bold words cover that.
- `WORDS`: the lines in bold below are there. **They are the proof that the night's work was really done.**

| Job, and when (Chicago) | Runs | Words when all is well | Words that mean trouble |
|---|---|---|---|
| `finalizeStudentResponseCheckpoints`, every minute | about 60 an hour | **`Deadline response checkpoint batch complete`, at least once, after DUE: the answers left unsubmitted**. Also `Recovery turn-in batch complete`. Else silent | `Could not finalize a response checkpoint`, `Could not turn in a Recovery's saved answers`, `Could not look for Recoveries whose time has ended` |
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

**The six that run when a record is saved:**

| Function | Words when all is well | Words that mean trouble |
|---|---|---|
| `syncGradeToClassroom` | **`Synced … grade`** | `Grade passback failed`; `Grades saved in Classroom but not returned` |
| `syncSectionGradeToClassroom` | silent | `Section grade passback failed`; `Section grades saved in Classroom but not returned` |
| `queueReleasedAssessmentGrades` | silent, or `Queued released assessment grade passback for …` | any error |
| `shadowAssignmentKeys` | **`Assignment answer-key shadow copy changed`** for the new lesson: look for it in last evening's part | `Assignment answer keys could not be stored in shadow` |
| `writeLessonRules` (new) | silent | `A lesson was given with its class's rules`: its switch must be off. STOP |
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

1. Does a teacher still see all their classes this morning?
2. Did a teacher or a student tell you of something missing, refused or changed? An average that moved: did that student finish a Recovery? Then it is as announced.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed; K2 present:
Labelled again: collections, records:     Still without a district, by collection:
Readiness before, lines not READY:        Lines 6, 12, 19 before / after:
Settings copied again: which, or all equal:
My yeses, word for word, and their times:
Release: start, end UTC, last line:       Finish or resume needed (which, how often):
--whats-live rows:                        verify:deployed-build exit:        Jobs the same:
Made-up class, rows 1 to 11 and 3b:       The four collections' labels in the console:
Evening log: refused / 403 / errors / served without a label:
Morning: runs, job by job, with the answer:
Morning: each bold word found (yes/no):   Refused / 403 / warnings and errors / served:
By hand 1 / 2:                            Report files' names:
When may the next start, 1 to 6:          Did one follow the same day (which, when):
Every STOP or surprise, word for word:
```

Leave out names, project ids and addresses. `R2 check` is removed on the integrator's word, in this order: the Classroom post; both students (`Permanently delete`); the lesson, which is refused while a student has work on it; then the class, which is refused while it has students. These stay: its class code (refused once the class is gone), the course's mapping, and lines in the admin audit log. The TEST course is mine to delete in Google. Owed later: every student and class counted in lines 12 and 19, or served without a label, put right before a second district is made; the settings compared once more, right before `readDistrictSettings` goes on. Next is R3, on another day and another yes.
