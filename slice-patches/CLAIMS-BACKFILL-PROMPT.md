# The district on the sign-ins that exist already: the prompt for the owner's terminal

**This page is not a yes.** R2 marks a sign-in when somebody signs in. Many people stay signed in for weeks. This gives every account that exists its mark now. Nothing is released. Not run by anybody yet.

**It is not ready to paste** until the integrator says so (R2 is `e621c17f0d0d`, on `main` since 28 December; it must be live first). It comes after R2, on the same day if R2's page allows it, and before R3. It takes about half an hour, outside class hours.

## For the owner: what changes

- Every sign-in account of a teacher or a student gets one more word: the district, taken from that person's own record. Everything else on the account stays as it is, word for word.
- Nobody is signed out and nobody sees anything. A person who is signed in carries the word within an hour, by itself.
- An account whose record cannot be found is left alone and listed. Nothing is guessed.
- **It stops at the first account that says another district.** There is none, so there should be no stop.
- There is no undo and none is needed: with one district the word changes nothing that anybody may do.

## What was tried, and what was not

Tried on 27 December on the test emulators with made-up accounts, on the tree R2 will have: the count, the writing, a run cut off and resumed, a stop at an account of another district, a person with no record, and the readiness report after it. The lines quoted below are what it printed.

Not tried: anything against the real project, and how long it takes there.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. You count, I say yes, you write, you count again.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: every release, R3, the labels on records, the rules that enforce the district.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.

## 1. Look (reads only)

Ask me to confirm, and wait: R2's page says yes to all six points of "When may the next release start?"; no class is running; nobody else runs a tool.

```
mkdir -m 700 ~/mathmaster-claims
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-claims/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-claims"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='e621c17f0d0d38ef8997d5f501265dc174d9cd1d'
export NEW='e621c17f0d0d38ef8997d5f501265dc174d9cd1d'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-claims/names.sh &&`.** If it says STOP, stop.

```
. ~/mathmaster-claims/names.sh && git status --porcelain --untracked-files=no ; git rev-parse HEAD ; echo "$NEW"
. ~/mathmaster-claims/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-claims/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');console.log(t.issueDistrictClaim, t.claimRequired)"
```

Expect: nothing from `status`; HEAD is `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, and Hosting and Functions run it; `true false`. STOP otherwise: written before R2 is live, the marks would be lost at the next sign-in.

## 2. Count (reads only)

```
. ~/mathmaster-claims/names.sh && node scripts/backfill-district-claims.mjs --project "$LIVE" --district "$DISTRICT" > "$NOTES/count-before.txt" ; echo "exit $?" ; cat "$NOTES/count-before.txt"
. ~/mathmaster-claims/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-before.txt" ; grep -E '^[A-Z ]+ +(1|6|7|23|24)\.' "$NOTES/ready-before.txt"
```

| The count says | It means |
|---|---|
| `accounts` | all sign-in accounts there are |
| `wouldClaim` | get the mark now |
| `alreadyThisDistrict` | have it: they signed in since R2 |
| `anotherDistrict` | **must be 0. STOP otherwise** |
| `noRole` | never finished signing up; left alone |
| `noRecord` | a teacher without a staff record, or a student whose record is gone; left alone |
| `couldNotBeClaimed` | **must be 0. STOP otherwise** |
| `noRecordDisabled`, `recordNamesNone` | only the newer tool prints these two. The first is a part of `noRecord`: disabled, so nobody can sign in with it. The second is a part of `wouldClaim`: marked like the others |

Exit 0. Line 1 is READY. In both lines 6, `0 carry another district's`. Line 7 is NOTED and not enforced. If line 23 or 24 is NOTED, read it to me: **my own account needs a staff record too**, before a later step (not before this one).

**`0  wouldClaim`: nothing to mark, nothing to type.** Every account with a record has it already. I need no yes; write the time with the first command of step 3, and go to step 4. (There are few accounts since 27 December, so this can be.)

STOP here. Tell me the numbers. If `noRecord` is more than a handful, wait for the integrator. Otherwise wait until I type exactly:

`yes, mark these <the number at wouldClaim> sign-ins`

## 3. Mark them (this writes)

Ask for my full name for the report.

```
. ~/mathmaster-claims/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/claims-start.txt"
. ~/mathmaster-claims/names.sh && tmux new-session -d -s claims -c "$CHECKOUT" && tmux pipe-pane -t claims "cat >> $NOTES/claims.log"
tmux send-keys -t claims '. ~/mathmaster-claims/names.sh && node scripts/backfill-district-claims.mjs --execute --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --operator "MY FULL NAME" --out "$NOTES/claims" --i-understand-this-writes ; echo "exit $?"' Enter
```

It is silent until the end. Expect `COMPLETE. seen …, claimed …, alreadyThisDistrict …, noRole …, noRecord 0, couldNotBeClaimed 0.` and exit 0. `claimed` may be a little under the count if somebody signed in meanwhile.

- `NOT-COMPLETE.`, exit 1: all others are done; the ones left are listed by a code, not by name, in `claims/claims-backfill-report.md`. Right if `noRecord` is the number of the count and `couldNotBeClaimed` is 0. **STOP if `couldNotBeClaimed` is not 0.** Do not run it again.
- `STOPPED.` and `Stopped at the account …`: STOP. That account says another district, or its record does. Those before it are done. The integrator looks at it first; the next run then takes a new folder name.
- `REFUSED. Nothing was written.`: STOP, and show me the reasons.
- `Stopped:` with another message, or the terminal was cut off: make sure with `ps` that it no longer runs. Then the **same** command once more with ` --resume` after `--i-understand-this-writes`, and the same folder. It goes on where it was. A second time: STOP.

## 4. Count again (reads only)

```
. ~/mathmaster-claims/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/claims-end.txt"
. ~/mathmaster-claims/names.sh && node scripts/backfill-district-claims.mjs --project "$LIVE" --district "$DISTRICT" | tee "$NOTES/count-after.txt"
. ~/mathmaster-claims/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true > "$NOTES/ready-after.txt" ; grep -E '^[A-Z ]+ +6\.' "$NOTES/ready-after.txt"
```

Expect `0  wouldClaim`, and `alreadyThisDistrict` = both numbers of before added up. (New accounts made meanwhile have it by themselves.) Line 6, for staff and for students, says `0 belong to it by their record and do not` and `0 carry another district's`, and:

- **READY.** The older tool says this also with accounts in `noRecord`; read me their number.
- Or, from the newer tool, **NOT READY** and at the end `… have no record to read. Nothing can label an account with no record: put its record back, or disable or delete the account`. Right here, if the two numbers together are the count's `noRecord`. A disabled one is said, `(… of them disabled, not judged)`, and does not make it NOT READY.

STOP on anything else.

Then I do three things, and you write down what I see: I load the site again where I am still signed in: all my classes are there. I sign out and in again: the same. In the private window where made-up student one is still signed in, I answer a question: feedback, as always.

## 5. An hour later (reads only)

```
. ~/mathmaster-claims/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/night.sh" && bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/claims-start.txt")" | tee "$NOTES/evening.txt"
```

Expect `REFUSED FOR ITS DISTRICT`: `none`; no 403 that is not mine; no warning or error with words. STOP otherwise.

## When may the next release (R3) start?

The same day, when all of these are true. Show me the list, each with yes or no:

1. There was nothing to mark, or the run said `COMPLETE`, or `NOT-COMPLETE` with only the `noRecord` accounts of the count.
2. The count after says `0  wouldClaim`; line 6 is READY twice, or NOT READY only for the `noRecord` accounts of the count.
3. My three things were right.
4. The log of the hour is right.
5. The integrator has filled in R3's page and said it is ready.

**The accounts in `noRecord` need not be settled for that.** Before the rules' switch every one must be: its record put back, or the account disabled or deleted, each decided by me. The rules would refuse such an account everything. The accounts an earlier deletion left behind are not among them: they were deleted on 27 December. I look up each code with the integrator.

Report, then STOP:

```
The seven numbers before / after:         My yes, word for word, and its time:
Start, end UTC, last line:                Resumed (how often):
Line 6 before / after:                    Lines 23 and 24:
My three things:                          The hour's log: refused / 403 / errors:
When may the next start, 1 to 5:          Report files' names:
```
