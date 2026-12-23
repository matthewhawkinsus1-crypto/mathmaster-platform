# Test addresses, then the administrator's address

One commit a file, in order, for the audit. They are git bundles, not patches: this branch and `main` have changed the same lines
in other files, so the commits cannot sit on it, and a patch would print the removed addresses again.

To read one: `git fetch slice-patches/administrator-address/<file> refs/tags/<tag>`, then `git show FETCH_HEAD`.

| File | Tag | Commit | Tree | On | State |
| --- | --- | --- | --- | --- | --- |
| `0-test-addresses.bundle` | `adm-0` | `17712424926b64e8e39c0a30d8139904e1f29635` | `c0ff45386f5bae8edf0439d61d8b0b360fafd3b6` | `main` 5083a3cd6 | Gated, with the audit |

**0. Test addresses.** 55 files: tests and two certification scripts, no program code. Made-up people now have `example.com` addresses.
Full platform suite 22,485 tests, 22,483 passed, 0 failed, 2 skipped; integration 710, rules 481, deletion 48, district guard 11,
storage rules 8, Path release 4, warm-up 1, all passed; lint 0; switch ledger 0.

Nothing here is merged or released.
