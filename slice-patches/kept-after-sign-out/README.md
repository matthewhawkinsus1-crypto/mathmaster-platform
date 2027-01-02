# What a shared device keeps after a sign-out

One patch, a pull request of its own, **after Monday's list**. Nothing here is merged before an audit and the owner's yes by number.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `KEPT-AFTER-A-SIGN-OUT.patch` | `261cd45ad920` (main since 2 January, `f53ee8e72f1d`) | `c4910b4769e419c7893f317d6105cd5b3be6fd20` | `4610728d52853c9cdbab910b905b8e12e33cdd1f9b7617212757d5e51d2f57fb` |

**What it does:** what a teacher's sign-out owes is now done on the sign-in page, or as the page next starts, whichever comes first, before the app is drawn for anybody. A sign-out waits no longer than before.

**What stays:** nothing is deleted while any account's work is unsent or another tab is open. Then it stays owed, and the app opens. It keeps nobody out: when it cannot be done, the app opens all the same.

**What somebody may notice:** the sign-in page can load once more, or a sign-in says "Finishing sign in…" a little longer. The sign-in holds.

This is the second cut, after audit ten's "take with changes" on the first (`91eeda304fa6`).

## Checks, 2 January

- `tests/platform/storedCopy.test.mjs`: 33 of 33. Six of them fail on the first cut.
- `npm run test:stored-copy-browser:emulator`: whole, all green.
- Switch ledger clean on `261cd45ad920`.
- First load (sign-in / student Home / teacher Home, compressed): +384 / +380 / +417 bytes, within the budget.
- Lint clean. The whole platform suite: 25,268 pass, 0 fail, 2 skipped.
- Audit ten: TAKE.
