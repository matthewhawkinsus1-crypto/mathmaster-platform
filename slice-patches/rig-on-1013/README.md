# The shared rig on the head of #1013

**How to apply it,** in your copy of the rig at `308fa23a5` (`git log -1` there):

```
git fetch origin claude/lane-walk-new-student-view && git show FETCH_HEAD:slice-patches/rig-on-1013/RIG-MADE-UP-ADMINISTRATOR.patch | git -C <your rig checkout> apply
```

Then `bash start.sh` as before. The last line must still be "proved".

**Also, on this base:** #1013 adds a server package. Run `npm ci` in `functions/` again. With an older `node_modules`, five tests of `anthropicProvider.test.mjs` are red with "Cannot find module '@anthropic-ai/sdk'". That is the copy, not the base.

- **Patch:** `RIG-MADE-UP-ADMINISTRATOR.patch`, sha256 `18a5faafce7ce7c3be8efdbc1692760182f3819dfab46a8e6c6e4d03286e957d`. One new file, and 5 lines added and 2 removed in two others. **The student polish audit: TAKE** (25 December, 18:41 UTC, by message). It ran the proof itself on `3ddc815015ae` and on main `6542e086487e`, 15 of 15 on each, and its own tries at outside hosts were all refused.
- **Why it stopped:** from #974 on, the app keeps a fingerprint of the administrator's address and not the address. `seed.mjs` asked for the address, got nothing, and signed in nobody: "resolveSignedInRole: Sign in first".
- **What it does:** the rig's emulators, in memory, take a made-up address as the administrator, as the repository's own tests do (`tests/support/standInAdministrator.mjs`). No file of the checkout is written.
- **What it does not touch:** the sealed network, the page block, the Node guard, the proxy, and `prove.mjs`. `ci.mjs` does not use it.

**Seen, 25 December 2026:**

| Checkout | School made | Proof |
| --- | --- | --- |
| #1013's head `3ddc815015ae`, without the patch | no: "Sign in first" | not reached |
| #1013's head, with it | yes: 1 teacher, 1 class, 9 students | all 15 lines ok, "proved", refused calls among them |
| an older checkout, which still names an address, with it | yes, the same | all 15 lines ok, "proved" |

A program run with `in.sh` does not know the made-up administrator: only the emulators do. Both checkouts were clean after `stop`. Not run with it: `PREVIEW=1`, `SCHOOL=1`, `DRIVERS=1`, Firefox and WebKit.
