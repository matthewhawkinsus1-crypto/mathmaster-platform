# Lane: pasted-list rostering

Branch `claude/lane-pasted-list-rostering`, from `main` at `95d3880e8e98b0069504287c42a5cc2c939ce0cc`. Design:
`docs/plans/2026-12-17-pasted-list-rostering-design.md` (with the lead's rulings and go of 2026-12-17).

## For the owner

After the break purge, students can be put back on the roster from a list pasted from a spreadsheet instead of one
form per student: three columns (district/SIS student ID, first name, last name) and one class for the whole list. A
preview checks every row and flags duplicates; nothing is sent until you confirm; accounts are then created one at a
time, each with its own result, and anything not created can be copied or downloaded to try again. **Only the root
administrator can use it, exactly as only the root administrator can create a student today; teachers cannot, and
letting them would need a change on the server.** A list is limited to **200 rows**, because the server checks every
new account against the whole roster, so a long list is sent in parts. It is **off as shipped**
(`PASTED_LIST_ROSTERING`): until it is switched on, no one sees anything new.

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

## Tests (all in `tests/platform/`)

- `pastedRosterParse.test.mjs` (10): tabs, commas, quoting, `\r\n`, blank lines, header, empty, over 200, column
  counts, bad IDs and blank names in the form's order, no class, names the server's check refuses.
- `pastedRosterValidation.test.mjs` (6): `checkNewStudentAccount` against the old inline expression for every
  branch; the single form and the preview both ask it, no copy left; duplicates in the paste, in this class, in
  another class, a corrected district ID, a combined account; the roster check is advisory.
- `pastedRosterRun.test.mjs` (8): the real dialog through Vite with the rerendering hook shim and a stubbed
  `authService` that holds each call: nothing sent before Confirm; success (in order, one at a time, the single
  form's fields, progress); refusal (server's reason; `already-exists` is refused); mixed (refusal and unknown in the
  middle, later rows sent, none twice, leftover and CSV hold only the failures and no secret); close mid-run; unmount
  mid-run; duplicates never sent; no ready row cannot be confirmed.
- `pastedRosterSwitch.test.mjs` (7): off as shipped; off, no button; on, the button inside the single form's section
  and the dialog drawn; on, no button for a teacher or a non-root administrator; the same condition, not a copy; the
  dialog loaded only on demand from Sign-in Access; none of the new modules (nor `SignInAccess.jsx`) in the sign-in,
  student, teacher or App first load.
- Mutation-checked: removing the stop check, sending without waiting, calling `already-exists` unknown, letting
  duplicates through, dropping the class check, widening the dialog's condition, switching on, and adding a field to
  the call each turn the suite red.

## Gates

All run on `dcf368788c05f5dbb2fff36cb7b748283c1bc99b` (the code the slice carries), 2026-12-17:

- `npm run lint`: exit 0 (warnings only, none in this lane's files).
- `npm run ledger:switches`: 13 hunks in 5 files under `src/`, (b) 7, (c) 6, none (a), (d) or (e); none gone. Reasons:
  `docs/plans/switch-ledger/notes/pasted-list-rostering.md`.
- `npm run test:platform`: exit 0; 21,235 tests, 21,232 pass, 0 fail, 3 skipped (skips that were already in the suite, none
  added here). The first full run had found two real guard failures, both fixed before this run:
  `singleClassGuard.test.mjs` (the model read `classPeriod`; it now asks `classIdsOfStudent`) and
  `teacherIdentityArchitecture.test.mjs` Test I (the preview printed the bare ID; it now shows "ID x").
- `npm run build`: exit 0; `PastedRosterDialog-*.js` is its own chunk (14.2 kB, 5.2 kB gzip); `SignInAccess-*.js`
  27.04 kB, the same as before the change.
- `node scripts/functions-manifest.mjs --compare origin/main`: "268 function(s) at origin/main, 268 in this checkout.
  Every function's definition is identical."


## The slice

`slice-patches/P.patch`: one commit on `95d3880e8e98b0069504287c42a5cc2c939ce0cc`.

| | |
| --- | --- |
| base | `95d3880e8e98b0069504287c42a5cc2c939ce0cc` |
| commit | `e23ce50c584272e07e9904107fe45f4cd46c94a2` |
| tree | `5ad91a0892fa018621f732337c9924983c131e7d` (the tree of the gated code head `dcf368788c05f5dbb2fff36cb7b748283c1bc99b`) |
| sha256 of `P.patch` | `63b15b025b9ae8a2b907da7596a343e749cdfd0af984c8a1c634de893adc925b` |
| size | 20 files, 1,463 insertions, 3 deletions |

The commit was made with `git commit-tree` from that tree on the base (no history of the branch was rewritten).
Checked: `git am slice-patches/P.patch` on a clean `95d3880e8` worktree gives tree `5ad91a08…`. The slice carries the
code, the tests, the design note, the ledger row, records and notes; it does not carry this status file or
`slice-patches/` (they name the slice, so they cannot be in it). The commit author is this environment's git identity;
the message has no model name, co-author line or session link.

