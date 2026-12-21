# Pasted-list rostering: design

**Date:** 2026-12-17
**Lane:** `claude/lane-pasted-list-rostering`, from `main` at `95d3880e8`.
**Status:** design read; the lead said go on 2026-12-17 with the rulings and additions below.

## The lead's rulings and additions (2026-12-17)

1. **Roles:** root administrator only, exactly as today; no server change. The roles lane is moving `createStudentAccount`'s gate to a named list (its option A), and this screen must follow whoever that gate admits. So the button is shown under **the single form's own visibility condition**, named once in `SignInAccess.jsx` (`canCreateStudents`) and used by both, never a copy.
2. **Name check:** `validateStudentNameInput` **blocks** a row (the server refuses it anyway), and the row shows that check's own wording, the same words the server would send.
3. **(a)** The preview's "already in MathMaster" check is advisory: if `access.students` is stale, the server's `already-exists` refusal still shows as **refused**, never as unknown (tested).
4. **(b)** Extracting `checkNewStudentAccount` leaves the single form byte for byte the same for the user: same checks, same order, same (absent) messages; the table of old answers covers every branch.
5. **(c)** Progress while running ("7 of 18"), and after an "outcome unknown" row the screen says plainly that the account may exist.
6. **(d)** The status file carries one paragraph for the owner: who can use it, the 200-row limit and why, and that it is off as shipped.

## What it is for

After the break purge, students have to be put back on the roster. Today that
is one form submission per student. This screen takes a list pasted from a
spreadsheet and creates the accounts by calling the **existing** callable
`createStudentAccount` once per row, through the same client function the
single form uses. No server function, rules file or index is added or changed
(`node scripts/functions-manifest.mjs --compare origin/main` must say
identical).

## Where it sits, and who sees it

- The single form is **"Create student account"** in `src/SignInAccess.jsx`,
  drawn only when `mode === 'admin'` **and** the server reports
  `authority.isRootAdmin === true` (Administration → Accounts,
  `src/app/teacher/administrationView.jsx`). The server agrees:
  `createStudentAccount` starts with `requireRootAdmin`
  (`functions/accountsFunctions.js`).
- So **today only the root administrator can create a student.** Teachers
  cannot, in any screen. The new screen is offered to exactly that role and no
  one else: a button **"Paste a list…"** in the same section, under the same
  condition (`canCreateStudents`, the single form's own, not a copy), shown
  only while the switch is on.
  *The brief says "teachers and administrators must re-roster"; giving
  teachers this would be a new permission (and the server would refuse them
  anyway), so it is not done. Lead: if teachers are meant to roster, that is a
  server change and out of this lane.*
- The screen opens as a dialog (the repo's `Dialog`, like
  `CombineAccountsDialog`), loaded with `lazy(() => import(...))` only when the
  button is pressed. `SignInAccess.jsx` is itself a teacher panel loaded on
  demand (`src/app/lazyScreens.js`), so nothing reaches any first load.

## The switch

- **`PASTED_LIST_ROSTERING`**, a top-level `false` constant in
  `src/platform/admin/pastedRosterSwitch.js` (the repo's form for a browser
  switch: a top-level true/false constant in `src/`, found by
  `tests/platform/switchLedger.test.mjs`). **Off as shipped.**
- Off: the button is not drawn, the dialog's chunk is never requested, and the
  single form behaves exactly as today. On: the button appears for the root
  administrator only.
- Ledger: a row in "The switches" of
  `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`; every hunk
  boxed in `docs/plans/switch-ledger/src/...json`, reasons in
  `docs/plans/switch-ledger/notes/pasted-list-rostering.md`. Expected boxes:
  the new files and the button **(b)** (behind the switch / loaded by
  nothing while off); the single form calling the extracted validation **(c)**
  (same checks, same result).

## Validation: reused, not copied

The single form's check is written inline today, three times, in
`SignInAccess.jsx`: ID matches `/^\d{1,20}$/` after trimming, first and last
name non-blank, a class chosen. It is moved, unchanged, into one pure function,
**`checkNewStudentAccount({ studentId, firstName, lastName, classId })`** in
`src/platform/admin/newStudentAccountInput.js`, and the single form calls it
in those three places (a refactor: same result for every input, held by a
test). The preview calls the same function for every row. It is **handed in**
by `SignInAccess.jsx` (a prop of the dialog, a parameter of the preview), never
imported by the dialog or its model, so it stays in Sign-in Access's chunk and
the build makes no shared chunk of it (audit two, change 7: a shared chunk
added a 48-byte entry to a first-load preload list).

The preview also runs **`validateStudentNameInput`**
(`functions/shared/studentIdentity.mjs`), the shared pure check that
`SignInAccess.jsx` already imports for its name editor and that
`createStudentAccount` runs on the server before creating. A row it refuses
would certainly be refused by the server, so it is marked and not sent.
*Lead: if the preview must be exactly the single form's check and no more,
this second check becomes a warning instead of a block.*

## The paste and the columns

- One row per line. If a line holds a tab, it is split on tabs (what a
  spreadsheet copy gives); otherwise on commas, with `"…"` quoting honoured
  (`"Lee, Jr."`). Blank lines are skipped; `\r\n` is accepted; cells are
  trimmed.
- **Three columns, in this order: District/SIS student ID, First name, Last
  name.** Fewer or more cells on a row is a row error ("expected 3 columns,
  found 4"), never a guess.
- A first row that reads as column headings is a header and is not sent. It must
  name the ID, first name and last name in that order, or the whole paste is
  refused. Any other first row is a row: a blank or wrong ID is shown, counted
  and listed, never dropped (changed 2026-12-21, audit four; at first, any first
  row with no digit in its ID cell was ignored).
- **The class is chosen once** for the whole list, from the same active-class
  list the single form offers (`activeClasses`, from the `listSignInAccess`
  result `SignInAccess` already holds; no new read).
- At most **200 rows** per paste; more is refused before the preview ("paste
  at most 200 rows at a time"), because each server call reads the whole
  roster to check for an existing ID.

## Duplicates, flagged in the preview

- **Inside the paste:** every row whose ID appears more than once is marked
  "appears on rows 3 and 9" and **none of them is sent**, so the person
  decides which is right.
- **Against the roster:** an ID already in the chosen class is marked
  "already in this class"; an ID already in MathMaster in another class is
  marked "already in MathMaster (Period 3 …)". Neither is sent; the server
  would refuse both (`already-exists`). Matching uses `access.students`
  (already loaded), comparing IDs as the server does (trimmed).

## States

Screen: **paste → preview → confirm → running → finished** (or **stopped**).

- *paste:* textarea + class select; "Preview" parses.
- *preview:* a table — row number, ID, first, last, check (ready / the
  problem). Counts: "18 ready, 2 will not be sent". Nothing is sent from here.
- *confirm:* "Create 18 student accounts in Algebra I · Period 2? Each is
  created one at a time. 2 rows will not be sent." Cancel returns to the
  preview.
- *running:* rows are sent **one at a time** (concurrency 1: no two creates
  race the server's existing-ID check, and the server's roster read is not
  multiplied). Each row shows: **not sent yet**, **sending**, **created**,
  **refused — <the server's message>** (via `describeAuthError`, as the
  single form shows it), or **outcome unknown — check the roster before
  sending again** (`internal`, `unavailable`, `deadline-exceeded`, `unknown`,
  `cancelled`: the account may exist). A failed row never stops the rest.
  **Nothing is ever retried automatically.** A "Stop" button stops after the
  row in flight.
- *finished / stopped:* counts (created, refused, unknown, not sent) and two
  actions: **Copy rows that were not created** (ID, first, last, tab-separated,
  ready to paste back) and **Download failures** (CSV with a fourth column, the
  reason). Closing refreshes the account list (`SignInAccess`'s existing
  `refresh` and `onStudentIdentityChanged`).
- **Closing mid-run:** the Close button (and Escape) while running first stops
  further sends, waits for the row in flight to answer, then shows the stopped
  summary naming exactly what was created, what was refused, and which rows
  were **not sent**; a second Close closes. If the screen is unmounted another
  way (tab change), nothing further is sent: the loop checks a stop flag
  before every row. While running, the browser's leave-page warning is on.

## The exact existing functions it calls

- `teacherAdmin.createStudentAccount({ studentId, firstName, lastName,
  classId })` — `src/auth/authService.js`, the same object the single form
  passes (→ callable `createStudentAccount`). Nothing else is sent: no
  district, no teacher email, no period. **District handling:** the single
  form adds none; the server's `withCallerDistrict` and `districtStampFor` do
  it. This screen adds none either.
- `describeAuthError` (same file) for the server's reason.
- `formatStudentLabel` (`src/platform/studentName.js`) for a created row.
- `validateStudentNameInput` (`functions/shared/studentIdentity.mjs`).
- No other call. The roster and classes come from props.

## Secrets

`createStudentAccount` returns no PIN, password or token (it returns the ID,
names, class, period, teacher email and `signInSetupRequired`). The single
form shows "‹name› (ID) was created and is ready for sign-in setup". This
screen shows the same per row: name, ID and "created — ready for sign-in
setup". No PIN, password, token or class join code is shown, copied,
downloaded or logged; there is no `console` call in the new code.

## What it will not do

- No new or changed server function, rules, index or callable argument.
- No access for teachers or anyone but the root administrator.
- No automatic retry, no parallel burst, no "create and update existing".
- No change to an existing student (class moves, names, district IDs).
- No other column order, no file upload (paste only), no class per row.
- No district field, period or teacher email added by the browser.
- Nothing in any first load; nothing drawn while the switch is off.

## Audit two's changes (2026-12-17, re-cut on `main` at `62d65bd54`)

1. The failures CSV's formula escape is pinned by a test.
2. The outcome mapping is pinned: the five no-answer codes and any non-callable
   error are "outcome unknown"; `already-exists` and every other server
   refusal are "refused".
3. The "not a copy" test binds the button's own line: it asks the switch and
   nothing else (who sees it is decided by the section it sits in).
4. The 200-row limit is pinned by value.
5. Confirm is guarded against a double click by a ref set before the first
   await; one run per dialog.
6. The rows are frozen at Confirm: the run, the table and the leftover read
   that snapshot, so a refreshed roster cannot relabel a created row. Before
   Confirm the preview still follows the roster.
7. Nothing reaches any first load, literally: every first-load file is byte for
   byte `main`'s with content hashes blanked (227 files, stamp held fixed; the
   method is in the lane's ledger notes).
8. The dialog's `lazy()` is declared only while the switch is on
   (`PASTED_LIST_ROSTERING ? lazy(…) : null`): off, the build drops it and
   Sign-in Access's chunk names no dialog. Vite still writes the dialog's file
   and lists it in the build manifest; nothing loads it.
9. The screen says, before the paste, that a first row with no digit in its ID
   column is taken as a header and ignored (the preview already showed it as
   ignored); and the status file names the server's known limit below.

**A known limit on `main`, not this lane's:** `createStudentAccount` checks
that an ID is free with a read, then writes a batch, with no transaction. Two
creates of one ID at the same moment could both pass. This screen sends one row
at a time and blocks an ID repeated in the paste, and after an "outcome
unknown" it tells the person to check the roster before sending that row again:
that instruction is what keeps a retry from racing an earlier call that did
reach the server.

## Tests (all under `tests/platform/`, so CI runs them)

1. `pastedRosterParse.test.mjs` — tabs; commas; quoted commas; `\r\n`;
   blank lines; header detection (and a numeric first row kept); too few /
   too many columns; whitespace trimmed; leading zeros kept; non-digit and
   21-digit IDs refused; empty paste; over 200 rows refused; a name the shared
   name check refuses (`Student`, an email, the ID itself).
2. `pastedRosterValidation.test.mjs` — the preview calls
   `checkNewStudentAccount` for every row (anchored, mutation-checked);
   the single form calls the same function in all three places and no inline
   copy of the regex is left; `checkNewStudentAccount` gives the old inline
   answer for a table of inputs; duplicates inside the paste (all copies
   blocked), already in this class, already in another class.
3. `pastedRosterRun.test.mjs` — the component, driven through Vite with the
   rerendering hook shim and `authService` stubbed (the
   `firstLoadTeacherHome.test.mjs` pattern): **success** (every row created,
   one call per ready row, in order, one at a time); **refusal** (server
   message shown on the row); **mixed** (a refusal and an unknown outcome in
   the middle, later rows still sent, no second call for any ID); **close
   mid-run** (no call after the in-flight one; summary lists created / not
   sent); **duplicate** (blocked rows never reach the stub); nothing is sent
   before Confirm; copy and download contain only the failed rows and no
   secret field.
4. `pastedRosterSwitch.test.mjs` — the switch is `false` as shipped; off, the
   button is not drawn (shim render of the admin section); the dialog is
   imported only by `lazy(() => import(...))` from `SignInAccess.jsx`; the new
   modules are in none of `signInGraph()`, `firstLoadGraph()`,
   `teacherFirstLoadGraph()`.
5. Existing: `switchLedger.test.mjs` (the new row), `firstLoadExact` /
   budget tests unchanged.

Gates before pushing: `npm run lint`, `npm run ledger:switches`,
`npm run test:platform`, `npm run build`,
`node scripts/functions-manifest.mjs --compare origin/main` (identical).
