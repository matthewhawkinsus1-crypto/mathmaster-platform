# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `fadm-0` | `29f5e924d831efcf2717b5b336366b6224f8fa39` | `e2aff1af48a3a3bfc5e0cc76a0c76ae2f1203b73` | `main` 60a4f37aa | Audited: take |
| `1-browser-uses-the-servers-answer.bundle` | `fadm-1` | `566f371263ced8a718a66e2156d61223c6846bd6` | `e33eb1b3ddb4fae78e52f5ede8c574e5d2a6a7ca` | `fadm-0` (fetch file 0 first) | Audited: take, on this tree |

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
Before the move past #966 and #965, files 0 and 1 together: full platform suite 22,555 tests, 22,553 passed, 0 failed, 2 skipped; callable
boundaries 113 passed; 8 of 8 planted faults caught. The audit's full run with #966 in: 22,561 tests, 22,559 passed, 0 failed, 2 skipped, and
10 of 10 of its own faults caught. On this tree: 420 related tests passed; lint 0; switch ledger 0. No full run on this exact tree yet.
First load as written / as downloaded, in bytes, before to after: sign-in 431,838 / 137,019 to 431,833 / 137,019;
student home 2,169,887 / 706,569 to 2,169,730 / 706,426; teacher home 2,518,584 / 821,140 to 2,518,403 / 820,995.

Nothing here is merged or released.
