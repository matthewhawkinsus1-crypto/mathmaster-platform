# The 27 left-behind sign-in accounts: the prompt for the owner's terminal

**This page is not a yes.** It deletes 27 Google sign-in accounts for good, on the owner's own typed yes. Not run by anybody yet.

**When:** after the 27 December check (check-3) has passed, and **before the next release and before any student is on the roster again**. Then nothing else has changed between the two checks.

**What they are.** Each has the Google address that stood on a purged student's roster row, and was never linked to that student. They have no role and open nothing. Seven more accounts lead to nobody on record: they are **not** deleted here. The owner alone looks at them.

**There is no way back for the 27**, and little is lost: they hold no work and no role. Somebody who presses the Google button again simply gets a new, empty account.

**Tried** on the emulators with made-up people, after the real purge tool had run: the right run; a changed list; a teacher, a linked account and a returned student on the list, each refused; a run killed half-way and a second run; the seven. The purge's check then said `0 tied to a planned student, 7 with no owner`. **Not tried** against Google.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project. One small job: delete exactly 27 sign-in accounts from a list the purge wrote. Nothing else.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes of step 3, only look.
- **Never print, open, copy or edit** a file in the purge's folder, above all `student-purge-leftover-accounts.json`. It is the only thing that still ties these accounts to students. The script reads it itself and prints counts only.
- Step 5 shows people's addresses. **I run it, in a window of my own. You never run it, and never read that window.**
- No name, account id, address or project id in anything you show or report.

## 1. Set up (reads only)

LIVEWORK is the live purge's folder, `~/mathmaster-live-purge-20261226`. Its own files stay as they are; new things go in a new folder.

```
mkdir -m 700 ~/mathmaster-accounts
git -C ~/mathmaster-platform fetch origin claude/preview-new-student-view
git -C ~/mathmaster-platform show fd56d925c8ae3e74f91e49ff4fe0473524d51e86:slice-patches/leftover-accounts/leftover-accounts.mjs > ~/mathmaster-accounts/leftover-accounts.mjs
shasum -a 256 ~/mathmaster-accounts/leftover-accounts.mjs
env | grep -E 'EMULATOR|MATHMASTER_|NODE_OPTIONS'
cd ~/mathmaster-live-purge-20261226 && . ./live.sh && git -C "$CHECKOUT" rev-parse HEAD && git -C "$CHECKOUT" status --porcelain && ls check*.txt && tail -4 "$(ls -t check*.txt | head -1)"
```

Expect: the sha256 `ce27640cfb10df5f78fe2e3a3efeedb3b51ea236f0410b2839dbfd17422a5aac`; nothing from `env`; the commit `2bd2bc82a4496bc877672c108650da6ec64af565` and nothing from `status`; and the newest check is the one of 27 December, ending in a PASS line and `exit 0`. STOP otherwise.

Write `~/mathmaster-accounts/accounts.sh`:

```
cd ~/mathmaster-live-purge-20261226 && . ./live.sh || exit 1
node ~/mathmaster-accounts/leftover-accounts.mjs --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --purge "$OUT" --plan-sha "$PLAN_SHA" --dry-run-sha "$DRY_SHA" "$@"
```

## 2. The dry run (reads only)

```
bash ~/mathmaster-accounts/accounts.sh ; echo "exit $?"
```

Expect `exit 0` and:

- `On the list: 27 tied by their address, all to purged students. 7 with no owner: NOT touched.`
- `Of the 27: 27 there now, 0 already gone. None is staff's, none has a role, no student's record names one.`
- `Used since the purge ended: 0.` Any other number: tell me, and wait. Somebody still opens the site with that account.
- a `FINGERPRINT`

`REFUSED` with any reason: STOP. It protects somebody.

## 3. Show me, and wait for my yes

STOP here. Tell me the numbers of step 2, that this cannot be undone, and that the seven are not touched. Ask for my full name for the receipt. Then wait until I type exactly:

`yes, delete the 27 sign-in accounts`

## 4. Delete them

```
bash ~/mathmaster-accounts/accounts.sh --execute --fingerprint FINGERPRINT --type "DELETE 27 SIGN-IN ACCOUNTS" --operator "MY FULL NAME" --out ~/mathmaster-accounts/run-1 ; echo "exit $?"
```

It takes less than a minute. Expect `DONE: 27 deleted, 0 gone meanwhile, 0 of the 27 left. With no owner, still there: 7 of 7.` and `exit 0`.

**If it was cut off:** the accounts not yet reached are untouched. Run step 2 again: it says how many are left, with a new fingerprint. If that number and those in `run-1/receipt.json` under `deleted` make 27 (count them, do not print them; one may be missing from the receipt), my yes still covers the rest: step 4 once more, with the new fingerprint and `run-2`. **If it says `STOPPED` or `REFUSED`:** STOP and show me.

Then the purge's own check, without the acknowledge flag. If check-3 needed `--reviewed-name-matches NUMBER`, add the same here:

```
cd ~/mathmaster-live-purge-20261226 && tmux new-session -d -s accountscheck -c "$PWD" bash check.sh check-accounts
```

When `check-accounts.txt` holds an `exit` line: lines 1 to 4 PASS, as in check-3. **Line 5 must say `0 tied to a planned student, 7 with no owner on record: 7 remain`.** It says FAIL, and `exit 1`, only because of the seven: expected. More than 7 means somebody new pressed the Google button since: tell me the number. Any other FAIL, or any tied account: STOP.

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
Dry run: there now / already gone / used since the purge:
My yes, word for word, and its time (UTC):
DONE line; runs needed:
Line 5 afterwards, as printed; lines 1 to 4:
The seven: how many I keep; last check's last line:
Every STOP, refusal or surprise, word for word:
```

Keep `~/mathmaster-accounts` and the purge's folder, unchanged, until 30 June 2027. Then STOP. The next release is another page and another yes.
