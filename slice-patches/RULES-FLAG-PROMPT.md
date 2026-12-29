# The switch of the two-district rules: the prompt for the owner's terminal

**Filled in on 29 December.** The integrator gives it to the owner. **It is used only after the owner's own yes to Q680.**

**This page is not a yes.** The rules that can keep two districts apart are live since R3, switched off. This page turns the switch on. Nothing is released. It has two typed yeses: one for the last labels, one for the switch. Not run by anybody yet.

It comes after R4 and the first settings release with its copy, the same day if that page allows it. **No date and no waiting day:** the conditions in step 6 are all checked on the day itself.

## For the owner: what changes

- From that moment a person sees and saves only records with their own district's label. With one district, everybody marked and everything labelled, nobody should notice.
- **What goes wrong if something was missed:** a record without a label opens for nobody, you included. A person whose sign-in has no mark is refused everything. A list that does not ask by district stays empty, so R4 must be live.
- **The way back is quick, and it is written before the switch goes on:** one command, and everything is as before at once.

## What the integrator fills in

| | |
|---|---|
| Live | website `f151716d8ab1e6f6e3592993fe17b2447763e4cf`, rules `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13` (the last release that sent them), functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13` |
| Notes folder of the release that sent the rules | `mathmaster-r3` |
| The commit of this checkout | `5196b9014aee2c44ae5d5e078370b7119adb4045`: `main` with the mended readiness line 6. It may be newer than the website; then only tools, tests and notes may differ (step 1 looks). **The district claims work (pull request 873) is not in it yet:** it changes a file the functions read, so it comes onto `main` after this switch, with R6 |
| The accounts an earlier deletion left behind | **settled on 27 December 2026.** The 27 are deleted (one run, 20:39 UTC, exit 0). The 7 with no owner are deleted too; I kept none. The check after it, 21:08:30 UTC: PASS on all five lines, 0 left of either kind |
| The owner's yes | Q680 |

Tried on 29 December on this same commit, on the test emulators with made-up records, with the commands of this page: the first look, with and without an account that has no record; the count and the labels; the report; the dry run; the switch; line 7 after it; `back.sh` before the switch, with a wrong word, and turning it back. **Not tried:** the look for people who are on (step 3), the log, anything a person does in the app, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- **The made-up class `R2 check` and its two students stay until the rules' switch is on, and for the pages after it.** Nobody deletes, empties or moves them: the switch's tool refuses while there is no student account at all. No real students are loaded before the integrator says so.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: every release, a second district, `claimRequired`, `scopeJobWalks`, `OWN_SETTINGS`, any other switch.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.
- **One tool at a time.** Nobody else writes district records, labels or marks while this page runs.

## 1. Look (reads only)

Ask me to confirm, and wait: the first settings release's page says yes to all its six points; nobody asked for something missing; no class is running.

**Every teacher's and student's sign-in account must have a record.** The 27 accounts an earlier deletion left behind and the 7 with no owner were deleted on 27 December, 0 left (the table above): nothing to do for them. New ones can have come since, so line 6 below looks again today. Such an account has no record to take a mark from: the line then says NOT READY, and the switch tool refuses.

```
mkdir -m 700 ~/mathmaster-flag
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-flag/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-flag"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='f151716d8ab1e6f6e3592993fe17b2447763e4cf'
export NEW='5196b9014aee2c44ae5d5e078370b7119adb4045'
export RULES_NOTES="$HOME/mathmaster-r3"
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
. ~/mathmaster-flag/names.sh && git rev-parse HEAD origin/main && echo "$NEW"
. ~/mathmaster-flag/names.sh && git log --first-parent --reverse --format='%h %s' "$OLD..HEAD"
. ~/mathmaster-flag/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-first.txt" ; grep -E '^[A-Z ]+ +(1|2|6|7|23|24)\.' "$NOTES/ready-first.txt"
```

Expect: nothing from `status`; HEAD, origin/main and `NEW` are all `5196b9014aee2c44ae5d5e078370b7119adb4045`; the log shows only `1030` (the mended line 6 and one tests-only change); Hosting `f151716d8ab1e6f6e3592993fe17b2447763e4cf`; Functions `87c8d9fbd69a7d35b280eb47a101fd0fc2474d13`. Lines 1, 2 and 6 (both) READY. **Line 6 for students says `2 carry the district's label`, or more.** NOTED, or no student account at all: STOP, the switch's tool would refuse; the made-up class must be there. **Line 7: not enforced.** If line 23 or 24 names my own account: STOP.

```
. ~/mathmaster-flag/names.sh && git diff --stat "$OLD" "$NEW" -- src functions functions-path-admin firestore.rules firestore.indexes.json database.rules.json package-lock.json functions/package-lock.json ; echo "looked"
. ~/mathmaster-flag/names.sh && grep -c "NO_RECORD: 'no-record', ALL_LABELLED" scripts/lib/districtReadiness.mjs
```

It must print only `looked`, then `1`. **STOP otherwise:** `0` means that this checkout has the old line 6, which says READY beside an account with no record.

**What line 6 says, for staff and for students** (tried on 27 December with the mended tool and a made-up account, active and then disabled; the switch tool refused the first and took the second):

| The line | It means |
|---|---|
| READY, `… 0 have no record to read` | right |
| READY, `… have no record to read (… of them disabled, not judged)` | right if the number is what I disabled: nobody can sign in with those |
| NOT READY, `… have no record to read. Nothing can label an account with no record: put its record back, or disable or delete the account` | **STOP.** Its code should be in `~/mathmaster-claims/claims/claims-backfill-report.md`, from the day the sign-ins were marked; if not, the integrator. I decide for each: record back, disabled, or deleted. If it is my own administrator's account, I sign out and in once, and look again |
| NOT READY, `… belong to it by their record and do not`, with a number that is not 0 | **STOP.** A sign-in was made without the mark; the integrator says how it gets one |

**The rules are live:** I open the Firebase console, Firestore, Rules. The newest version is from R3's release on 28 December (it ended at 20:09 UTC; the console may show my own time), and a search finds `function districtEnforced()`. **STOP if not: the switch would do nothing, and nobody would know.**

## 2. The way back, written first

Write `back.sh` in the notes folder. It turns the switch back with the receipt the switch leaves. It writes only when I type the four words:

```
# bash back.sh PROJECT "FULL NAME"   : turns the rules' switch back to what the receipt says it was.
P="$1"; WHO="$2"; R="${NOTES:?}/flag/rules-flag-receipt.json"; cd "${CHECKOUT:?}" || exit 1
[ -n "$P" ] && [ -n "$WHO" ] || { echo "STOP: project or name is missing"; exit 1; }
[ -s "$R" ] || { echo "NOTHING TO TURN BACK: there is no receipt"; exit 1; }
node scripts/set-district-rules-flag.mjs --turn-back --receipt "$R" --project "$P" | tee "$NOTES/back-plan.txt"
F="$(sed -n 's/^PLAN FINGERPRINT: //p' "$NOTES/back-plan.txt")"
[ -n "$F" ] || { echo "STOP: no plan, nothing was written"; exit 1; }
printf 'Type: turn it back now  > '; read -r A; [ "$A" = "turn it back now" ] || { echo "Nothing was written."; exit 1; }
node scripts/set-district-rules-flag.mjs --turn-back --receipt "$R" --project "$P" --execute --confirm-project "$P" --plan "$F" --operator "$WHO" --out "$NOTES/flag-back-$(date +%s)" --i-understand-this-writes
```

Open a second window with it ready, and leave it open:

```
. ~/mathmaster-flag/names.sh && bash "$NOTES/back.sh" "$LIVE" "MY FULL NAME"
```

Now it says `NOTHING TO TURN BACK: there is no receipt`. That is right. After the switch the same line turns it back.

**If the command itself cannot run** (the computer, the network): I open the Firebase console, Firestore, Data, `platformFlags`, `districtTenancy`, and set `enforced` to `false`. That has the same effect at once. Tell the integrator: the receipt then no longer fits.

## 3. Nobody is on, and no old window is open

**What the terminal can and cannot know.** Nothing records which version of the site an open window runs. So the terminal cannot count old windows. It can see whether anybody used the server just now, and step 4 shows whether an old window saved something without a label. The rest I confirm.

```
. ~/mathmaster-flag/names.sh && gcloud logging read "resource.type=\"cloud_run_revision\" AND log_id(\"run.googleapis.com/requests\") AND httpRequest.userAgent:\"Mozilla\" AND timestamp>=\"$(node -p 'new Date(Date.now()-9e5).toISOString()')\"" --project "$LIVE" --limit 5000 --format="value(resource.labels.service_name)" | sort | uniq -c
```

It lists what **browsers** asked of the server in the last 15 minutes. The jobs, and the functions that run when a record is saved, are not called by a browser and are not in it.

- **First prove that it sees people:** I load the site and open my classes; two minutes later the command must list something. If it lists nothing, STOP: then it cannot tell, and an empty list later means nothing.
- Then I close all my windows. 20 minutes later: nothing in the list → go on. Something is there → somebody is on. Look again 15 minutes later. **After three times, STOP** and show me the names of the functions; do not go on waiting.

Then ask me to confirm, and wait for each:

1. School is out, or it is late in the evening, and I know of nobody who is working in MathMaster.
2. I asked the teachers to close MathMaster, or to load it again. (A window left open shows by itself, within 15 minutes, that a newer version is there.)
3. All my own windows are closed or loaded again after the first settings release.

**What an old window does after the switch,** so that I can decide: one from before R4 shows no new lists, and one from before R3 is refused when it saves. Loading it again puts it right; what was typed there and not yet saved could be lost. That is why nobody should be in the middle of work.

## 4. Label once more, and count (this writes, on its own yes)

```
. ~/mathmaster-flag/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/hour-start.txt"
. ~/mathmaster-flag/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/labels-before.json" > "$NOTES/labels-before.txt"
. ~/mathmaster-flag/names.sh && grep -vE ", 0 another district's$" "$NOTES/labels-before.txt"
. ~/mathmaster-flag/names.sh && cd "$NOTES" && grep -E ' records, [1-9][0-9]* without' labels-before.txt | tee left.txt | awk '{print $1}' | grep -vx authThrottle > all.txt
. ~/mathmaster-flag/names.sh && cd "$NOTES" && { grep -vxE 'assignments|grades' all.txt ; grep -xE 'assignments|grades' all.txt ; } > labels.txt ; cat left.txt
```

The third shows only the heading and the closing lines. **STOP if it shows a collection.** If `labels.txt` is empty, nothing is left: go to step 5. Otherwise somebody saved without a label since R3's labels of 28 December, 21:25 UTC. Show me which and how many, and **ask the integrator whether it was an old window or a mistake, before anything is labelled.** Then wait until I type exactly:

`yes, label these <number of lines in labels.txt> collections before the switch`

`labels.sh`, the same as on R3's page:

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
. ~/mathmaster-flag/names.sh && tmux new-session -d -s labels6
tmux send-keys -t labels6 '. ~/mathmaster-flag/names.sh && cd "$NOTES" && bash labels.sh "$LIVE" "MY FULL NAME"' Enter
```

It ends `ALL LABELLED: … collections`, or STOP.

**Labelling a second time.** `labels.sh` and the count refuse to write over an earlier run. When the first run has ended, move it aside; nothing is deleted:

```
. ~/mathmaster-flag/names.sh && cd "$NOTES" && RUN="earlier-$(date +%s)" && mkdir "$RUN" && find . -maxdepth 1 '(' -name 'label-*' -o -name 'labels-before.*' -o -name labels.log -o -name labels.txt -o -name all.txt -o -name left.txt -o -name last-count.txt ')' -exec mv '{}' "$RUN"/ ';' ; ls "$NOTES"
tmux kill-session -t labels6
```

`labels.sh` must still be there. ("No such session" is fine.)

## 5. The made-up class under these rules (`R2 check`)

The switch is still off. This shows that the rules themselves refuse nobody. **Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

In the log, `Section grades saved in Classroom but not returned` is right for a student who never turned the work in on Classroom itself.

| | What I do | What I should see |
|---|---|---|
| 1 | Sign in: I with Google; student one by PIN; student two with Google | Home, three times |
| 2 | I make a lesson for `R2 check`, post it to the TEST course, and open Assignments and my classes | The lesson, and every class and lesson I had |
| 3 | Both students open it; each answers and submits one question; student one types on another until it is saved | Feedback; the typed work is there after loading again |
| 4 | I open the grades of `R2 check` | Both grades. Student two's reaches the TEST course before the due time only when a quarter of the section's questions are answered (one of four, for instance); otherwise after it. That is not a fault |

**STOP on anything refused or missing.** Then the switch waits, and the integrator looks at the rules.

## 6. The conditions, all in one hour (reads only)

```
. ~/mathmaster-flag/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" ; bash "$NOTES/night.sh" "$LIVE" "$(cat "$RULES_NOTES/release-end.txt")" | tee "$NOTES/log-before.txt"
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --district "$DISTRICT" --project "$LIVE" --expect issueDistrictClaim=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-flag/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));const l3=r.lines.filter((l)=>l.number===3);console.log(r.checkedAt,"| line 3:",l3.length,"kinds,",l3.filter((l)=>l.status!=="ready").length,"not ready");for(const l of r.lines.filter((l)=>[1,2,3,6,7,20].includes(l.number)&&!(l.number===3&&l.status==="ready")))console.log(l.number,l.topic,l.status,l.why);console.log(JSON.stringify(r.accounts))'
```

Show me this list, each with yes or no:

1. **The rules are live for at least one hour**, and the log since then is clean: `REFUSED FOR ITS DISTRICT` `none`, no 403 that is not mine, no warning or error with words. (A save that the rules refuse is not in this log. It shows only on a person's screen; rows 1 to 4 and point 6 stand for that.)
2. Step 5: all four rows, today, under these rules.
3. **Line 3: `0 not ready`**, counted now, less than one hour after `hour-start.txt`, with step 4 done before it.
4. Lines 1, 2 and 6 (both) `ready`, line 6 for students with 2 or more that carry the label; line 7 not enforced.
5. **The last line, for staff and for students: `anotherDistrict` is 0, and `noRecord` is the same number as `noRecordDisabled`.** Line 6 can still say READY with an account of another district, and that one is refused everything from then on: STOP if it is not 0.
6. Step 3: nobody is on; I confirmed all three; nobody told me of a refused save since R3.
7. `back.sh` stands ready in the second window.

**One `no`: no switch today.** On another day begin again at step 1; `mkdir` then says `File exists`, which is fine then, and `names.sh` and `back.sh` stay as they are. Before step 4 move the earlier run aside ("Labelling a second time"), also if nothing was labelled: the count refuses to write over its old file. Line 3 is made again after every new label. More than one hour since `hour-start.txt`: move the last run aside, and step 4 again.

## 7. What would be written, and my yes (reads only)

```
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --project "$LIVE" --district "$DISTRICT" --readiness "$NOTES/ready.json" | tee "$NOTES/flag-plan.txt"
```

Expect `DRY RUN. Nothing was written.`; `now` as line 7 said; `after  {"enforced":true,"sharedSettingsDistrict":"tx-desoto"}`; `has lines 1, 3 and 6 READY`; `Districts with a record: tx-desoto.` STOP on `REFUSED` or on another district.

I have ready: my own teacher window and a private window with made-up student one, both signed in and loaded again.

STOP here. The report is good for 30 minutes from its time. PLAN is the code after `PLAN FINGERPRINT:`. Wait until I type exactly:

`yes, turn the district rules on (Q680)`

## 8. The switch (this writes one record; it works at once)

```
. ~/mathmaster-flag/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/flag-start.txt"
. ~/mathmaster-flag/names.sh && node scripts/set-district-rules-flag.mjs --project "$LIVE" --district "$DISTRICT" --readiness "$NOTES/ready.json" --execute --confirm-project "$LIVE" --plan PLAN --operator "MY FULL NAME" --out "$NOTES/flag" --i-understand-this-writes ; echo "exit $?"
```

Expect `TURNED ON: platformFlags/districtTenancy …`, `Receipt: …`, exit 0. **Keep the folder `flag`: the way back needs it.**

- `REFUSED. Nothing was written.` → STOP. (`more than 30 minutes ago`: step 6 again, then a new yes. `is READY, and … have neither a label nor a record`: the report was made by an old tool; the integrator.)
- `OUTCOME UNKNOWN.` or `WRITTEN.` with an error → STOP. Run only the dry run of step 7: its `now` says what is there. Show me.

## 9. At once, within five minutes

1. I load my teacher window again: the same classes, lessons and students. I save a lesson, and a preference.
2. Student one loads again: the same lessons. They answer a question, and type on another until it is saved.
3. As the main administrator: the students' list, one student's record, the bell schedule.
4. I sign out and in again. Student two signs in with Google.

```
. ~/mathmaster-flag/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect enforced=true > "$NOTES/ready-after.txt" ; grep -E '^[A-Z ]+ +7\.' "$NOTES/ready-after.txt"
. ~/mathmaster-flag/names.sh && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/flag-start.txt")"
```

Line 7 reads READY. The log shows no refusal.

**If any list is empty, anything does not open, or a save is refused: the way back first, the cause later.** In the second window I press the same line again; it shows the plan; I type `turn it back now`. Expect `TURNED BACK: …`. Everyone loads the page again. The rules stay; switched off they look at no district.

## When may the next step start?

The next is **R6** (`scopeJobWalks`), then R5 (`claimRequired`), then R7 (`knownDistrictsFromRecords`), then the small set for a second district, then the second settings release, then the record of the demo district. Each has its own page and its own yes. Show me the list, each with yes or no:

1. Step 9 was right in all four, and line 7 is READY.
2. The log of at least one hour after the switch is clean.
3. The four rows of step 5 once more, now with the switch on.
4. The count of all labels, made after that hour, is zero, and line 6 is READY.
5. People who used it since then met nothing refused or missing. If nobody has used it yet, the integrator says whether the next step waits for them.
6. The integrator has said that the next page is ready.

Report, then STOP:

```
Live: website, rules, functions:          Rules seen in the console at:
Labelled again: collections, records:     Conditions 1 to 7:
Line 3: kinds, not ready:                 Accounts of another district / without a record:
My yeses, word for word, and their times: The switch: time, last line, receipt folder:
Step 9, 1 to 4:                           Turned back (when, why):
When may the next start, 1 to 6:          Report files' names:
```
