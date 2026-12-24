# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `xadm-0` | `02b005605b20b4d41fab28854d6fd60aa945f52b` | `90e313436f91d5d7fceedf131866c079ae7bdd7f` | `main` df50a21a8 | Audited: take. The same change, moved to this `main` |
| `1-browser-uses-the-servers-answer.bundle` | `xadm-1` | `fa33f3d124fe500086f0e8935a35355dd313268b` | `57efa63f8bfcfde3a2e715092e213c83b015f2d4` | `xadm-0` (fetch file 0 first) | Audited: take. The same change, moved to this `main` |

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
On this tree: 1,263 related platform tests passed, 0 failed; lint 0; switch ledger 0 for each file. The full platform suite is running.
The audit's full run was on an earlier tree: 22,561 tests, 22,559 passed, 0 failed, 2 skipped, and 10 of 10 of its own faults caught.
First load as written / as downloaded, in bytes, before to after: sign-in 431,876 / 137,039 to 431,871 / 137,039;
student home 2,170,790 / 707,027 to 2,170,633 / 706,906; teacher home 2,519,860 / 821,721 to 2,519,679 / 821,579.

## Next for pull request #974: after the former-teacher files

#974 joins `main` after #928, #954 and the eleven files in `../former-teacher/`; `main`'s tree is then `e27e203183803cd03c9e0d183449ab699053570f`.
**Wait until those are merged.** Only switch-ledger records conflict; both sides' entries are kept.

1. On #974's head `566f371263ce`: `git merge --no-commit --no-ff <main>`.
2. `git checkout --theirs` and `git add` these 4:
   `docs/plans/switch-ledger/src/App.jsx.json`
   `docs/plans/switch-ledger/src/app/teacher/TeacherWorkspace.jsx.json`
   `docs/plans/switch-ledger/src/components/teacher/PathCoverageAudit.jsx.json`
   `docs/plans/switch-ledger/src/components/teacher/TestCycleControls.jsx.json`
3. `git apply --index JOIN-974-after-the-former-teacher-files.patch` (sha256 `d1015d28e77640b752893f226f697fd477a6cef88dbfe46a15545a04ceed3d0a`).
4. The tree must be `2f851e5fa331bf347b00bf90d33f55e1ad2e83b2`. Ledger 0 against that `main`.

If anything else lands first, for example the late-answers fix, the tree is another one and this join is cut again. The full suite on this
tree is not run yet: it follows once that `main` is real.

Nothing here is merged or released.
