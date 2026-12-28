# R4, the lists ask by district, with the same-day count: the prompt for the owner's terminal

**Filled in on 28 December**, after R4 was merged. The integrator gives it to the owner.

**For the integrator: R4 is merged only when it is about to be released, on the same day.** From the merge on, every release from `main` turns it on, also one that is made for something else, and then without this page's count.
**This page is not a yes.** It labels and counts four kinds of records, releases R4 the same day, and counts again. Each writing step has its own typed yes. Not run by anybody yet.

It comes after R3 with both its parts, the same day if that page allows it, and before the first settings release and the switch of the two-district rules, which are live since R3 and switched off. **R4 must be live before any second district is made active.**

## For the owner: what changes

- Seven lists (all lessons, all classes, all students, students' controls) now ask only for records with your district's label.
- With every record labelled, nobody sees a difference.
- **A record without the label drops out of the list, with no error and no message.** Nothing is deleted; it comes back when it is labelled and the page is loaded again. This is why it is counted on the same day, straight before, and why one record left stops the release.
- If a student's list cannot be read, they now read your sentence: "We couldn't load your work. Check your connection and try again. If it keeps happening, tell your teacher."

**How it shows if something was missed:** a teacher misses a lesson or a class though its students are on the roster; a whole class misses a lesson; in Administration a student is on the sign-in list and missing elsewhere.

**What to answer then:** "Is a class, a lesson or a student missing since the update? Nothing is deleted. Tell us which one, and reload the page after we write back."

## What the integrator fills in

| | |
|---|---|
| Live before it | `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`: website, rules and functions |
| The commit to release | `37c44e455586319b06a3860d5af0a19aafadc1e7`, merged today |
| Its tree | starts `d2ba6e58b6b9`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull requests since R3 | `1027` |
| Functions, rules, index | nothing changes: 287 functions, every definition the same; the same rules and index file. **The terminal compares them on the day** (step 4) |
| What is sent | nothing changed → `hosting` alone. Anything changed → `indexes,functions,path-admin,rules,hosting`, about two and a half hours; the count of step 5 is still the last thing before it |
| The two indexes | on `main` since an earlier release: `assignments` (`assignedClassIds`, `district`) and `studentAssignmentOverrides` (`classId`, `district`) |
| First load, before and after (the lane's measure) | student 650.9 KB, then 651.1 KB; teacher 768.7 KB, then 768.9 KB. Within the budget |
| The owner's yes | Q654 (the merge was Q653) |

Measured on 27 December on R4's commit `6506abec7588` (tree `2e2e6b2ad5ee7a64b4d322e1876a5a0230560c3a`) against R3's, `6a4b21a32cb2`. Its last commit `ed4c212c7b93` (tree `d2ba6e58b6b98e6b853253a1eb6290dd3292d615`) adds one page of the plan and one test, no program file; compared again on 28 December. The lane's own full test run on R4: 24,961 tests, none failed; its audit: take.

## What was tried, and what was not

Tried: on that commit, the switches, the functions' definitions, and on the test emulators with made-up records the readiness report, the labels and the report after them; the four counts at zero (`4`) and with one record left (`3`), on the tree of R2; the index check on made-up answers (ready, being built, missing). Another lane read R4's code: take.

Not tried: the release tool, not even its plan, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **The made-up class `R2 check` and its two students stay until the rules' switch is on.** Nobody deletes, empties or moves them: the switch's tool refuses while there is no student account at all. No real students are loaded before the integrator says so.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: the switch of the two-district rules, a second district, the My Math Path publish, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# The day of the release

**R4's merge and steps 1 to 7 on one day.** If the day ends before step 6, the count is worth nothing tomorrow: begin again at **step 1**, all of it, with new lists to compare with. (`mkdir` then says `File exists`: that is fine on such a second day, and only then. `names.sh` stays as it is.) If labels were made, step 3's "Labelling a second time" comes before new ones. **And tell the integrator at once:** `main` then holds R4 without its release, and nobody may release anything else from `main` until R4 is out by this page or taken back.

## 1. Look (reads only)

Ask me to confirm, and wait: R3's page says yes to all its five points; **no class is running until step 6 is done**; nobody merges to `main`, and the integrator merged R4 today for this release.

```
mkdir -m 700 ~/mathmaster-r4
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-r4/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-r4"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='87c8d9fbd69a7d35b280eb47a101fd0fc2474d13'
export NEW='37c44e455586319b06a3860d5af0a19aafadc1e7'
export FUNCS='87c8d9fbd69a7d35b280eb47a101fd0fc2474d13'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-r4/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-r4/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-r4/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-r4/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-r4/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-r4/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-r4/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-r4/names.sh && npx firebase login:list
. ~/mathmaster-r4/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r4/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `d2ba6e58b6b9`; the log shows exactly `1027`. **Four** switches of the first list `true` (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`), five `false`. In the second list `BROWSER_CARRIES_DISTRICT` and **`QUERIES_ASK_BY_DISTRICT`** are `true`, `OWN_SETTINGS` is `off`, the other three `false`. Hosting runs `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`, Functions the same. 17 jobs, all `ENABLED`. **STOP on any difference.**

**The two indexes must be READY before the website goes out:**

```
. ~/mathmaster-r4/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-r4/names.sh && node -e 'const d=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/indexes.json","utf8"));for(const [g,a] of [["assignments","assignedClassIds"],["studentAssignmentOverrides","classId"]]){const h=d.filter((i)=>i.name.includes("/collectionGroups/"+g+"/")&&i.fields.filter((x)=>x.fieldPath!=="__name__").map((x)=>x.fieldPath).join()===a+",district");console.log(g,h.length?h.map((i)=>i.state).join():"MISSING")}'
```

Expect `assignments READY` and `studentAssignmentOverrides READY`. **STOP on anything else** (`CREATING`, `NEEDS_REPAIR`, `MISSING`): without them the list a student's sign-in reads fails, and students cannot start. `CREATING` means it is still being built: look again every ten minutes. For the other two the integrator decides.

**What there is today, to compare with.** I write down, as a teacher: how many classes, how many lessons in Assignments. As the main administrator: how many students. In the private window, made-up student one: which lessons.

## 2. Count (reads only)

```
. ~/mathmaster-r4/names.sh && for N in classes studentAssignmentOverrides assignments grades; do node scripts/backfill-district.mjs --count --project "$LIVE" --collection "$N" --district "$DISTRICT" ; done | tee "$NOTES/count-1.txt"
. ~/mathmaster-r4/names.sh && grep -c ' already carry the district, 0 carry none, 0 carry another district' "$NOTES/count-1.txt"
```

**STOP if a line says anything but `0 carry another district`.** The second prints `4`: nothing to label, go to step 4. Fewer: step 3.

## 3. Label what is left (this writes, on its own yes)

Put the names of those with a number before `carry none` in `labels.txt`, `assignments` and `grades` last. Show me how many of each, ask for my full name, and wait until I type exactly:

`yes, label these <number of lines in labels.txt> collections before R4`

`labels.sh` is R3's own: `. ~/mathmaster-r4/names.sh && cp ~/mathmaster-r3/labels.sh "$NOTES/"`. It has `--browser-carries-district` in it: `grep -c browser-carries-district "$NOTES/labels.sh"` prints `1`. STOP otherwise.

```
. ~/mathmaster-r4/names.sh && tmux new-session -d -s labels4
tmux send-keys -t labels4 '. ~/mathmaster-r4/names.sh && cd "$NOTES" && bash labels.sh "$LIVE" "MY FULL NAME"' Enter
```

It ends `ALL LABELLED: … collections`. STOP on `STOP at …`.

**Labelling a second time.** `labels.sh` and the count refuse to write over an earlier run. When the first run has ended, move it aside; nothing is deleted:

```
. ~/mathmaster-r4/names.sh && cd "$NOTES" && RUN="earlier-$(date +%s)" && mkdir "$RUN" && find . -maxdepth 1 '(' -name 'label-*' -o -name 'labels-before.*' -o -name labels.log -o -name labels.txt -o -name all.txt -o -name left.txt -o -name last-count.txt ')' -exec mv '{}' "$RUN"/ ';' ; ls "$NOTES"
tmux kill-session -t labels4
```

`labels.sh` must still be there. ("No such session" is fine.)

## 4. The plan (reads only)

```
. ~/mathmaster-r4/names.sh && git diff --stat "$FUNCS" HEAD -- functions functions-path-admin
. ~/mathmaster-r4/names.sh && git diff --stat "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-r4/names.sh && node scripts/release-firebase.mjs --since "$FUNCS" | tee "$NOTES/targets.txt" | grep ' because '
```

`FUNCS` is the commit the live functions run. **The difference on this day decides, not a note:**

- The first two print **nothing**, and the last has no line that starts with `functions` → only the website goes:

```
. ~/mathmaster-r4/names.sh && echo 'hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

- **Anything else** → the tool's full order, about two and a half hours:

```
. ~/mathmaster-r4/names.sh && echo 'indexes,functions,path-admin,rules,hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

STOP if any of them names `database`. If the plan could not be made, STOP: do not guess.

**If the second command above showed that the rules or the index changed, STOP here:** the integrator reads the difference first. Otherwise the plan:

```
. ~/mathmaster-r4/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-r4/names.sh && node scripts/release-firebase.mjs --only "$(cat "$NOTES/parts.txt")" | tee "$NOTES/plan.txt"
```

Expect: `Provenance OK`, exit 0. The steps are the parts of `parts.txt`, `hosting` last. `Plan only.`

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

## 5. The count that decides, and my yes

**The two index commands of step 1 once more: READY twice, or STOP.**

**From here until step 6 is done nobody saves anything in the app.**

```
. ~/mathmaster-r4/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/count-time.txt"
. ~/mathmaster-r4/names.sh && for N in classes studentAssignmentOverrides assignments grades; do node scripts/backfill-district.mjs --count --project "$LIVE" --collection "$N" --district "$DISTRICT" ; done | tee "$NOTES/count-2.txt"
. ~/mathmaster-r4/names.sh && grep -c ' already carry the district, 0 carry none, 0 carry another district' "$NOTES/count-2.txt"
. ~/mathmaster-r4/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; grep -E '^[A-Z ]+ +(1|3|6|7)\.' "$NOTES/ready-before.txt" | grep -v '^READY'
```

**The third prints `4`. ONE RECORD LEFT IN ANY OF THE FOUR: STOP. No release today** until it is labelled and this step is done again. The last shows no line 1, 3 or 6 of the four, and line 7 not enforced.

STOP here. Tell me the four numbers, the commit and the time. Then, within 30 minutes of `count-time.txt`, I type exactly:

`yes, release R4 (Q654), all four counts at zero: <what parts.txt says>`

Later than 30 minutes: count again first.

## 6. The release, and the count straight after

```
. ~/mathmaster-r4/names.sh && tmux new-session -d -s release4 -c "$CHECKOUT" && tmux pipe-pane -t release4 "cat >> $NOTES/release.log"
. ~/mathmaster-r4/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release4 '. ~/mathmaster-r4/names.sh && node scripts/release-firebase.mjs --execute --only "$(cat "$NOTES/parts.txt")"' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-r4/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-r4/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-r4/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-r4/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting the new commit, `= local HEAD`; Functions the new commit if they were sent, else as before; exit 0; `JOBS SAME`. **If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `indexes,functions,path-admin,rules,hosting`: for the rules `rules,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions and rules.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

**At once:**

```
. ~/mathmaster-r4/names.sh && for N in classes studentAssignmentOverrides assignments grades; do node scripts/backfill-district.mjs --count --project "$LIVE" --collection "$N" --district "$DISTRICT" ; done | tee "$NOTES/count-3.txt"
. ~/mathmaster-r4/names.sh && grep -c ' already carry the district, 0 carry none, 0 carry another district' "$NOTES/count-3.txt"
```

`4`, or: a tab from before R3 still saved. Then move the first run aside, and do step 3 once more, with a new yes. That brings the record back.

## 7. The same lists as before

I load the site again, and compare with step 1: as a teacher the same classes and the same lessons; as the administrator the same number of students; made-up student one the same lessons; student one's My Math Path opens. I make a lesson for `R2 check`: it is in my list, and student one sees it.

**STOP if anything is missing, or if anybody reads "We couldn't load your work".** Write down who and what. Then step 2's count for that kind: not zero → label, load again. Zero → the integrator.

**The way back:** on a new yes, a release of the website of `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13` through the integrator. The lists then ask as before, at once. Labels stay.

## 8. The next day, and every day people use it, until the rules' switch is on

```
. ~/mathmaster-r4/names.sh && for N in classes studentAssignmentOverrides assignments grades; do node scripts/backfill-district.mjs --count --project "$LIVE" --collection "$N" --district "$DISTRICT" ; done
```

Not zero → move the last run aside, and do step 3 the same day, on a new yes. Tell the integrator each time: something still saves without a label.

## When may the next step (the first settings release) start?

Show me the list, each with yes or no:

1. The release is complete, and the count straight after is `4`.
2. Step 7: nothing is missing, for all of us.
3. `. ~/mathmaster-r4/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"`, at least one hour after this release's end, shows no refusal and no error with words.
4. Nobody asked for something missing.
5. The integrator has filled in the next page and said it is ready.

The same day, when all five say yes. After the settings release comes the switch of the two-district rules, on its own page; that page labels and counts everything once more in the hour before it.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed; both indexes READY:
Counts 1, 2, 3 of the four, with times:   Labelled again: collections, records:
My yeses, word for word, and their times: Release: start, end UTC, last line:
Lists before / after (numbers only):      Next day's count:
When may the next start, 1 to 5:          Report files' names:
```
