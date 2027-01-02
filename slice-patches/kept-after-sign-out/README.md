# What a shared device keeps after a sign-out

One patch, a pull request of its own, **after Monday's list**. Nothing here is merged before an audit and the owner's yes by number.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `KEPT-AFTER-A-SIGN-OUT.patch` | `261cd45ad920` (Monday's end tree with `19e`) | `c05d5f6688b26e095b0bc85645270f1269853be2` | `91eeda304fa6c7b68ea6496c0959100877af0cb5b3a42d78893c31768dd98ab5` |

**What it does:** what a teacher's sign-out owes is now done on the sign-in page, or as the page next starts, whichever comes first, before the app is drawn for anybody. A sign-out waits no longer than before.

**What stays:** nothing is deleted while any account's work is unsent or another tab is open. Then it stays owed, and the app opens.

**What somebody may notice:** the sign-in page can load once more, or a sign-in says "Finishing sign in…" a little longer. The sign-in holds.

**First load** (sign-in / student Home / teacher Home, compressed): +247 / +243 / +284 bytes, within the budget. The code that deletes comes only when something is owed.

## Checks, 2 January

- `tests/platform/storedCopy.test.mjs`: 29 of 29. Its six new tests fail without the change.
- `npm run test:stored-copy-browser:emulator`, the real app and the real library in a real browser, whole: 30 checks, all green. Three of its scenes fail without the change.
- Two of that script's older scenes now ask for more: what was done on the next Home is done on the sign-in page.
- Switch ledger clean on `261cd45ad920`. Lint without an error in the files it changes.
- The whole platform suite is running.
