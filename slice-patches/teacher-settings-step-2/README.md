# Teacher settings, step 2: the patches

The page: `docs/handoffs/lanes/teacher-settings-step-2.md`. Everything is behind `LESSON_RULES`, which is off. Two parts, because `firestore.rules` is being cut again on another branch.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `main` at `7205e19b49f0`) | | `3e2cb4993522dea684bded04eda8e32eee6b2082` |
| `01-teacher-settings-step-2.patch` | `79ff6c508c95db5e4ea44e4b4dfcb361ee5bbb94022fb544d12ed9cb9e365268` | `52052e3c22b34cb61925ef4f06bbe096ded2006c` |
| `02-lesson-rules-refused-from-a-browser.patch` | `17c15f52c6d86c6eeeb3669cf598dd4a564a79ce42aedecbb9bd87a86c60d42f` | `b5e9be5f2ab60b35e0c720b77aefe655f8124027` |

The tree is `git write-tree` after `git apply --index`. Part 02 touches `firestore.rules` and one rules test, and nothing in part 01 needs it while the switch is off. **It must be live before the switch is turned on.**

## Results on the end tree

| Check | Result |
|---|---|
| `npm run test:platform` | exit 0: 24,722 tests, 24,720 pass, 2 skipped, 0 fail |
| Emulator: the record's district (nine triggers, and the new one on a real database, on and off) | 15 pass, 0 fail |
| Emulator: district backfill, and its undo | 11 and 3 pass, 0 fail |
| Emulator: rules | 496 pass, 0 fail |
| Switch ledger; lint | 0; no error |
| Broken on purpose | 15 of 16 caught. The 16th broke a check that another check made needless; that check was taken out |
| Build, switch off | 779 files each; but for file-name hashes, one differs: `assignmentPrivacy.js`, 1,090 to 1,111 bytes (a copied lesson leaves its rules behind) |

## First load, gzip bytes

Base, then this: sign-in 137,459, 137,451. Student Home 665,722, 665,676. Teacher Home 784,220, 784,157. No growth. The browser never reads the switch in this step, so on is the same build.

**Not run:** the browser journeys, since no screen changes; the rest of `tests/integration`.
