# R3, the browser writes the district, its rules first: the prompt for the owner's terminal

> **SKELETON, not a page to paste.** Written on 27 December from the R3 and R4 lane's tree of 27 December (R3's step alone: commit `66195a8fe`, on R2's final commit). Every `<…>` is a blank. A line that starts with **CHECK** is for the integrator or this lane when the commit has its name; it goes out before the owner sees the page. The lines that say STOP stay.
>
> **Tried on 27 December**, on the test emulators with made-up records: the count, the label script with its new word over four of the nine kinds, and the readiness report after it, on the tree R2 will have. **Not tried:** the release steps, and anything against the real project. The step orders are read out of the release tool's code.

**This page is not a yes.** Part one releases R3. Part two, at least an hour later, labels what could not be labelled before. Each has its own typed yes. Not run by anybody yet.

It comes after R2 and after the marks on the existing sign-ins (`CLAIMS-BACKFILL-PROMPT.md`), the same day if that page allows it, and before R4.

## For the owner: what changes

- Until now only the server labels a record with the district. From R3 on a teacher's or student's browser labels what it saves itself: a lesson, a draft, a preference, a question.
- Nobody sees anything. If the label is missing or cannot be read, the save goes through without it, as today.
- **The rules go out before the website**, in the same run. They accept one thing more: a save over a record whose label is empty. With the old rules those saves would be refused.
- After it, the nine kinds of records that had to wait get their labels too.

## What the integrator fills in

| | |
|---|---|
| Live before it | `<R2_COMMIT>` |
| R3's commit and tree | `<R3_COMMIT>`, `<R3_TREE>` |
| Pull requests since R2, in order | `<R3_PULL_REQUESTS>` (without 880 and 840) |
| Functions | expected: none added, removed or changed. The lane's tree of 27 December changes no file under `functions/`. **CHECK** on R3's commit: `git diff --stat <R2_COMMIT> <R3_COMMIT> -- functions functions-path-admin` prints nothing |
| What is sent | `rules,hosting`, in that order. The functions that run already are the same, so they are not sent again. **CHECK:** if anything else was merged that changes functions, this becomes `functions,rules,hosting` and two hours longer |
| Rules | one condition in `browserDistrictKeyAllowed`: `stored == null` becomes `stored == null` or `stored == ''`. Nothing else but comments |
| Index | none |
| First load | the lane measured, on the build before R2, at most 0.5 KB more for a student and for a teacher. **CHECK:** before `<…>`, after `<…>` |
| The owner's yes | R3 has no G number yet: `<NUMBER>` |

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: R4, the rules that enforce the district and their switch, the My Math Path publish, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: the release

## 1. Look (reads only)

Ask me to confirm, and wait: the marks' page says yes to all its five points; no class is running and no Live Challenge round is open; nobody merges to `main` until part one is done.

```
mkdir -m 700 ~/mathmaster-r3
command -v gcloud ; command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for each, Node 22, and **nothing** from `env`. Write `~/mathmaster-r3/names.sh`; GCLOUD_DIR is the folder of the path `gcloud` printed. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r3"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='<R2_COMMIT>'
export NEW='<R3_COMMIT>'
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
. ~/mathmaster-r3/names.sh && git log --format='%s' "$OLD..HEAD" | grep -E '#(880|840)([^0-9]|$)'
. ~/mathmaster-r3/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r3/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r3/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r3/names.sh && npx firebase login:list
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r3/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `<R3_TREE>`; the log shows exactly `<R3_PULL_REQUESTS>`, and the last log prints **nothing**: no 880, no 840. **Four** switches of the first list `true` (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`), five `false`. In the second list **`BROWSER_CARRIES_DISTRICT = true`** and the other four `false`. Hosting and Functions both run `<R2_COMMIT>`. 17 jobs, all `ENABLED`. **STOP on any difference.**

```
. ~/mathmaster-r3/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; grep -vE '^READY +3\.' "$NOTES/ready-before.txt"
```

Lines 1, 2, 6 (both) and 8 are READY. **Line 7: the rules' flag must not be enforced. STOP if it is.** Line 3 is NOT READY only for the nine, with the words `without a district`. STOP on `whose district is no text`, `naming a district that has no record`, or another collection than the nine.

## 2. The plan, and my yes (reads only)

```
. ~/mathmaster-r3/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-r3/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
. ~/mathmaster-r3/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-r3/names.sh && git diff --stat "$OLD" HEAD -- functions functions-path-admin firestore.indexes.json database.rules.json
. ~/mathmaster-r3/names.sh && git diff "$OLD" HEAD -- firestore.rules
. ~/mathmaster-r3/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --only rules,hosting | tee "$NOTES/plan.txt"
```

("No such file" from the first two is fine.) Expect:

- `Every function's definition is identical.`, and the first `git diff` prints **nothing**. **STOP otherwise**: then the functions must go too, and the integrator writes this page anew.
- The rules' difference is comments and **one** changed line: it had `stored == null || stored == written`, and now has `stored == ''` between them. STOP on any other changed line.
- `Provenance OK`, exit 0. Two steps: `firestore:rules`, **then** `hosting`. `Plan only.` STOP on another order or part. (The lines with `because` name what changed, not what is sent.)

STOP here. Tell me the commit, the pull requests, the one rule line in plain words, and the time. Then wait until I type exactly:

`yes, release R3 (<NUMBER>): rules, then website`

## 3. The release (this changes the live site)

```
. ~/mathmaster-r3/names.sh && tmux new-session -d -s release3 -c "$CHECKOUT" && tmux pipe-pane -t release3 "cat >> $NOTES/release.log"
. ~/mathmaster-r3/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release3 '. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --execute --only rules,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts, and `Live site started cleanly.` or `Live-site check skipped: …` (then the private window below is that check). **STOP on `Live site did NOT start cleanly`.** Then:

```
. ~/mathmaster-r3/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r3/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r3/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r3/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting the new commit, `= local HEAD`; **Functions still `<R2_COMMIT>`, `≠ local HEAD`: right here**; exit 0; `JOBS SAME`.

**If it stops part-way:**

- The rules failed: the website was not sent. STOP and show me. After my word, once: the same command again.
- The website failed: the new rules are out and serve the old website as before. STOP and show me. After my word, once: `node scripts/release-firebase.mjs --execute --only hosting`.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. The integrator decides.

## 4. The made-up class (`R2 check`, still there)

Load the site again first. Every open tab keeps the old website until it is loaded again.

| | What I do | What I should see |
|---|---|---|
| 1 | As the teacher I make a small lesson for `R2 check`, save it, change its name and save again | Both saves go through |
| 2 | I change a preference of mine (how lessons are grouped on the Google Classroom page, or what the integrator names: `<PREFERENCE>`) | It stays after loading the page again |
| 3 | Student one, by PIN: answers one question and submits it; types on another and waits until it is saved | Feedback; the typed work is there after loading again |
| 4 | Student two, by Google: leaves a question for the teacher; I answer it | It arrives, and the answer too |
| 5 | I open an old lesson, one from before December, and save it without a change | The save goes through |

Then in the Firebase console, `district` = `tx-desoto` on: `assignments`, the new lesson; `teacherPreferences`, mine; `studentResponseCheckpoints` or `studentWorkspaceDrafts`, student one's (`<WHICH>`); `askTeacherQuestions`, the new question.

**STOP if a save is refused** (`could not be saved`, `Missing or insufficient permissions`): write the words, who, and what they saved. **STOP if a record has no `district`** after a second try with the page loaded again.

**The way back:** a refused save → on a new yes a release of the website of `<R2_COMMIT>` through the integrator. The rules stay: they accept both. Labels stay.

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
