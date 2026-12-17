# Pasted-list rostering: why each box

The pasted-list rostering lane (`claude/lane-pasted-list-rostering`, on `main` at `95d3880e8`; design `docs/plans/2026-12-17-pasted-list-rostering-design.md`). One switch, off as shipped: `PASTED_LIST_ROSTERING` in `src/platform/admin/pastedRosterSwitch.js`, with its row in "The switches". No file under `functions/` changes; `node scripts/functions-manifest.mjs --compare origin/main` reports the functions identical.

Boxes: (b) 7, (c) 6. None (a), none (d), none (e).

- **(b) behind the switch, or loaded by nothing:** the switch itself; the "Paste a list…" button and its open state, both drawn or set only with the switch on; the dialog's `lazy(import())` declaration and its render, requested only when the button is pressed; the dialog (`src/components/admin/PastedRosterDialog.jsx`) and its model (`src/platform/admin/pastedRosterModel.js`), which nothing else imports. Held by `tests/platform/pastedRosterSwitch.test.mjs`: the switch is off as shipped; off, the root administrator sees the single form and no button; none of the new modules, nor `SignInAccess.jsx` itself, is in the sign-in, student, teacher or App first load; nothing else in `src/` imports the dialog or its model.
- **(c) no behaviour change for today's district:** the single "Create student account" form's check moved, unchanged, into `checkNewStudentAccount` (`src/platform/admin/newStudentAccountInput.js`), and the form asks it in the three places it was written inline (the submit guard, the button's `disabled` and its dimming); its visibility condition `adminMode && isRootAdmin` is named once, `canCreateStudents`, so "Paste a list" can follow the very same condition. Same inputs, same answer, same people: `tests/platform/pastedRosterValidation.test.mjs` checks every branch against the old inline expression and that no inline copy is left; `pastedRosterSwitch.test.mjs` draws the form for the root administrator and not for a teacher or a non-root administrator.

## Nothing in any first load, byte for byte (audit two, change 7)

Measured on 2026-12-17 against `main` at `62d65bd54`. Both trees built with the stamp held fixed
(`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, as `npm run budget:exact`
does); the first-load files of each are the union of `criticalPaths(manifest)` (`scripts/lib/firstLoadBudget.mjs`:
signIn, studentHome, teacherHome); in every file name and every file's text a content hash (`-XXXXXXXX.js|.css`) is
replaced by `-HASH`; then each file is compared byte for byte.

- Before the change (the first cut): 227 first-load files, **1 differed**: `studentScreenPrefetch-*.js`, 37,565 → 37,609
  bytes, a preload-list entry naming a new shared chunk, `newStudentAccountInput` (the single form's check, imported by
  both Sign-in Access and the dialog).
- After: the check is imported by `SignInAccess.jsx` alone and handed to the dialog, so it stays in Sign-in Access's
  chunk. **227 first-load files, 0 differ.** (Compared by raw name, 58 of 262 files differ only because Sign-in Access's
  own chunk has a new hash and other files name it; with hashes blanked they are identical.)
- `pastedRosterSwitch.test.mjs` holds the cause: only `SignInAccess.jsx` imports `newStudentAccountInput.js`.
