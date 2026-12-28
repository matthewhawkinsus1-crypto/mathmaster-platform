# R3, the browser writes the district, its rules first: the prompt for the owner's terminal

**It is not ready to paste.** The integrator fills in every `<…>` below once it is merged, and says so. Until then nothing here can run: `names.sh` refuses a blank.
**This page is not a yes.** Part one releases R3. Part two, at least an hour later, labels what could not be labelled before. Each has its own typed yes. Not run by anybody yet.

It comes after R2 and after the marks on the existing sign-ins (`CLAIMS-BACKFILL-PROMPT.md`), the same day if that page allows it, and before R4.

## For the owner: what changes

- Until now only the server labels a record with the district. From R3 on a teacher's or student's browser labels what it saves itself: a lesson, a draft, a preference, a question.
- Nobody sees anything. If the label is missing or cannot be read, the save goes through without it, as today.
- **The rules go out before the website**, in the same run. **They are the rules that can keep two districts apart, switched off.** Switched off they let everybody do what they do today. Their switch is a later page with its own yes.
- They accept one thing the old rules refuse: a labelled save over a record whose label is empty.
- After it, the nine kinds of records that had to wait get their labels too.

## What the integrator fills in

| | |
|---|---|
| Live before it | `e621c17f0d0d38ef8997d5f501265dc174d9cd1d` |
| The commit to release | `<R3_COMMIT>` |
| Its tree | starts `e852b17dc3d2`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests since R2, in order | `<R3_PULL_REQUESTS>` (880 is in it: the two-district rules) |
| Functions | 287 live, 287 now. None added, none removed, every definition the same. Two files they read are changed (`functions/lib/sharedSettings.js`, `functions/shared/sharedSettingsDocs.mjs`), so they are sent |
| What is sent | `indexes,functions,path-admin,rules,hosting`, the tool's full order, about two and a half hours. **The rules go before the website, always.** The terminal still compares on the day (step 2) |
| Rules | the two-district rules (880 is in it), 181,685 bytes instead of 163,550, sha256 `e67c1326fb397a8ecfd9142b15b933bb900f4733ac5b83b62427cc3c47249c93` |
| New switch | `OWN_SETTINGS`, `off` |
| Index | none |
| First load, before and after (the lane's measure) | student 650.4 KB, then 650.9 KB; teacher 768.1 KB, then 768.7 KB. Within the budget |
| The owner's yes | R3 has no G number yet: `<NUMBER>` |

Measured on 27 December on R3's commit `6a4b21a32cb2` (tree `e852b17dc3d27473c869d4f729ff32cd2c1c11e5`: R2, the seven, the promoted rules and R3) against `54ecf00dc`, which has the tree of R2's release. **CHECK, the integrator:** the lane's full suites on it are green.

## What was tried, and what was not

Tried on that commit: the switches and the functions' definitions; and on the test emulators, with made-up records in all nine kinds and two others, the readiness report, the count, `labels.sh` with its new word, the report after it, and the two wrong labels that must stop it. Another lane read R3's code: take. It found that only one thing could make R3 refuse a save that goes through today: a record whose label is wrong (step 1).

Not tried: the release tool, not even its plan (the step order is read out of its code), and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: R4, **the switch of the two-district rules**, `OWN_SETTINGS`, the My Math Path publish, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: the release

## 1. Look (reads only)

Ask me to confirm, and wait: the marks' page says yes to all its five points; no class is running and no Live Challenge round is open; nobody merges to `main` until part one is done.

```
mkdir -m 700 ~/mathmaster-r3
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r3/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r3"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='e621c17f0d0d38ef8997d5f501265dc174d9cd1d'
export NEW='<R3_COMMIT>'
export FUNCS='e621c17f0d0d38ef8997d5f501265dc174d9cd1d'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r3/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r3/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r3/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r3/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r3/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r3/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r3/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r3/names.sh && npx firebase login:list
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r3/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `e852b17dc3d2`; the log shows exactly `<R3_PULL_REQUESTS>`. **Four** switches of the first list `true` (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`), five `false`. In the second list **`BROWSER_CARRIES_DISTRICT = true`**, `OWN_SETTINGS` is `off`, and the other four are `false`. Hosting and Functions both run `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`. 17 jobs, all `ENABLED`. **STOP on any difference.**

```
. ~/mathmaster-r3/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-before.txt"
```

Lines 1, 2, 6 (both) and 8 are READY. Line 4 is NOTED or NOT READY: that is right here, nothing reads the copies yet. **Line 7: `platformFlags/districtTenancy does not exist`, or it is not enforced. STOP if it is enforced: these rules would then start to separate the moment they go out.**

Line 3 may be NOT READY, with the words `without a district` (perhaps `(… with the field empty)`), for the nine that wait for R3, and for eight that browsers write and that got new records since R2's labels: `assignments`, `assignmentAuthoringDrafts`, `modelingLabDefinitions`, `assignmentReviewScreenshots`, `parentContactLogs`, `studentSupportEvents`, `pathHistory`, `liveSpotlightRequests`. STOP on any other collection.

**No wrong label, on the day itself.** From R3 on a save over a record with a wrong label is refused. These are the only saves R3 could stop:

```
. ~/mathmaster-r3/names.sh && grep -E '^[A-Z ]+ +3\..*(whose district is no text|naming a district that has no record|whose record is not active)' "$NOTES/ready-before.txt" ; echo "looked"
```

**It must print only `looked`. STOP on any line above it:** the integrator corrects that record first.

## 2. The plan, and my yes (reads only)

**a. What changed, and so what is sent.**

```
. ~/mathmaster-r3/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r3/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
```

("No such file" is fine.)

```
. ~/mathmaster-r3/names.sh && git diff --stat "$FUNCS" HEAD -- functions functions-path-admin
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --since "$FUNCS" | tee "$NOTES/targets.txt" | grep ' because '
```

`FUNCS` is the commit the live functions run. **The difference on this day decides, not a note:**

- The first prints **nothing**, and the last has no line that starts with `functions` → only the rules and the website go, the rules first:

```
. ~/mathmaster-r3/names.sh && echo 'rules,hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

- **Anything else** → the tool's full order, about two and a half hours:

```
. ~/mathmaster-r3/names.sh && echo 'indexes,functions,path-admin,rules,hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

STOP if any of them names `database`. If the plan could not be made, STOP: do not guess.

**b. The rules, and the plan.**

```
. ~/mathmaster-r3/names.sh && node scripts/functions-manifest.mjs --compare "$FUNCS"
. ~/mathmaster-r3/names.sh && git diff --stat "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r3/names.sh && grep -c 'function districtEnforced()' firestore.rules ; shasum -a 256 firestore.rules
. ~/mathmaster-r3/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --only "$(cat "$NOTES/parts.txt")" | tee "$NOTES/plan.txt"
```

Expect: `Every function's definition is identical.`; only `firestore.rules` in the `git diff`; `1`, and the sha256 `e67c1326fb39…` of the table; `Provenance OK`, exit 0. `parts.txt` holds the full order. The steps are the parts of `parts.txt` in that order, **`firestore:rules` before `hosting`**, and the plan ends `Plan only.` STOP on any difference.

STOP here. Tell me the commit, the pull requests, what is sent and why, about how long, and the time. Then wait until I type exactly:

`yes, release R3 (<NUMBER>) with the two-district rules switched off: <what parts.txt says>`

## 3. The release (this changes the live site)

```
. ~/mathmaster-r3/names.sh && tmux new-session -d -s release3 -c "$CHECKOUT" && tmux pipe-pane -t release3 "cat >> $NOTES/release.log"
. ~/mathmaster-r3/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release3 '. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --execute --only "$(cat "$NOTES/parts.txt")"' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r3/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r3/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r3/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting the new commit, `= local HEAD`; exit 0; `JOBS SAME`. Functions: the new commit too if they were sent, with `Functions verified` and `Browser access verified` above; **otherwise still `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, `≠ local HEAD`, which is right then**.

**Are these the rules that are live?** No command shows it. I open the Firebase console, Firestore, Rules: the newest version is from the time of this release, and a search finds `function districtEnforced()`. STOP if not.

**If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `indexes,functions,path-admin,rules,hosting`: for the rules `rules,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions and rules.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. The integrator decides.

## 4. The made-up class (`R2 check`, still there)

Load the site again first. Every open tab keeps the old website until it is loaded again.

| | What I do | What I should see |
|---|---|---|
| 1 | As the teacher I make a small lesson for `R2 check`, save it, change its name and save again | Both saves go through |
| 2 | I change a preference of mine (on the Google Classroom page, with a lesson chosen, the box `Name Classroom topics`) | It stays after loading the page again |
| 3 | Student one, by PIN: answers one question and submits it; types on another and waits until it is saved | Feedback; the typed work is there after loading again |
| 4 | Student two, by Google: leaves a question for the teacher; I answer it | It arrives, and the answer too |
| 5 | I open an old lesson, one from before December, and save it without a change | The save goes through |

Then in the Firebase console, `district` = `tx-desoto` on: `assignments`, the new lesson; `teacherPreferences`, mine; `studentWorkspaceDrafts`, the one whose name starts with student one's ID; `askTeacherQuestions`, the new question.

**STOP if a save is refused** (`could not be saved`, `Missing or insufficient permissions`): write the words, who, and what they saved. **STOP if a record has no `district`** after a second try with the page loaded again.

**The way back:** a refused save → tell the integrator at once, with the name of the record: a wrong label on it can be corrected without a release. Otherwise, on a new yes, the integrator prepares a release with the browser's label off, or with the rules before these, whichever refused; it goes through `main` and its checks. Labels stay.

# Part two: the nine that waited (this writes)

**Not before one hour after the release ended.** By then a tab that was loaded again saves with the label. Ask me to confirm that no class is running and that I asked the teachers to load the site again. A tab from before writes without a label, and a record it saves loses it.

## 5. Count, and my yes

```
. ~/mathmaster-r3/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-before.json" > "$NOTES/labels-before.txt"
. ~/mathmaster-r3/names.sh && grep -vE ", 0 another district's$" "$NOTES/labels-before.txt"
. ~/mathmaster-r3/names.sh && cd "$NOTES" && grep -E ' records, [1-9][0-9]* without' labels-before.txt | tee left.txt | awk '{print $1}' | grep -vx authThrottle > all.txt
. ~/mathmaster-r3/names.sh && cd "$NOTES" && { grep -vxE 'assignments|grades' all.txt ; grep -xE 'assignments|grades' all.txt ; } > labels.txt ; cat left.txt
```

The second shows only the heading and the closing lines. **STOP if it shows a collection.** The nine are `askTeacherQuestions`, `assignmentQuestionReviews`, `helpAcknowledgements`, `liveSpotlightFrames`, `presence`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, `teacherPreferences`, `walkthroughSessions`. Others may be there with a few records that old tabs made since R2.

STOP here, show me the list with its numbers, ask for my full name, and wait until I type exactly:

`yes, label these <number of lines in labels.txt> collections, the nine among them`

## 6. Label

Write `labels.sh` in the notes folder. **It is not the same as before:** its writing line has `--browser-carries-district`, which says that R3 is live. Never use it before R3 is.

```
# bash labels.sh PROJECT "FULL NAME"   : one collection after another, from labels.txt. Stops at the first surprise.
P="$1"; WHO="$2"; HERE="$PWD"; cd "${CHECKOUT:?}" && cd "$HERE" || exit 1
[ -n "$P" ] && [ -n "$WHO" ] && [ -s labels.txt ] || { echo "STOP: project, name or labels.txt is missing"; exit 1; }
[ ! -e labels.log ] || { echo "STOP: labels.log is there already"; exit 1; }
tool() { ( cd "$CHECKOUT" && node scripts/backfill-district.mjs "$@" ) ; }
while read -r N; do
  echo "== $N"; date -u
  tool --count --project "$P" --collection "$N" --district tx-desoto < /dev/null || { echo "STOP at $N: the count before"; exit 1; }
  tool --execute --project "$P" --confirm-project "$P" --district tx-desoto --collection "$N" --operator "$WHO" --out "$HERE/label-$N" --browser-carries-district --i-understand-this-writes < /dev/null || { echo "STOP at $N: not COMPLETE"; exit 1; }
  tool --count --project "$P" --collection "$N" --district tx-desoto < /dev/null | tee last-count.txt
  grep -q ' already carry the district, 0 carry none, 0 carry another district' last-count.txt || { echo "STOP at $N: some are left"; exit 1; }
done < labels.txt > labels.log 2>&1
echo "ALL LABELLED: $(wc -l < labels.txt) collections" >> labels.log
```

```
. ~/mathmaster-r3/names.sh && tmux new-session -d -s labels3
tmux send-keys -t labels3 '. ~/mathmaster-r3/names.sh && cd "$NOTES" && bash labels.sh "$LIVE" "MY FULL NAME"' Enter
```

It is finished when `labels.log` ends `ALL LABELLED: … collections`, the number of my yes. If it says `STOP at …`: STOP, and show me the last 20 lines. `some are left` at `presence` or a draft means an old tab saved in that minute: the integrator says when to go on.

**Labelling a second time.** `labels.sh` and the count refuse to write over an earlier run. When the first run has ended, move it aside; nothing is deleted:

```
. ~/mathmaster-r3/names.sh && cd "$NOTES" && RUN="earlier-$(date +%s)" && mkdir "$RUN" && find . -maxdepth 1 '(' -name 'label-*' -o -name 'labels-before.*' -o -name labels.log -o -name labels.txt -o -name all.txt -o -name left.txt -o -name last-count.txt ')' -exec mv '{}' "$RUN"/ ';' ; ls "$NOTES"
tmux kill-session -t labels3
```

`labels.sh` must still be there. ("No such session" is fine.)

```
. ~/mathmaster-r3/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-after.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-after.txt"
```

Expect no line 3 at all (`authThrottle` is not counted there), and all else as before.

## When may the next release (R4) start?

The same day, when all of these are true. Show me the list, each with yes or no:

1. The release is complete, and the made-up class passed: five rows, and the four labels.
2. `ALL LABELLED`, and line 3 is READY for every collection. **For `classes`, `assignments`, `grades` and `studentAssignmentOverrides` there is no exception.**
3. `night.sh` from R2's page, run from this release's end over at least one hour, shows no refusal and no error with words: `. ~/mathmaster-r3/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`
4. No person told me that something could not be saved.
5. The integrator has filled in R4's page and said it is ready.

**R4's own count is made again on the day of R4.** Today's does not do for tomorrow. The morning part of R2's page is still done tomorrow, once, for everything that went out.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
My yeses, word for word, and their times: The one rule line, as printed:
Release: start, end UTC, last line:       --whats-live rows:
Made-up class, rows 1 to 5:               The four labels in the console:
Labelled: collections, records:           Line 3 before / after:
When may the next start, 1 to 5:          Report files' names:
```
