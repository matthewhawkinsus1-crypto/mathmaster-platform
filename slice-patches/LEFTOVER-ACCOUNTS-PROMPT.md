# The 27 left-behind sign-in accounts: the prompt for the owner's terminal

**This page is not a yes.** It deletes 27 Google sign-in accounts for good, on the owner's own typed yes. Not run by anybody yet.

**When:** after the 27 December check (check-3) has passed, and **before the next release and before any student is on the roster again**. Then nothing else has changed between the two checks.

**What they are.** Each has the Google address that stood on a purged student's roster row, and was never linked to that student. They have no role and open nothing. Seven more accounts lead to nobody on record: they are **not** deleted here. The owner alone looks at them.

**There is no way back for the 27**, and little is lost: they hold no work and no role. Somebody who presses the Google button again simply gets a new, empty account.

**Tried** on the emulators with made-up people, after the real purge tool had run: the right run; a changed list; a teacher, a linked account and a returned student on the list, each refused; a run killed half-way and a second run; somebody on the list who became a teacher or a student, or used the account, while the run was going, which stopped it with that account still there; the seven. The purge's check then said `0 tied to a planned student, 7 with no owner`. **Not tried** against Google.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. One small job: delete exactly 27 sign-in accounts from a list the purge wrote. Nothing else.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes of step 3, only look.
- **Never print, open, copy or edit** a file in the purge's folder, above all `student-purge-leftover-accounts.json`. It is the only thing that still ties these accounts to students. The script reads it itself and prints counts only.
- Step 5 shows people's addresses. **I run it, in a window of my own. You never run it, and never read that window.**
- No name, account id, address or project id in anything you show or report. The script's first line, `Backend: the LIVE project …`, is expected each time. It names the project: do not repeat it.

## 1. Set up (reads only)

LIVEWORK is the live purge's folder. Its own files stay as they are; new things go in a new folder.

```
mkdir -m 700 ~/mathmaster-accounts
git -C ~/mathmaster-platform fetch origin claude/preview-new-student-view
git -C ~/mathmaster-platform show 731adfeeb1bd7255f3b96744f66e7d57b408d04e:slice-patches/leftover-accounts/leftover-accounts.mjs > ~/mathmaster-accounts/leftover-accounts.mjs
sha256sum ~/mathmaster-accounts/leftover-accounts.mjs
env | grep -E 'EMULATOR|MATHMASTER_|NODE_OPTIONS'
```

Expect: the sha256 `8362db3fe8e2f819251f05e021ef8b0bc8af5506c1b6bc8b812ff836409b3231`; and nothing from `env`. STOP otherwise.

**Which folder is it?** The purge's `live.sh` works in one folder only, the one named in its own last lines. The purge's page called that folder `~/mathmaster-live-purge`; it may be `~/mathmaster-live-purge-20261226` on this computer. This asks `live.sh` itself, and changes nothing:

```
for D in ~/mathmaster-live-purge ~/mathmaster-live-purge-20261226; do [ -f "$D/live.sh" ] && ( cd "$D" && . ./live.sh > /dev/null 2>&1 && [ -f "$OUT/student-purge-receipt.json" ] && echo "LIVEWORK=$D" ) ; done
```

**Exactly one line** must come. Write that folder in place of `LIVEWORK` in every command below. No line, or two: STOP. Do not change `live.sh`, and do not move or rename a folder.

```
cd LIVEWORK && . ./live.sh && git -C "$CHECKOUT" rev-parse HEAD && git -C "$CHECKOUT" status --porcelain && ls -t check*.txt && tail -5 "$(ls -t check*.txt | head -1)"
```

Expect: the commit `2bd2bc82a4496bc877672c108650da6ec64af565` and nothing from `status`. The newest check is the one of 27 December: a PASS line, then `exit 0`, and a date as the very last line. STOP otherwise.

Write `~/mathmaster-accounts/accounts.sh`:

```
cd LIVEWORK && . ./live.sh || exit 1
node ~/mathmaster-accounts/leftover-accounts.mjs --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --purge "$OUT" --plan-sha "$PLAN_SHA" --dry-run-sha "$DRY_SHA" "$@"
```

## 2. The dry run (reads only)

```
bash ~/mathmaster-accounts/accounts.sh ; echo "exit $?"
```

Expect the line `Backend: the LIVE project …`, `exit 0`, and:

- `On the list: 27 tied by their address, all to purged students. 7 with no owner: NOT touched.`
- `Of the 27: 27 there now, 0 already gone. None is staff's, none has a role, no student's record names one.`
- `Used since the purge ended: 0.` Any other number: tell me, and wait. Somebody still opens the site with that account.
- `Switched off (disabled): 0.`, on the same line. Any other number: tell me, and wait. Somebody was shut out on purpose, and once the account is deleted that person could come in again with a new one.
- a `FINGERPRINT`

`REFUSED` with any reason: STOP. It protects somebody. `STOPPED` with a short code: nothing was deleted; STOP and show me the code.

## 3. Show me, and wait for my yes

STOP here. Tell me the numbers of step 2, that this cannot be undone, and that the seven are not touched. Ask for my full name for the receipt. Then wait until I type exactly:

`yes, delete the 27 sign-in accounts`

## 4. Delete them

```
bash ~/mathmaster-accounts/accounts.sh --execute --fingerprint FINGERPRINT --type "DELETE 27 SIGN-IN ACCOUNTS" --operator "MY FULL NAME" --out ~/mathmaster-accounts/run-1 ; echo "exit $?"
```

**Allow a few minutes, and do not touch it:** before every single account it looks at all of them again, and at every teacher's and student's record. Expect `DONE: 27 deleted, 0 gone meanwhile, 0 of the 27 left. With no owner, still there: 7 of 7.` and `exit 0`.

**If it was cut off:** the accounts not yet reached are untouched. Run step 2 again: it says how many are left, with a new fingerprint. If that number and those in `run-1/receipt.json` under `deleted` make 27 (count them, do not print them; one may be missing from the receipt), my yes still covers the rest: step 4 once more, with the new fingerprint and `run-2`. **If it says `REFUSED`:** nothing was deleted. **If it says `STOPPED after …`:** somebody on the list became staff or a student, or used the account, or Google did not answer. It says which, and how many are gone; at most one more may be gone, and the rest are untouched. In both cases STOP and show me. Going on needs a new yes.

If it says `The fingerprint is not the one the dry run printed`, somebody used one of the accounts since step 2: STOP too.

Then the purge's own check, without the acknowledge flag. If check-3 needed `--reviewed-name-matches NUMBER`, add the same here:

```
cd LIVEWORK && tmux new-session -d -s accountscheck -c "$PWD" bash check.sh check-accounts
```

It is ready when `check-accounts.txt` holds an `exit` line, and a date after it: lines 1 to 4 PASS, as in check-3. **Line 5 must say `0 tied to a planned student, 7 with no owner on record: 7 remain`.** It says FAIL, and `exit 1`, only because of the seven: expected. More than 7 means somebody new pressed the Google button since: tell me the number. Any other FAIL, or any tied account: STOP.

## 5. The seven, for my eyes only

Write `~/mathmaster-accounts/seven.sh`, and **do not run it**:

```
bash ~/mathmaster-accounts/accounts.sh --show-the-seven
```

Tell me: "Open a new terminal window, alone, and type `bash ~/mathmaster-accounts/seven.sh`." It asks me to type `I AM ALONE`, shows seven names and addresses with the dates they were made and last used, and clears the window when I press Enter. It deletes nothing and saves nothing.

Ask me only this: "How many of the seven do you want to keep?" Do not ask who they are.

- **I keep all seven:** run the check once more, so that the record ends in PASS: `bash check.sh check-seven --acknowledge-leftover-accounts 7` (in tmux, from LIVEWORK, with the reviewed flag if it was needed).
- **I want some gone:** nothing here deletes them. I do it myself in the Firebase console, under Authentication, one at a time. Afterwards the same check runs with the number that is left, or with no flag if none is.

## 6. The report, and STOP

```
Script sha256 as expected (yes/no); check-3 passed (yes/no):
LIVEWORK, the last name of the folder only:
Dry run: there now / already gone / used since the purge / switched off:
My yes, word for word, and its time (UTC):
DONE line; runs needed:
Line 5 afterwards, as printed; lines 1 to 4:
The seven: how many I keep; last check's last line:
Every STOP, refusal or surprise, word for word:
```

Keep `~/mathmaster-accounts` and the purge's folder, unchanged, until 30 June 2027. Then STOP. The next release is another page and another yes.
