# Tools of the worksheet audit

They run from a scratch folder named in each file as `S`, never from here; they are kept because a new container starts without them. Made-up data and built-in lessons only.

- `build9.sh <main> <tag prefix> <worktree>`: lays every patch in order and compares each tree and file with the lane's README.
- `models.mjs`, `pages/`, `pdf.mjs`: every lesson in three exports, printed by the product's own renderer, inside the shared rig's sealed network and only after it says "proved".
- `cnt*.mjs`: the count of what is not on the paper. `imp.mjs`: a built-in question with a short prompt, through the app's own importer.
- `runtests.sh`: every test run goes through it. It refuses an empty list, a name that is no file, and any test outside `tests/platform` and `tests/tools`: `node --test` with an empty list would run every suite in the tree. `full.sh`: the platform suite. `wtests.sh`: the worksheet tests.
- `mutate.mjs` with `n22*.json`: planted faults, with the same refusal.
