# Teacher settings, step 2: the patches

The page: `docs/handoffs/lanes/teacher-settings-step-2.md`. Everything is behind `LESSON_RULES`, which is off. Two parts, because `firestore.rules` is being cut again on another branch.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `main` at `7205e19b49f0`) | | `3e2cb4993522dea684bded04eda8e32eee6b2082` |
| `01-teacher-settings-step-2.patch` | `4a0c7ac41c5dc7ab119f31de31cca6507c022cf5569268d1bf8b9d3bc1fe7990` | `df72f270c8f85e8a3930e843b48b053b6eca8b05` |
| `02-lesson-rules-refused-from-a-browser.patch` | `17c15f52c6d86c6eeeb3669cf598dd4a564a79ce42aedecbb9bd87a86c60d42f` | `9ca5d69e4a7290eaa1d0f6a611a90d666bfd05ee` |

The tree is `git write-tree` after `git apply --index`. Part 02 touches `firestore.rules` and one rules test, and nothing in part 01 needs it while the switch is off. **It must be live before the switch is turned on.**

**Cut again after an audit.** A lesson given to a class, taken off it and given again now has the rules of the first giving, whatever order the events come in. Leave some days between the release and the switch: a browser tab opened before it cannot copy a lesson that has rules until it is refreshed.

## Results on the end tree

| Check | Result |
|---|---|
| `npm run test:platform` | exit 0, in 16 shards: 24,724 tests, 24,722 pass, 2 skipped, 0 fail |
| Emulator: the record's district (nine triggers, and the new one on a real database, on and off) | 15 pass, 0 fail |
| Emulator: district backfill, and its undo | 11 and 3 pass, 0 fail (on the first cut) |
| Emulator: rules | 496 pass, 0 fail |
| Switch ledger; lint | 0; no error |
| Broken on purpose | first cut: 15 of 16 caught, and the needless check behind the 16th taken out. The audit's six in the new lines: five caught; the sixth changes no end result |
| Build, switch off | 779 files each; but for file-name hashes, one differs: `assignmentPrivacy.js`, 1,090 to 1,111 bytes (a copied lesson leaves its rules behind) |

## First load, gzip bytes (first cut; the second changes only server code)

Base, then this: sign-in 137,459, 137,451. Student Home 665,722, 665,676. Teacher Home 784,220, 784,157. No growth. The browser never reads the switch in this step, so on is the same build.

**Not run:** the browser journeys, since no screen changes; the rest of `tests/integration`.
