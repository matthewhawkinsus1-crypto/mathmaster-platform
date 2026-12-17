# Lane: pasted-list rostering

Branch `claude/lane-pasted-list-rostering`, from `main` at `95d3880e8e98b0069504287c42a5cc2c939ce0cc`, with `main` at
`62d65bd54a1f062552fef6ea2dc4dbebe6795589` merged in (#807 and #806 touch none of this lane's files; the ledger re-run
there). Design: `docs/plans/2026-12-17-pasted-list-rostering-design.md` (with the lead's rulings and go of 2026-12-17,
and audit two's changes). **Re-cut 2026-12-17 on `62d65bd54` with all nine of audit two's changes.**

## For the owner

After the break purge, students can be put back on the roster from a list pasted from a spreadsheet instead of one
form per student: three columns (district/SIS student ID, first name, last name) and one class for the whole list. A
preview checks every row and flags duplicates; nothing is sent until you confirm; accounts are then created one at a
time, each with its own result, and anything not created can be copied or downloaded to try again. **Only the root
administrator can use it, exactly as only the root administrator can create a student today; teachers cannot, and
letting them would need a change on the server.** A list is limited to **200 rows**, because the server checks every
new account against the whole roster, so a long list is sent in parts. It is **off as shipped**
(`PASTED_LIST_ROSTERING`): until it is switched on, no one sees anything new.

Two more things to know. **(d)** A first row whose ID column has no digit (such as `Student ID`) is taken as a header
and ignored; the screen says so before the paste and shows the ignored row in the preview. **(e)** A known limit of
the server as it is on `main`, not of this screen: `createStudentAccount` checks that an ID is free with a read and
then writes, without a transaction, so two creates of the same ID at the same moment could both pass. The screen
sends one row at a time and blocks an ID repeated in the paste; after a row's outcome is unknown it says to check the
roster before sending that row again, and that check is what keeps a second try from doubling an account.

## What was built

- `src/platform/admin/pastedRosterSwitch.js`: `PASTED_LIST_ROSTERING = false`.
- `src/platform/admin/newStudentAccountInput.js`: `checkNewStudentAccount`, the single "Create student account"
  form's own check, moved unchanged; the single form now asks it in its three places.
- `src/platform/admin/pastedRosterModel.js`: parsing (tabs, or commas with quoting; header row; 3 columns; at most
  200 rows), the preview's per-row check, the one-at-a-time sender, the leftover rows (paste-back text and CSV).
- `src/components/admin/PastedRosterDialog.jsx`: the screen (paste → preview → confirm → running → finished or
  stopped), loaded with `lazy(import())` only when opened.
- `src/SignInAccess.jsx`: `canCreateStudents` names the single form's own condition (`adminMode && isRootAdmin`); the
  "Paste a list…" button sits inside that section, and the dialog asks the same condition, both only with the switch
  on.

**What each row is checked against, in order:** 3 columns; `checkNewStudentAccount`; `validateStudentNameInput` (the
check the server runs on create: blocks, with its own words); the same ID twice in the paste (every copy blocked,
leading zeros ignored); already on the roster (`districtIdMatchKeys`, in this class or another; advisory only: a
stale list just means the server refuses the row).

**What it sends:** `teacherAdmin.createStudentAccount({ studentId, firstName, lastName, classId })`, the same object
the single form passes; no district, teacher email or period added (the server's `withCallerDistrict` and
`districtStampFor` do the district, as for the single form). One row at a time; never retried. A refusal shows the
server's reason (`describeAuthError`); `internal`, `unavailable`, `deadline-exceeded`, `unknown`, `cancelled` or a
non-callable failure shows "Outcome unknown: the account may exist…". `already-exists` is a refusal, never unknown.
Progress shows "Sending 7 of 18". Close or Escape while running stops after the row in flight and then lists what was
created, refused and not sent; unmounting sends nothing further; the leave-page warning is on while running.

**What it shows (secrets):** for a created row, the student's name and ID and "is ready for sign-in setup", as the
single form does. `createStudentAccount` returns no PIN, password or token; the screen shows, copies, downloads and
logs none, and has no `console` call. The copy is the three pasted columns; the CSV adds the result and the reason.

**Not done, by design:** no server, rules or index change; no access for teachers; no automatic retry or parallel
sending; no change to existing students; no file upload or per-row class.

## Audit two's changes (re-cut)

1. CSV formula escape pinned (`pastedRosterParse.test.mjs`, "the failures CSV writes a cell … as text").
2. Outcome mapping pinned: the five no-answer codes and non-callable errors → unknown; `already-exists` and six other
   refusals → refused.
3. The button's own line is bound: it asks the switch only (a copied role condition turns the test red), one button,
   one opener.
4. The 200-row limit pinned by value (raising the constant to 2000 turns it red).
5. Confirm once: a ref set before the first await; two clicks in the same tick → one run, one call per row.
6. Rows frozen at Confirm (`confirmedRows`): a refreshed roster during or after the run leaves created rows created;
   before Confirm the preview still follows the roster.
7. First load byte for byte: the single form's check is imported by `SignInAccess.jsx` alone and handed to the dialog
   and the preview, so no shared chunk exists; **227 first-load files, 0 differ from `main` with hashes blanked**
   (method and before/after in `docs/plans/switch-ledger/notes/pasted-list-rostering.md`).
8. The dialog's `lazy()` is declared only with the switch on (`PASTED_LIST_ROSTERING ? lazy(…) : null`); off, Sign-in
   Access's chunk names no dialog. Vite still writes the dialog's file (listed in the build manifest only); nothing loads it.
9. Notes (d) and (e) above; the paste step's wording names the header rule.

## Tests (all in `tests/platform/`)

- `pastedRosterParse.test.mjs` (14): tabs, commas, quoting, `\r\n`, blank lines, header, empty, over 200, column
  counts, bad IDs and blank names in the form's order, no class, names the server's check refuses.
- `pastedRosterValidation.test.mjs` (7): `checkNewStudentAccount` against the old inline expression for every
  branch; the single form and the preview both ask it, no copy left; duplicates in the paste, in this class, in
  another class, a corrected district ID, a combined account; the roster check is advisory.
- `pastedRosterRun.test.mjs` (11): the real dialog through Vite with the rerendering hook shim and a stubbed
  `authService` that holds each call: nothing sent before Confirm; success (in order, one at a time, the single
  form's fields, progress); refusal (server's reason; `already-exists` is refused); mixed (refusal and unknown in the
  middle, later rows sent, none twice, leftover and CSV hold only the failures and no secret); close mid-run; unmount
  mid-run; duplicates never sent; no ready row cannot be confirmed; a double click on Confirm is one run; rows frozen
  at Confirm; before Confirm the preview follows the roster.
- `pastedRosterSwitch.test.mjs` (7): off as shipped; off, no button; on, the button inside the single form's section
  and the dialog drawn; on, no button for a teacher or a non-root administrator; the same condition, not a copy; the
  dialog loaded only on demand from Sign-in Access; none of the new modules (nor `SignInAccess.jsx`) in the sign-in,
  student, teacher or App first load.
- Mutation-checked: removing the stop check, sending without waiting, calling `already-exists` unknown, letting
  duplicates through, dropping the class check, widening the dialog's condition, switching on, and adding a field to
  the call each turn the suite red; and for the re-cut: removing the CSV escape, mapping `internal` to refused, a
  limit of 2000, a copied condition on the button, the dialog importing the check itself, no Confirm guard, and no
  snapshot each turn it red.

## Gates

All run on `228d49c5799eadf328e46f5def26be1bde9973b3` (the branch with `main` at `62d65bd54` merged and audit two's
changes; its tree is the slice's plus this status file and the previous `slice-patches/P.patch`), 2026-12-17:

- `npm run lint`: exit 0 (warnings only, none in this lane's files).
- `npm run ledger:switches` (merge base `62d65bd5`): 13 hunks in 5 files under `src/`, (b) 7, (c) 6, none (a), (d) or
  (e); none gone. Reasons: `docs/plans/switch-ledger/notes/pasted-list-rostering.md`.
- `npm run test:platform`: exit 0; 21,265 tests, 21,262 pass, 0 fail, 3 skipped (skips that were already in the
  suite, none added here).
- `npm run build`: exit 0. Sign-in Access's chunk 27,064 → 27,139 bytes (it now holds `checkNewStudentAccount`); the
  dialog's file 14,494 bytes, loaded by nothing while the switch is off.
- First load, byte for byte (stamp held fixed, hashes blanked, method in the ledger notes): 227 first-load files, 0
  differ from `main` at `62d65bd54`.
- `node scripts/functions-manifest.mjs --compare origin/main`: "268 function(s) at origin/main, 268 in this checkout.
  Every function's definition is identical."

## The slice

`slice-patches/P.patch`: one commit on `62d65bd54a1f062552fef6ea2dc4dbebe6795589` (supersedes the first cut on
`95d3880e8`, `e23ce50c…`, sha256 `63b15b02…`).

| | |
| --- | --- |
| base | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` |
| commit | `6c7cf10b3cc755cf086d479aa689c9ea7f15009e` |
| tree | `ba085f7395da8cae7f25c05652785622ee3bdfc2` (the gated tree of `228d49c5` without this status file and `slice-patches/`) |
| sha256 of `P.patch` | `ffe795d8c73a799d2e69962b82e06b787cb1f35f4f5282e09ce2506ba6138c30` |
| size | 20 files, 1,657 insertions, 3 deletions |

Made with `git commit-tree` from that tree on the base (no branch history rewritten). Checked: `git am
slice-patches/P.patch` on a clean `62d65bd54` worktree gives tree `ba085f73…`. The slice carries the code, the tests,
the design note, the ledger row, records and notes; not this status file or `slice-patches/` (they name the slice).
The commit author is this environment's git identity; the message has no model name, co-author line or session link.

# Slice CSA: createStudentAccount's lock (second task, 2026-12-17)

**The task:** close the limit audit two noted on `main`. `createStudentAccount` checked that an ID is free with plain
reads, then wrote one atomic batch, so two calls for the same ID at the same moment could both create it. The fix had
to stay inside the existing function, with no new function, no rules or index change, and the request and response
unchanged.

**The lock is the sign-in key `studentAliases/{studentIdKey}`** (the lead accepted it in place of `grades/{id}`,
because a text test finds the roster write by its wording and existing tests were to stay unchanged). The key is now
created (`batch.create`), no longer set with merge, inside the existing atomic batch with `grades/{id}` and the audit
line. That batch is every document the function writes, so the losing commit writes nothing. Its ALREADY_EXISTS is
answered with the checks' own `already-exists` and the same words.

**The lead's conditions:**

| Condition | Held by |
| --- | --- |
| No path legitimately writes onto an existing key | `createStudentAccountLock.test.mjs` |
| Two real concurrent calls: exactly one is created, the loser leaves no key, no audit line and sends no invite | `createStudentAccountRace.test.mjs` (emulator), and the harness test for the invite |
| Undoing the fix (set with merge) turns tests red | both files |
| Request, response and manifest identical | met |
| Residuals written down | the notes and below |

**Residuals, for the audit and the owner (named, not fixed):**
1. **The leading-zero rule is still a plain read.** "0015" and "15" are one district number, but two different
   spellings of it sent at the same instant could both pass, because that check is a query, not a lock.
2. **Other writers of a new student's `grades/{id}` that skip the key:**
   - No other server function creates a new student's roster record. `linkGoogleAccount` writes the key with merge,
     but only for an existing record, and `combineStudentAccounts` writes into an existing account.
   - The Firestore rules still let a teacher's browser, or the student's own, create a bare `grades/{id}`. No code
     in `src/` does it today.
   - The pasted-list screen goes through this function.
   - There is no bulk import or transfer-in path in this repository.
3. **Other writers of the sign-in key itself** (audit two). `linkGoogleAccount` (`classroomFunctions.js`) and
   `studentSignIn` through `resolveCanonicalStudentId` (`accountsFunctions.js`) both write the key with merge after
   proving the student, and neither takes the lock. The second writes the key even when no roster record matches.
   The sign-in is then refused, the key stays, and a later create for that ID is refused (already true before this
   change). A real student reaches that today only with a PIN credential and no roster record:
   - (a) by doing first-time setup during the seconds between two stages of their own permanent deletion or purge;
   - (b) through a credential left behind by a roster record removed some other way in the past. A read-only count in
     production would tell; this lane may not run one.
   Typing an unknown ID cannot do it.

Details: `docs/plans/switch-ledger/notes/create-student-account-lock.md`.

**Files:** `functions/accountsFunctions.js` (createStudentAccount only);
`tests/integration/callableBoundaries/createStudentAccountRace.test.mjs` (new, 4 tests);
`tests/platform/createStudentAccountLock.test.mjs` (new, 4 tests); `tests/platform/helpers/serverCallableHarness.mjs`
(the unit harness learned `batch.create` as Firestore means it; no existing test changed); ledger records and notes.

**Gates** were run on the slice's own tree (`main` `62d65bd54` + CSA, tree `768542b0`). The emulator suites and the
rules suite were run on the first cut (tree `f16dd506`); the re-cut adds only a unit test and the notes, so
`functions/`, `firestore.rules` and the integration tests are byte for byte the same in both.

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run ledger:switches` | 6 hunks: (d) 3, (c) 3, none unexplained |
| `npm run test:platform` | 21,230 tests, 0 fail, 2 skipped (already in the suite) |
| `npm run test:rules` | 389 pass |
| `npm run build` | exit 0 |
| `npm run build:firebase` | exit 0 |
| `functions-manifest --compare origin/main` | identical, 268 functions |
| `test:callable-boundaries:emulator` | 77 pass, re-run on the re-cut |
| `test:callable-isolation:emulator` | 5 pass |
| `test:student-deletion:emulator` | 46 pass |
| `test:student-purge:emulator` | 29 pass |
| `test:identity-repair:emulator` | 4 pass |
| `test:record-district:emulator` | 13 pass |

| `slice-patches/CSA.patch` | |
| --- | --- |
| base | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` (main as it stands; #808 not yet merged; CSA touches none of P's files) |
| commit | `611998d8a100e3496b2651c3bc4fd8b7740f3b8b` |
| tree | `768542b023dbdfa1763c2135a92195aab3277a94` |
| sha256 | `122329380fd4c9c2c22474bd446985505527b46b33cda16761add4e75c023fb5` |
| size | 6 files, +378 / -5 |

`git am` on a clean `62d65bd54` gives tree `768542b0`. This supersedes the first cut (`59984be8`, sha256 `0ed3abff…`).
