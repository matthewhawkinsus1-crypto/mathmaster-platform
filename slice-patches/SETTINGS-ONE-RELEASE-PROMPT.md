# The first settings release, each save goes to both places: the prompt for the owner's terminal

**It is not ready to paste.** The integrator fills in every `<…>` below once it is merged, and says so. Until then nothing here can run: `names.sh` refuses a blank.

**This page is not a yes.** Part one releases the website. Part two copies the settings once more and proves that both places stay the same. Each writing step has its own typed yes. Not run by anybody yet.

It comes after R4 and before the switch of the two-district rules.

## For the owner: what changes

- Seven settings are shared by the whole platform today: the bell schedule, course levels, assignment folders, marking periods, pacing, weekly goals and skill overrides. Your district has its own copy of them, but only this tool ever fills it.
- From now on a teacher's save goes to **both places in one step, both or neither.** Everybody still reads the shared one.
- **A page that a teacher opened before this release still saves to the shared one alone.** So every teacher reloads once. No tool can see who has not; I ask each of them.
- One new message, in your words, only if the settings cannot be read: "Your school's settings could not be read".
- The second settings release, much later and on its own page, lets everybody read the district's own copy. This page does not do that.

## What the integrator fills in

| | |
|---|---|
| Live before it | website `37c44e455586319b06a3860d5af0a19aafadc1e7`, functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13` |
| The commit to release | `<SETTINGS1_COMMIT>` |
| Its tree | starts `5cfc0c4172da`. **Another tree means `main` holds something else: this page is measured again first** |
| Pull request since R4 | `1028` |
| Program files changed | one: `src/platform/district/ownSettingsSwitch.js` |
| Functions, rules, index | nothing changes: 287 functions, every definition the same. **The terminal compares them on the day** (step 2) |
| What is sent | nothing but the website changed → `hosting` alone |
| First load, before and after (the lane's measure) | student 651.1 KB, then 651.8 KB; teacher 766.9 KB, then 769.6 KB |
| The owner's yes | Q655 (merge, release and copy) |

Measured on 28 December on the rules lane's commit `f1d5170aca4b` (tree `a58eea2a5246`; its audit: take), against R4's program files. The commit to be merged, `a63acb8bf927`, adds two test files and nothing else (audit: take).

Tried on `f1d5170aca4b`, on the test emulators with made-up settings: every copy, compare and readiness command of part two, with a copy that was out of date, settings nobody had ever saved, a save to both places, and a save to the shared place alone. **Not tried:** the release tool, not even its plan, the walk in step 6 by a person, and anything against the real project.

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
- Not in this prompt, each its own yes: every other release, the second settings release, the switch of the two-district rules, a second district, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

# Part one: the website

## 1. Look (reads only)

Ask me to confirm, and wait: R4's page says yes to all its points; no class is running; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-settings1
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-settings1/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-settings1"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='37c44e455586319b06a3860d5af0a19aafadc1e7'
export NEW='<SETTINGS1_COMMIT>'
export FUNCS='87c8d9fbd69a7d35b280eb47a101fd0fc2474d13'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-settings1/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-settings1/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-settings1/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-settings1/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-settings1/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-settings1/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-settings1/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-settings1/names.sh && npx firebase login:list
. ~/mathmaster-settings1/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-settings1/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `5cfc0c4172da`; the log shows exactly `1028`. **Four** switches of the first list `true` (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`), five `false`. In the second list **`OWN_SETTINGS = 'saveBoth'`**, `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, the other three `false`. Hosting runs `37c44e455586319b06a3860d5af0a19aafadc1e7`, Functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`. 17 jobs, all `ENABLED`. **STOP on any difference.**

## 2. The plan, and my yes (reads only)

```
. ~/mathmaster-settings1/names.sh && git diff --stat "$FUNCS" HEAD -- functions functions-path-admin
. ~/mathmaster-settings1/names.sh && git diff --stat "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json
. ~/mathmaster-settings1/names.sh && node scripts/release-firebase.mjs --since "$FUNCS" | tee "$NOTES/targets.txt" | grep ' because '
```

`FUNCS` is the commit the live functions run. **The difference on this day decides, not a note:**

- The first two print **nothing**, and the last has no line that starts with `functions` → only the website goes:

```
. ~/mathmaster-settings1/names.sh && echo 'hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

- **Anything else** → the tool's full order, about two and a half hours:

```
. ~/mathmaster-settings1/names.sh && echo 'indexes,functions,path-admin,rules,hosting' > "$NOTES/parts.txt" ; cat "$NOTES/parts.txt"
```

STOP if any of them names `database`. If the plan could not be made, STOP: do not guess.

**If the second command showed that the rules or the index changed, STOP:** the integrator reads the difference first. Otherwise:

```
. ~/mathmaster-settings1/names.sh && git diff --stat "$OLD" HEAD -- src public index.html vite.config.js package.json
. ~/mathmaster-settings1/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-settings1/names.sh && node scripts/release-firebase.mjs --only "$(cat "$NOTES/parts.txt")" | tee "$NOTES/plan.txt"
```

Expect: one file, `src/platform/district/ownSettingsSwitch.js`; `Provenance OK`, exit 0; the steps are the parts of `parts.txt`, `hosting` last; `Plan only.` STOP on any difference.

**If it says `CI gate: FAILED` or `RUNNING`, or `Deploy refused`: STOP and tell the integrator, who puts it right. Never an override, whatever the tool prints.**

STOP here. Tell me the commit, the pull requests and the time. Then wait until I type exactly:

`yes, the first settings release (Q655): <what parts.txt says>`

## 3. The release (this changes the live site)

```
. ~/mathmaster-settings1/names.sh && tmux new-session -d -s settings1 -c "$CHECKOUT" && tmux pipe-pane -t settings1 "cat >> $NOTES/release.log"
. ~/mathmaster-settings1/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t settings1 '. ~/mathmaster-settings1/names.sh && node scripts/release-firebase.mjs --execute --only "$(cat "$NOTES/parts.txt")"' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts.

**My computer has no browser that the tool can use, so it cannot look at the live site itself. That is expected, not a fault:**

- `Live-site check skipped: … Playwright is not installed here.` → go on.
- `Live site did NOT start cleanly`, **and the lines under it speak only of a browser that is missing or cannot start** (`browserType.launch`, `Executable doesn't exist`, missing libraries) → go on too. The release itself is complete. Install nothing, and do not run the `Roll back Hosting` command it prints.
- Either way I look myself, at once: I open the site in a private window, and the sign-in screen must come.
- **STOP on `Live site did NOT start cleanly` with any other words, or if the sign-in screen does not come.**

Then:

```
. ~/mathmaster-settings1/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-settings1/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-settings1/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-settings1/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: Hosting the new commit, `= local HEAD`; Functions the new commit if they were sent, else as before; exit 0; `JOBS SAME`. **If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once, `node scripts/release-firebase.mjs --execute --only ` and the parts from the failed one on, in the order `indexes,functions,path-admin,rules,hosting`: for the rules `rules,hosting`, for the website `hosting`. The website goes last, so until then people have the old one, and it works with the new functions and rules.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused, because `main` moved or its CI gate is not green → STOP. The integrator decides. Never an override.

**The way back:** on a new yes, a release of the website of `37c44e455586319b06a3860d5af0a19aafadc1e7` through the integrator. Nothing is lost: everybody reads the shared settings all the time. The district's copy then goes out of date again, so part two is done anew when this release returns.

# Part two: the copy, and the proof

The same day, or any later day before the switch of the two-district rules. (Before the second settings release this proof is made once more, on that page.)

## 4. Before the copy (reads only)

**Every teacher has reloaded MathMaster since `release-end.txt`, or has no page open.** The app offers the reload by itself within 15 minutes, and does not force it. I ask each teacher and tell you: all of them. STOP until then.

```
. ~/mathmaster-settings1/names.sh && git rev-parse HEAD && echo "$NEW" && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-settings1/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-1.txt" ; grep -E '^[A-Z ]+ +(1|2|4|6)\.' "$NOTES/ready-1.txt"
```

Expect: the first two are the same, and Hosting runs it. Lines 1 and 2 READY. **Line 6 for staff: READY, with `0 have no record to read`** (or as many as it says are disabled). Line 4 may say NOT READY: that is what the next step mends. STOP otherwise.

If an account was labelled today, wait until an hour has passed since the last one. A teacher whose sign-in does not carry the label yet saves to the shared place alone.

## 5. The copy (this writes, on its own yes)

**From here to the end of step 6 no teacher but me changes a setting.**

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/copy-plan.txt" | tail -4
. ~/mathmaster-settings1/names.sh && grep -cE '^  (to copy|already equal|differs|no source) .* -> districts/tx-desoto/(settings|status)/' "$NOTES/copy-plan.txt"
. ~/mathmaster-settings1/names.sh && grep -E 'DIFFERS:|^  to copy ' "$NOTES/copy-plan.txt"
```

- The second prints **`10`**. STOP on another number.
- The third names what would be written. Only these seven may be there: `classSchedule`, `courseProfiles`, `assignmentFolders`, `gradingPeriods`, `classPacing`, `weeklyPathGoals`, `skillOverrides`. **STOP if a line names `districts/tx-desoto/status/`.**
- `no source` means that nobody has ever saved that setting. That is fine.
- The tool calls the district's copy the newer one when they differ. Here it is not: until now teachers saved to the shared place alone, and **the shared one is right.**

**Nothing in the third, and the first prints `Nothing differs.`** → go to step 6. `SOMETHING DIFFERS: … the shared document is gone` → STOP, the integrator.

Otherwise read me the names, and wait until I type exactly:

`yes, put the shared settings over the district's copy: <the names, with commas>`

COPY_PLAN is the code after `Plan fingerprint:`.

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --execute --overwrite --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --plan COPY_PLAN --operator "MY FULL NAME" --out "$NOTES/settings-copy" ; echo "exit $?"
```

Expect `COPIED.`, exit 0. `REFUSED`: nothing was written; somebody saved in between: this step again from its top, with a new yes. `WRITTEN`, `NOT KNOWN` or `Stopped`: STOP, and run nothing but the dry run.

If this step is ever done a second time, `settings-copy-2` in the place of `settings-copy`.

## 6. The walk (I do this in the app)

First, what is there now:

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-1.txt" | tail -4
. ~/mathmaster-settings1/names.sh && awk '/ -> /{n=$NF;sub(/.*\//,"",n)} $1=="source"{print n,$2}' "$NOTES/walk-1.txt" > "$NOTES/walk-1-codes.txt" ; wc -l < "$NOTES/walk-1-codes.txt"
```

It must say `Nothing differs.`, then `10`. STOP otherwise.

I am signed in as the teacher of the made-up class `R2 check`, on a page loaded after the release, with that class chosen. **I write down each value before I change it.**

| | What I do | What I should see |
|---|---|---|
| 1 | Weekly Path: another number at `Sessions per week` | The new number stays, no message `Weekly goal not saved` |
| 2 | Pacing: another number at `How far ahead, in parts` | It stays, no message `Pacing not saved` |
| 3 | Pacing, `Skill overrides`: `Recommend` at one skill | It is marked, no message `Override not saved` |
| 4 | Class settings (or `Class & Bell Schedule`): I change nothing, and press `Save Course Settings` | `Course settings saved` |

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-2.txt" | tail -4
. ~/mathmaster-settings1/names.sh && awk '/ -> /{n=$NF;sub(/.*\//,"",n)} $1=="source"{print n,$2}' "$NOTES/walk-2.txt" > "$NOTES/walk-2-codes.txt" ; wc -l < "$NOTES/walk-2-codes.txt"
. ~/mathmaster-settings1/names.sh && diff "$NOTES/walk-1-codes.txt" "$NOTES/walk-2-codes.txt" | grep '^>' | cut -d' ' -f2
```

Expect: **`Nothing differs.`**, `10`, and exactly these four names: `courseProfiles`, `classPacing`, `weeklyPathGoals`, `skillOverrides` (in any order). So each save reached both places. **`SOMETHING DIFFERS` or a name missing: STOP.** A name more: somebody else saved; ask who, and go on if the first line is right.

Then I put the three values back as I wrote them down, load the page again, and see the old values.

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/walk-3.txt" | tail -4
. ~/mathmaster-settings1/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/walk-end.txt"
```

`Nothing differs.` again.

## 7. An hour later (reads only)

At least one hour after `walk-end.txt`:

```
. ~/mathmaster-settings1/names.sh && node scripts/copy-district-settings.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/hour.txt" | tail -4
. ~/mathmaster-settings1/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-2.txt" ; grep -E '^[A-Z ]+ +(1|2|4|6)\.' "$NOTES/ready-2.txt"
. ~/mathmaster-settings1/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/release-end.txt")"
```

Expect `Nothing differs.`; **line 4 READY**, for the first time; no refusal and no error with words.

**`SOMETHING DIFFERS`:** a teacher still had an old page open. Nothing is broken, and the shared one is right. I ask the teachers once more; then step 5 again with a new yes, and this step again an hour later.

## When may the next step start?

Show me the list, each with yes or no:

1. The release is complete, and Hosting runs the commit.
2. Every teacher has reloaded.
3. Step 6: `Nothing differs.` three times, and the four names.
4. Step 7: `Nothing differs.`, line 4 READY, no error.
5. Nobody reported a wrong bell time, marking period or class setting.
6. The integrator has filled in the next page and said it is ready.

The same day, when all six say yes.

Report, then STOP:

```
Commit, tree, pull requests:              Switches as printed:
What was sent; start, end UTC, last line: Teachers asked (a number, no names):
Copied: which settings:                   The walk: the four names; three compares:
An hour later: compare, line 4, errors:   My yeses, word for word, and their times:
When may the next start, 1 to 6:          Report files' names:
```
