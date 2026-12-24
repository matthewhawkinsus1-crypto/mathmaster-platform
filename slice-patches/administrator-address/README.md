# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `adm-0` | `293239a9b9525d581532fed808e64382dc343b66` | `e1452c033fe4e20d5320f3a2a9de4784f58f88ce` | `main` 498674247 | Audited: take; the same change, moved to this `main` |
| `1-browser-uses-the-servers-answer.bundle` | `adm-1` | `8fb936b46c931a971238d24b1b91e6e5f845b8b4` | `31a6be5d88a7acf575f778f3ed2974f10b42d815` | `adm-0` (fetch file 0 first) | Audited before the move: the change is right. This cut, with the tests the audit asked for, is to be audited |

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
On this cut, files 0 and 1 together: full platform suite 22,555 tests, 22,553 passed, 0 failed, 2 skipped; callable boundaries 113 passed;
8 of 8 planted faults caught; lint 0; switch ledger 0.
First load as written / as downloaded, in bytes, before to after: sign-in 431,817 / 137,008 to 431,812 / 137,000;
student home 2,169,866 / 706,592 to 2,169,709 / 706,395; teacher home 2,518,563 / 821,173 to 2,518,382 / 820,949.

Nothing here is merged or released.
