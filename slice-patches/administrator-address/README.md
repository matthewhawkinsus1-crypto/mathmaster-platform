# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `adm-0` | `17712424926b64e8e39c0a30d8139904e1f29635` | `c0ff45386f5bae8edf0439d61d8b0b360fafd3b6` | `main` 5083a3cd6 | Audited: take |
| `1-browser-uses-the-servers-answer.bundle` | `adm-1` | `bb81129ec6b277da9d8aa92179d91f88c03dadca` | `5a5f7627d1cf09de0b94f0c30e037ff118efef53` | `adm-0` (fetch file 0 first) | Audited: the change is right; to be cut again on `main` after #964, #925 and #926, with more tests |

**0. Test addresses.** 55 files: tests and two certification scripts, no program code. Made-up people now have `example.com` addresses.
Full platform suite 22,485 tests, 22,483 passed, 0 failed, 2 skipped; integration 710, rules 481, deletion 48, district guard 11,
storage rules 8, Path release 4, warm-up 1, all passed; lint 0; switch ledger 0.

**1. The browser uses the server's answer.** The app shows Administration when the sign-in's labels say administrator or the server
does, and no longer compares an address itself. The server still decides every request; its check is unchanged here.
Never locked out: the present administrator is recognised by the server as today, tested also with out-of-date labels. Nobody else let in:
an ordinary teacher sees no Administration, tested, and the server refuses them whatever the browser shows.
Full platform suite 22,489 tests, 22,487 passed, 0 failed, 2 skipped; callable boundaries 113 passed; lint 0; switch ledger 0.
First load as written / as downloaded, in bytes, before to after: sign-in 431,899 / 137,017 to 431,894 / 137,018;
student home 2,169,475 / 706,398 to 2,169,327 / 706,301; teacher home 2,518,208 / 821,011 to 2,518,036 / 820,912.

Nothing here is merged or released.
