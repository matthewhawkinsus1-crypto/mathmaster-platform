# The two-district rules, then their switch: the prompt for the owner's terminal

> **SKELETON, not a page to paste.** Written on 27 December from the rules lane's branch of 27 December (commit `3e95be0f4`) and its page `2026-12-26-rules-promotion-on-december-main.md`. Every `<…>` is a blank. A line that starts with **CHECK** is for the integrator or this lane when the commit has its name; it goes out before the owner sees the page. The lines that say STOP stay.
>
> **Tried on 27 December**, on the test emulators with made-up records: on the rules lane's tree, the readiness report, the switch's dry run, turning it on, line 7 after it, and turning it back. **Not tried:** the release steps, and anything against the real project. The step orders are read out of the release tool's code.

**This page is not a yes.** Part one releases the rules that can keep two districts apart, switched off. Part two turns the switch on. **Two yeses, each its own.** Not run by anybody yet.

It comes after R4, and after a count of zero on the day after R4.

## For the owner: what changes

- Part one: the rules know about districts and do not look yet. Nobody can do more or less than before.
- Part two: from that moment a person sees and saves only records with their own district's label. With one district, all people and all records labelled, nobody should notice.
- **What goes wrong if something was missed:** a record without a label opens for nobody, you included. A person whose sign-in has no mark is refused everything. A list that does not ask by district stays empty, so R4 must be live.
- **The way back is quick:** one command puts the switch back, and everything is as before at once. It is ready before the switch goes on.

## What the integrator fills in

| | |
|---|---|
| Live before it | website `<R4_COMMIT>`, rules `<R3_COMMIT>`, functions `<FUNCTIONS_COMMIT>` |
| The commit with the rules, and its tree | `<RULES_COMMIT>`, `<RULES_TREE>` |
| Pull requests since R4, in order | `<RULES_PULL_REQUESTS>` (880 is in it) |
| Functions | the lane's tree changes two files the functions use (`lib/sharedSettings.js`, `shared/sharedSettingsDocs.mjs`), so **all functions are sent**. **CHECK:** how many, added `<…>`, removed none, changed definitions `<…>` |
| What is sent | `functions,rules,hosting`, about two hours. **CHECK:** and Path admin and the index, if they changed |
| Rules | the file is 181,152 bytes instead of 163,090. With the switch off it decides as the rules before it, but for a district's own copy of seven settings, which its own people may now read and save (no screen does yet) |
| Switches | all as before R4's release; `OWN_SETTINGS` is new and off |
| The owner's yeses | release `<NUMBER>`, switch `<NUMBER>` |

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- Release only through `scripts/release-firebase.mjs`, with exactly the flags written here. Never a raw `firebase deploy`. **The rules never go out alone by hand.**
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: a second district, `claimRequired`, `scopeJobWalks`, `OWN_SETTINGS`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.
- **One tool at a time.** Nobody else writes district records, labels or marks while part two runs.

# Part one: the rules, switched off

## 1. Look (reads only)

Ask me to confirm, and wait: R4's page says yes to all its five points; no class is running for the next three hours; nobody merges to `main`.

```
mkdir -m 700 ~/mathmaster-flag
command -v gcloud ; command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for each, Node 22, and **nothing** from `env`. Write `~/mathmaster-flag/names.sh`; GCLOUD_DIR is the folder of the path `gcloud` printed. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-flag"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='<R4_COMMIT>'
export NEW='<RULES_COMMIT>'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-flag/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-flag/names.sh && git status --porcelain --untracked-files=no && git fetch origin && git checkout main && git pull --ff-only origin main
. ~/mathmaster-flag/names.sh && git rev-parse HEAD origin/main 'HEAD^{tree}' && echo "$NEW"
. ~/mathmaster-flag/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-flag/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-flag/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|LESSON_RULES|PASTED_LIST_ROSTERING|NEW_STUDENT_VIEW) = ' -- src functions
. ~/mathmaster-flag/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-flag/names.sh && npx firebase login:list
. ~/mathmaster-flag/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-flag/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | tee "$NOTES/jobs-before.txt"
```

Expect: nothing from `status`. HEAD, origin/main and `NEW` are the same; the tree starts `<RULES_TREE>`; the log shows exactly `<RULES_PULL_REQUESTS>`. **Four** switches of the first list `true` (`stampNewWrites`, `dualWriteDistrictSettings`, `issueDistrictClaim`, `requestDistrictFromAccount`), five `false`. In the second list `BROWSER_CARRIES_DISTRICT` and `QUERIES_ASK_BY_DISTRICT` are `true`, `OWN_SETTINGS` is `off`, and the others `false`. Hosting runs `<R4_COMMIT>`, Functions `<FUNCTIONS_COMMIT>`. 17 jobs, all `ENABLED`. **STOP on any difference.**

**The switch must be off NOW, before the rules go out.** If it were on already, the release itself would start the separation:

```
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; grep -E '^[A-Z ]+ +(1|2|3|6|7)\.' "$NOTES/ready-before.txt" | grep -vE '^READY +3\.'
```

Expect line 7: `platformFlags/districtTenancy does not exist`, or that it is not enforced. **STOP if it is enforced.** Lines 1, 2 and 6 READY; no line 3.

## 2. The plan, and my yes (reads only)

```
. ~/mathmaster-flag/names.sh && mv functions/deploy-provenance.json "$NOTES/old-functions.json"
. ~/mathmaster-flag/names.sh && mv functions-path-admin/deploy-provenance.json "$NOTES/old-path-admin.json"
. ~/mathmaster-flag/names.sh && node scripts/functions-manifest.mjs --compare "$OLD"
. ~/mathmaster-flag/names.sh && git diff --stat "$OLD" HEAD -- firestore.rules firestore.indexes.json database.rules.json functions-path-admin
. ~/mathmaster-flag/names.sh && grep -c 'function districtEnforced()' firestore.rules ; sha256sum firestore.rules
. ~/mathmaster-flag/names.sh && node scripts/check-deploy-provenance.mjs ; echo "exit $?"
. ~/mathmaster-flag/names.sh && node scripts/release-firebase.mjs --only functions,rules,hosting | tee "$NOTES/plan.txt"
```

Expect: the functions as the integrator wrote them; only `firestore.rules` in the `git diff`; `1`, and the sha256 `<RULES_SHA256>`; `Provenance OK`, exit 0; the functions, then `firestore:rules`, then `hosting`. **STOP on any difference.** Then wait until I type exactly:

`yes, release the two-district rules (<NUMBER>), switched off`

## 3. The release (this changes the live site)

```
. ~/mathmaster-flag/names.sh && tmux new-session -d -s release5 -c "$CHECKOUT" && tmux pipe-pane -t release5 "cat >> $NOTES/release.log"
. ~/mathmaster-flag/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-start.txt"
tmux send-keys -t release5 '. ~/mathmaster-flag/names.sh && node scripts/release-firebase.mjs --execute --only functions,rules,hosting' Enter
```

It prints the plan again and asks for the project's id. If it is the plan I said yes to, type the id. Then touch nothing. Expect `Release complete:` with the same parts, and `Live site started cleanly.` or `Live-site check skipped: …` (then the private window below is that check). **STOP on `Live site did NOT start cleanly`.** Then:

```
. ~/mathmaster-flag/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/release-end.txt"
. ~/mathmaster-flag/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-flag/names.sh && npm run verify:deployed-build ; echo "exit $?"
. ~/mathmaster-flag/names.sh && gcloud scheduler jobs list --project "$LIVE" --location us-central1 --format="value(name.basename(),state)" | diff "$NOTES/jobs-before.txt" - && echo "JOBS SAME"
```

Expect: `Functions verified`, `Browser access verified`; Hosting and Functions the new commit; exit 0; `JOBS SAME`.

**If it stops part-way:**

- It printed `Finish with:` → that command exactly, once, in the same session.
- `Failed step:` and no `Finish with:` → STOP and show me. After my word, once: for the rules `node scripts/release-firebase.mjs --execute --only rules,hosting`; for the website `… --only hosting`.
- The terminal was cut off → make sure with `tmux ls` and `ps` that no release still runs. Open the newest file in `release-reports/`. Run its `resumeCommand` only if `inProgress` is `true`, `headSha` is this commit, and `resumeCommand` is not empty: once, in tmux, after `names.sh`. Otherwise STOP.
- It stops a second time, or a printed command holds `MATHMASTER_DEPLOY_ALLOW_` → STOP. Show me the last 40 lines and the report's name.
- `Provenance` refused because `main` moved → STOP. The integrator decides.

## 4. Are these the rules that are live?

No command shows it. I open the Firebase console, Firestore, Rules: the newest version is from the time of this release, and a search finds `function districtEnforced()`. **STOP if not: part two must never come before these rules are live.**

Then, with the switch still off: I sign in, see my classes, save a lesson; made-up student one answers a question. All as before. **STOP on a refused save.** The way back for part one: on a new yes, the integrator releases the rules before these.

## Between the parts

The January order asks for **one school day** with these rules live and the switch off: a save refused that day has one cause to look for. **CHECK, the integrator:** say here whether part two waits for that day. Until it is said, it waits.

# Part two: the switch

## 5. Everything labelled, everybody marked (reads only)

Ask me to confirm, and wait: no class is running; R4's count was zero on the day after R4 and is so today; nobody asked for something missing.

```
. ~/mathmaster-flag/names.sh && git rev-parse HEAD ; node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --district "$DISTRICT" --project "$LIVE" --expect issueDistrictClaim=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-flag/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));console.log(r.checkedAt);for(const l of r.lines.filter((l)=>[1,2,3,6,7,20].includes(l.number)&&!(l.number===3&&l.status==="ready")))console.log(l.number,l.topic,l.status,l.why);console.log(JSON.stringify(r.accounts))'
```

- HEAD, Hosting and Functions are `<RULES_COMMIT>`.
- Lines 1, 2 and 6 (both) `ready`; no line 3 that is not. **STOP otherwise.** Line 7: not enforced.
- **Read me the last line in words. `anotherDistrict` and `noRecord` must be 0 for staff and for students**, or I know each one: line 6 can say READY with such an account, and it is refused everything from then on. **STOP if one of them is a real person who still works here.**
- My own account carries the mark: it is among `carryLabel`, and lines 23 and 24 of a full report do not name me.

## 6. What would be written, and my yes (reads only)

```
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --project "$LIVE" --district "$DISTRICT" --readiness "$NOTES/ready.json" | tee "$NOTES/flag-plan.txt"
```

Expect `DRY RUN. Nothing was written.`; `now` as line 7 said; `after  {"enforced":true,"sharedSettingsDistrict":"tx-desoto"}`; `has lines 1, 3 and 6 READY`; `Districts with a record: tx-desoto.` STOP on `REFUSED` or on another district.

Before I say yes, I have ready: my own teacher window, and a private window with made-up student one, both signed in.

STOP here. The report is good for 30 minutes from its time. PLAN is the code after `PLAN FINGERPRINT:`. Wait until I type exactly:

`yes, turn the district rules on (<NUMBER>)`

## 7. The switch (this writes one record; it works at once)

```
. ~/mathmaster-flag/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/flag-start.txt"
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --project "$LIVE" --district "$DISTRICT" --readiness "$NOTES/ready.json" --execute --confirm-project "$LIVE" --plan PLAN --operator "MY FULL NAME" --out "$NOTES/flag" --i-understand-this-writes ; echo "exit $?"
```

Expect `TURNED ON: platformFlags/districtTenancy …`, `Receipt: …`, exit 0. **Keep the folder `flag`: the way back needs it.**

- `REFUSED. Nothing was written.` → STOP. (`more than 30 minutes ago`: step 5 again, with a new yes.)
- `OUTCOME UNKNOWN.` or `WRITTEN.` with an error → STOP. Run only the dry run of step 6: its `now` says what is there. Show me.

## 8. At once, within five minutes

1. I load my teacher window again: the same classes, lessons and students. I save a lesson, and a preference.
2. Student one loads again: the same lessons. They answer a question, and type on another until it is saved.
3. As the main administrator: the students' list, one student's record, the bell schedule.
4. I sign out and in again.

```
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true > "$NOTES/ready-after.txt" ; grep -E '^[A-Z ]+ +7\.' "$NOTES/ready-after.txt"
. ~/mathmaster-flag/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" ; bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/flag-start.txt")"
```

Line 7 reads READY. The log shows no refusal. (A save the rules refuse is not in this log: it shows only on the person's screen.)

**STOP, and go straight to the way back, if any list is empty, anything does not open, or a save is refused.** Do not look for the cause first.

**The way back** (dry run, then the same with its confirmations; no readiness report is needed). My word `turn it back` is enough for it:

```
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --turn-back --receipt "$NOTES/flag/rules-flag-receipt.json" --project "$LIVE"
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --turn-back --receipt "$NOTES/flag/rules-flag-receipt.json" --project "$LIVE" --execute --confirm-project "$LIVE" --plan PLAN_BACK --operator "MY FULL NAME" --out "$NOTES/flag-back" --i-understand-this-writes ; echo "exit $?"
```

PLAN_BACK is the code the first of the two prints. Expect `TURNED BACK: …`. Everyone loads the page again. The rules stay; switched off they look at no district.

## When may the next step start?

The next is a second district, or `claimRequired`; each has its own page. **Not the same day.** Show me the list, each with yes or no:

1. Step 8 was right, for all four, and line 7 is READY.
2. **One whole school day** with the switch on, and nobody was refused or missed something.
3. The count of all labels at the end of that day is zero (`--count-all`), and no new account is without its mark (line 6).
4. Part three of R2's page, read that next morning, is right in every line.
5. The integrator has said that the next page is ready.

Report, then STOP:

```
Commit, tree, pull requests:              Rules sha256; seen in the console at:
Release: start, end UTC, last line:       The day between the parts:
Lines 1, 2, 3, 6, 7 before / after:       Accounts of another district / without a record:
My yeses, word for word, and their times: The switch: time, last line, receipt folder:
Step 8, 1 to 4:                           Turned back (when, why):
When may the next start, 1 to 5:          Report files' names:
```
