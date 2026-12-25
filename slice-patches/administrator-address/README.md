# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `xadm-0` | `02b005605b20b4d41fab28854d6fd60aa945f52b` | `90e313436f91d5d7fceedf131866c079ae7bdd7f` | `main` df50a21a8 | Audited: take. The same change, moved to this `main` |
| `1-browser-uses-the-servers-answer.bundle` | `xadm-1` | `fa33f3d124fe500086f0e8935a35355dd313268b` | `57efa63f8bfcfde3a2e715092e213c83b015f2d4` | `xadm-0` (fetch file 0 first) | Audited: take. The same change, moved to this `main` |
| `2-the-server-knows-a-fingerprint.bundle` | `fadm-2` | `71fcc75833f2d28d367743150df243c9491863e3` | `0447c3dce59a213b5cc03222e397bf56ab1f0b56` | `0ebb7031917e`, then stand-ins for #961 and #974 (in the bundle), last `c7cd1d8c0686` | Audited (seven): take. Test names: 3 removed, all rewritten under new names, 7 added |
| `3-the-documents.bundle` | `fadm-3` | `ef7ca4b09cdde10aa4e99d1a51c16d9779b2cc2f` | `23e9bac374fef3301b6af8705c1af440b65ea402` | `fadm-2` (fetch file 2 first) | Audited (seven): take. Test names: 1 removed, rewritten, 1 added |

Files 2 and 3 were cut again on 24 December for the firm base. The full suites on the two together: every emulator suite, 0 failures; lint 0; ledger 0 for each;
platform 23,285 tests, 23,282 pass, 2 skipped, 1 failure. That one, "the places this repository ignores are the allowed ones", found two log files
left in the checkout by an earlier emulator run; on a clean checkout of the same tree its file passes, 13 of 13.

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

## #974, file 2 and file 3 on `main` ec2d0ec5700a (25 December): use this, not the older cuts

One bundle, `ON-MAIN-ec2d0ec57.bundle`, sha256 `0e133ef4813c3f3ac92133507b8c1767f32e1330698dc02545c58925887b04ee`. It needs `main` ec2d0ec5700a and #974's head `566f371263ce`:
`git fetch origin main claude/pr-administration-by-server-answer`, then `git fetch slice-patches/administrator-address/ON-MAIN-ec2d0ec57.bundle 'refs/tags/adm-*:refs/tags/adm-*'`.

| Tag | What | Commit | Tree |
| --- | --- | --- | --- |
| `adm-974` | #974's head with `main` merged in: push it to #974's branch | `17cfaff82d6fbf240475818fe876f4e916914d2e` | `00dabb13b18eaa7098c10e0588e814141011866a` |
| `adm-2` | the server knows a fingerprint | `270655f8945344f5ce9b56efbd4a2af9d59854e8` | `7a6452c5eb02f606be436091ccc2cb3423d75fe2` |
| `adm-3` | the documents | `a35459bcabff9142dfd5f036023e183ada6232fa` | `9e2ee655230e8c282f48c90d5e0416d05d322916` |

- **Joined by hand, in #974 only:** two import lists (`TeacherWorkspace.jsx`, `securityRules.test.mjs`) and the test helper `rerenderingComponent.mjs`, which now takes both sides' options;
  five ledger records. Files 2 and 3 went on with no conflict, and outside the ledger every added and removed line is the audited one.
- **Checked:** ledger 0 from `main` for each and in one step over all three; lint 0. The full runs were on this lane's five waiting pieces together on `main` bbd2fce5a, which differs from the same five here only by #1006:
  platform 23,509 tests, 23,507 passed, 0 failed, 2 skipped; `polish-screens` 54 of 54 steps; integration 754, rules 495, boundaries 152, isolation 5, deletion 78, account merge 15, and the two real-browser rules suites, 0 failed.
- **Audited (seven), 25 December:** made all three trees again, the same; take for each.
- **Waits for:** the owner's own yes to merge and to release each.

## #961 and its step check on `main` 2c5031b6bc70 (25 December): ready

`main` 2c5031b6bc7047caecb3b5410c79b22c8d2b42b9, tree `a1bfe0eb67998ff3925920ee34680e04ca3bfc57`. Nothing was cut again; the steps for #961 are the ones below.

| Step | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| #961 (`ec3dded0d59d`), joined | `JOIN-961-after-set-A.patch` | `b4270192d26552430fab3b14ca950bd3c4ed71dd8500b744f66fbc7aa90c65b7` | `42987e660e8a94cf0784c6a263477706afd5be8b` |
| Its step check, tests only (the question lane's file, the same bytes) | `AFTER-961-CORRECTIONS-STEP-CHECK.patch` | `d17b47ad33e85afaf614bbce076c0f5a271353b5f333e2cd1c4d6189f3777c9a` | `9d21a04da7397698da70ebacd6e751e9a8dc7a95` |

Audit eight made both trees and says take to both. Ledger 0 at each step, lint 0. On the second tree: `showTheStep` every check, `secureResults` 390 of 390,
`secureExamNavigation` 681 of 681, the platform files that name the three components 493 of 493. No full run: no product line was cut again.

The tables below for #974 are for the `main` before this one.

## #961, then #974: after polish set A

The lead's order, 24 December 2026, 14:20 UTC: #990, #991, #992, (#993), LATE-ANSWERS-ON-RESULTS (`770f174d30e3`), #955, #960, #962, polish
set A, then these two. That `main` was rebuilt here. Without #993 every step is the tree the blank-submit lane states.

| `main` after | Without #993 | With #993 after #992 |
| --- | --- | --- |
| #992, then #993 | `e4e4a26f5046db1bc7fab5e472d38e0d1e42489e` | `7bbe1e702889ed6a05825cb9332c93cc829bb4be` |
| LATE-ANSWERS-ON-RESULTS | `465e2491bbad203cf8a74a12eeee4d02e0ec160e` | `8b7d8fd1b8eb860a7763a776e25ea6dd839c43c6` |
| #955 | `ddabccab81523bd4d1d8e32375fcfa0fbfcf6c69` | `7081d9e67ad8865c9e02703c293ca7b1c23b99ce` |
| #960 | `a390ca5530400b602768a29bc836ddb9c2ca5721` | `6595fe0974953ae8fdb5930d4014e36a488ea858` |
| #962 | `dd508debc3b3df99d87e5b123bac2110128bf92c` | `7843204b6d1a453c971a85e2cf18187de05ef237` |
| Polish set A | `e583a335b045875cc7761329a02ed67aa8c96029` | `62ee00308b54f8d055a51159b085b55af858cb23` |
| #961 | `508e9d1304715b848d2125de6512cec47e465811` | `245a6ade783eedfa80cd61a4c1290516ca8a3296` |
| #974 | `16af97960f1e57f513452c1ebbbcacc1f4ee0c7c` | `08de44113bd62d3f51d8294be5ae9ed3d17486bf` |
| #974 if #961 is not there | `dee979ecdcbd057e33ff6ce729510fddc20d578f` | `203a9cf8a6627a552ffd120eb6afa7bb3212c334` |

| Pull request | Head | Patch | sha256 |
| --- | --- | --- | --- |
| #961 | `ec3dded0d59d` | `JOIN-961-after-set-A.patch` | `b4270192d26552430fab3b14ca950bd3c4ed71dd8500b744f66fbc7aa90c65b7` |
| #974 | `566f371263ce` | `JOIN-974-after-961.patch` and one step by hand | `fd638f8fd91af49f42224c3a3b49291b411bd30f6a20628830a45d51da8b686d` |

1. On the pull request's head, `git merge --no-commit --no-ff <main>`.
2. **#974 only, first:** `tests/rules/securityRules.test.mjs` conflicts at its imports. Take out the three marker lines and keep both imports:
   `sed -i '/^<<<<<<< /d;/^=======$/d;/^>>>>>>> /d' tests/rules/securityRules.test.mjs`, then `git add` it.
   **Do not take `main`'s side of this file:** nothing would complain, and #974's change to it would be lost.
3. `git checkout --theirs` and `git add` every other file git names. They must be exactly these; if another is named, stop.
   - #961: the switch-ledger record of `PathResponseFields.jsx`.
   - #974: the switch-ledger records of `App.jsx`, `TeacherWorkspace.jsx`, `TeacherSecureExamDashboard.jsx`, `PathCoverageAudit.jsx` and
     `TestCycleControls.jsx`, and `src/app/teacher/TeacherWorkspace.jsx`.
4. `git apply --index` the patch. `git write-tree` must give the tree above.

Joined by hand: in `TeacherWorkspace.jsx` #974 takes out the import of the address check and set A adds `classHasBegun` on the next line;
both are kept. In `securityRules.test.mjs` LATE-ANSWERS-ON-RESULTS and #974 each add an import at the same place; both are kept.

Every added and removed line outside the switch ledger is the pull request's own. Ledger 0 for each on the one before; lint 0.
`securityRules.test.mjs` on the emulator with both on: 79 of 79 (before LATE-ANSWERS-ON-RESULTS was cut again; not run since). Test names removed: #961 none, 3 added; #974 2, both rewritten under new
names, 8 added in all. On the `main` before this order (`c8c7f3daa0b0`) the trees were `1e9a32b66e26` and `21cb00fd8a00`; the full platform
suite is running on that last one.

Nothing here is merged or released.
