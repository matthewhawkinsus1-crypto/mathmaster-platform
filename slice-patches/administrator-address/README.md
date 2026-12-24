# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `xadm-0` | `02b005605b20b4d41fab28854d6fd60aa945f52b` | `90e313436f91d5d7fceedf131866c079ae7bdd7f` | `main` df50a21a8 | Audited: take. The same change, moved to this `main` |
| `1-browser-uses-the-servers-answer.bundle` | `xadm-1` | `fa33f3d124fe500086f0e8935a35355dd313268b` | `57efa63f8bfcfde3a2e715092e213c83b015f2d4` | `xadm-0` (fetch file 0 first) | Audited: take. The same change, moved to this `main` |
| `2-the-server-knows-a-fingerprint.bundle` | `xadm-2` | `e9231660a0b53ecaa188ea261c0ee83ff7716173` | `f8ce17487e41a591bac71bb20e6fea494e011c7c` | `xadm-1` | For audit seven to read |
| `3-the-documents.bundle` | `xadm-3` | `f746bac24379c6852c4b75128ad5bf6498376352` | `966d8097b3f8473911660233766d3be54094d421` | `xadm-2` | For audit seven to read |

**0. Test addresses.** 55 files: tests and two certification scripts, no program code. Made-up people now have `example.com` addresses.
On the earlier `main` 5083a3cd6: full platform suite 22,485 tests, 22,483 passed, 0 failed, 2 skipped; integration 710, rules 481, deletion 48, district guard 11,
storage rules 8, Path release 4, warm-up 1, all passed; lint 0; switch ledger 0.

**1. The browser uses the server's answer.** The app shows Administration when the sign-in's labels say administrator or the server
does, and no longer compares an address itself. The server still decides every request; its check is unchanged here.
Never locked out: the present administrator is recognised by the server as today, tested also with out-of-date labels. Nobody else let in:
an ordinary teacher sees no Administration, tested, and the server refuses them whatever the browser shows.
New tests run the sign-in itself, and draw the Test controls from the dashboard down for an administrator and a teacher.
**Joined by hand** after #964, #925 and #926: `TeacherWorkspace.jsx` keeps #926's administrator labels beside the server's answer; the
dashboard keeps #926's heading and passes the answer on; the browser tests' stand-in functions keep both sides.
Moved from 60a4f37aa to `main` df50a21a8 on 24 December, after nine merges. Every added and removed line of code and tests is the same as in
the audited files; only the switch-ledger record `docs/plans/switch-ledger/src/App.jsx.json` was joined by hand.
On this tree: 1,263 related platform tests passed, 0 failed; lint 0; switch ledger 0 for each file. Full platform suite on this tree: 22,903 tests, 22,901 passed, 0 failed, 2 skipped.
The audit's full run was on an earlier tree: 22,561 tests, 22,559 passed, 0 failed, 2 skipped, and 10 of 10 of its own faults caught.
First load as written / as downloaded, in bytes, before to after: sign-in 431,876 / 137,039 to 431,871 / 137,039;
student home 2,170,790 / 707,027 to 2,170,633 / 706,906; teacher home 2,519,860 / 821,721 to 2,519,679 / 821,579.

**2. The server knows a fingerprint, not an address.** The administrator is held as the SHA-256 of the account's address, in
`functions/shared/rolePolicyIdentity.cjs`. Every server check asks that file. The browser does not get it. A fingerprint keeps the address
out of the code; it does not hide it from someone who guesses the address and tries it.
- **Never locked out:** the same account passes every check, however its address is typed. The fingerprint is in the code, not in a
  setting, so a missing setting cannot leave the platform with no administrator. It was compared with the address the server holds today: they match.
  Tests in `tests/platform/adminAuthority.test.mjs`: the two that begin "NEVER LOCKED OUT".
- **Nobody else let in:** a near miss, an empty address, the fingerprint typed as an address, and the right address without the
  administrator's labels are all refused, in both functions codebases. Tests in the same file: the two that begin "NOBODY ELSE".
- A refusal names the account the person is on and no longer prints the administrator's. That wording is the one thing a person can see.
- The pre-production reset had the administrator in its list of protected accounts and also asked the check beside it. Only the check is
  left, so the account is still protected, and one assertion about the list went with it.
- Tests use a made-up administrator (`tests/support/standInAdministrator.mjs`). `answerFormKeyServerUnchanged.expected.json` was recorded
  again on the code before and after: the same bytes.

**3. The documents.** They no longer name the address, and `docs/authentication.md` says how to change the administrator. A test fails if any
file in the repository writes the address. No program code.

Files 2 and 3, each on its own tree: full platform suite 22,906 tests, 22,904 passed, 0 failed, 2 skipped; lint 0; switch ledger 0. Nineteen
emulator suites passed, 0 failed (integration 710, rules 481, boundaries 132 among them), on the cut before three operator scripts and one
test's list were put right; no server code has changed since. First load the same as file 1, byte for byte in size, for all three screens.
They follow #974, and are moved again once that `main` is real. Each needs the owner's own yes to merge and to release.

**At the next cut of file 2** (what the audit found by joining it with the approved stack; git gives no conflict for any of these):
1. Fold in `NEXT-CUT-no-server-file-names-the-old-constant.patch` (sha256 `5181b591eaf45ff0ea56f9a4c689c5bd2ebcb9808982ae409d74d068cbd64c57`, applies on `xadm-3`): a test that
   fails when a server file names the old constant. Two planted faults, one in each functions codebase, both caught.
2. `functions/gradingFunctions.js` (`reviewLateAnswers`) still passes the old constant: take it out.
3. Five newer test files take the made-up administrator instead: `accessMoves`, `studentMovedTest`, `studentsTaughtNow`,
   `studentAccountMerge/periodMigrationMoves` and `callableBoundaries/lateArrivals`.

## #961, then #974: after polish set A

The lead's order, 24 December 2026: #990, #991, #955, #960, #962, polish set A, then these two. That `main` was rebuilt here and gives the
tree the polish lane states, `c8c7f3daa0b0b8f90c34019446260c81ce04a128`. This replaces the earlier join for #974.

| Pull request | Head | Patch | sha256 | Tree when joined |
| --- | --- | --- | --- | --- |
| #961 | `ec3dded0d59d` | `JOIN-961-after-set-A.patch` | `b4270192d26552430fab3b14ca950bd3c4ed71dd8500b744f66fbc7aa90c65b7` | `1e9a32b66e26a5082bf98d10c13114a6146b7aa0` |
| #974 | `566f371263ce` | `JOIN-974-after-961.patch` | `fd638f8fd91af49f42224c3a3b49291b411bd30f6a20628830a45d51da8b686d` | `21cb00fd8a003240df86313cd9522fce8e36d1ec` (on `main` without #961: `ed8ca6be9b87cddf5cd4e6febee5febcaa987789`) |

For each: on the head, `git merge --no-commit --no-ff <main>`; `git checkout --theirs` and `git add` every file git names as a conflict;
`git apply --index` the patch; `git write-tree` must give the tree above.

- **#961:** one switch-ledger record conflicts, `PathResponseFields.jsx.json`.
- **#974:** five switch-ledger records and **one source file**, `src/app/teacher/TeacherWorkspace.jsx`: #974 takes out the import of the
  address check, and set A adds `classHasBegun` to the import on the next line. Both are kept.

Ledger 0 for each on the one before; lint 0. The full suite with both on is running.

Nothing here is merged or released.
