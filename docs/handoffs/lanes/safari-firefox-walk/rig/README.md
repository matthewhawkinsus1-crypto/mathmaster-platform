# The emulator rig with a network block

`<scratch>` stands for the folder it ran from. It needs two worktrees of the base commit there: `tree` (as is, plus `walk.firebase.json`) and `demo` (with the demo school's test files and `committedWorkSteps.js` from `claude/district-platform-phase2`), each with `node_modules` linked. Linux, as root: it uses `unshare`.

1. Build: `vite build --config vite.config.mjs` (the real app, on the emulators) and `OUT_DIR=<scratch>/rig/school SOURCEMAP=off vite build --config school.vite.config.mjs` (the demo school).
2. Start, each in the background: `unshare -n python3 netns.py ./rig.sh` (emulators, port 5410) and `unshare -n python3 netns.py ./harness.sh` (dev servers); then `./in.sh harness.pid python3 dummycard.py` and `./in.sh harness.pid node serve-school.mjs <scratch>/rig/school 5420`.
3. `./in.sh ns.pid node seed.mjs`, before every sign-in walk.
4. `./run.sh <chromium|firefox|webkit> [folder of the engines]`: shows the block holds in that engine, then walks all three sizes and signs in.
5. `node differences.mjs <scratch>/walk`: only what differs from Chromium.
6. `ENGINE=... node drivers.mjs <out>` (inside `in.sh harness.pid`): the repository's own drivers, unedited. `OWN=1` runs those that start their own server.

**The block.** `block.mjs` refuses and logs every request that is not to this machine. Behind it, `unshare -n` gives the browser and the emulators a network with no way out. `dummycard.py` adds a card that leads nowhere: without it the browser calls itself offline and the app shows its offline screens.
