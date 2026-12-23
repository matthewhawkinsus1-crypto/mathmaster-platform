# #936's red check: delivery note

One test file. Nothing in the app changes.

- **Base:** the head of pull request #936, `a2a7c7f78f942ca6090db609f75308c792290cc0`.
- **Patch:** `slice-patches/LC-SHARED-DEVICE-CI-FIX.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `ed255d2a49968690083c182cde10d5f80d588c2f`; **tree:** `4873b50e687f0aabc50a2111236747daa07684a4` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `a159f87339745aa3df7c702b651ca7cc54d18a3cca3425e5a5aaa3b115278b4a`.

## Why the check was red

It is this lane's, not a flake. `tests/browser/liveChallengeChoiceKeyboard.mjs` reads the answer a student has locked in from the browser's storage, by its exact key. #936 puts the student in that key. The app saved choice 2 as it should; the test looked under the old name. The lane had not run that driver.

The same rename left the test's "nothing is locked in yet" checks passing without looking at anything.

## The change

- The test reads the key with the student in it.
- "Nothing is locked in yet" now looks for a saved answer under any name, so a later rename cannot empty it.

## What ran

- **The driver, in this container:** main `06dfdc163` passes; #936 fails with CI's own two failures; with the patch, 42 of 42 pass.
- **Planted faults:** the student taken out of the app's key, red; a choice that saves an answer without Lock In, red.
- **Lint:** exit 0. **Switch ledger:** exit 0. It merges with main `c9734b4b6` with no conflict.
- **Other readers of the old key:** the whole-game driver looks by the start of the name, so it still works. The simulated student in `tests/integration/support` keeps its own store and never reads the app's.
- **Not run:** the full platform suite, on this commit.
