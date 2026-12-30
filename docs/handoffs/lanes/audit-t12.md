# Audit, track 12: a low-memory Chromebook, the heaviest five screens

**State:** ready, no piece received yet. No verdict given.

## What was set up (30 December 2026)

- Base read and built: `ad2e1ba374aa` (tree `e0e6a530627c`) of `claude/lane-after-release-set`. The branch moved to `225bf1b91d64` while this
  was running; each piece will be judged on the base its lane names.
- `npm ci` at the root and in `functions/`: both exit 0.
- Shared sealed rig, commit `8590bdb9345e`: started twice (plain, and with `SCHOOL=1`), each ended in "proved". No `!!! REACHED` line in its logs.
- First load on `ad2e1ba374aa` by `measure.mjs`: sign-in 138,273 / student Home 663,035 / teacher Home 789,202 (gzip bytes).

## This audit's own measure

`audit-t12/heavy.mjs`, run through the rig's `in.sh`: a fresh browser each run, 1366x768, CI's fonts, processor slowed 4 times. It reads the time
from the action to the screen, live JavaScript memory after forced collection, the page process's own memory (`Pss`), page nodes, listeners.

Trial run on `ad2e1ba374aa`, three runs each, the made-up school's build:

| Screen | Ready, ms | Live JavaScript, MB | Page process, MB | Nodes |
| --- | --- | --- | --- | --- |
| Student Home, from nothing | 2741, 2672, 2982 | 15.5, 15.5, 15.5 | 129, 130, 129 | 809 |
| Student opens a lesson | 1843, 1562, 1497 | 19.3, 19.3, 19.3 | 145, 144, 145 | 1170 |
| Teacher Home, from nothing | 4516, 3682, 4502 | 17.2, 17.2, 17.2 | 147, 147, 146 | 4643 |
| Teacher opens Grade Export | 1115, 1369, 1129 | 17.9, 18.1, 17.9 | 147, 148, 148 | 2099 |

How to read it:

- These four screens only prove the measure works. They are not a finding of which five are heaviest; that is the lane's to show.
- Memory repeats to about 1 MB, so a small saving can be seen. Time varies by about 20 percent between runs, so a small gain in time cannot.
- The made-up school's build holds its stand-ins and lessons too, so its totals are higher than the live app's. Only before against after is meant.
- The processor is slowed; memory is NOT limited. Nothing here shows a tab being discarded on a real 4 GB machine.

## What each piece will be held to

Each patch's sha256, trees rebuilt from the files, every changed line read, tests broken by hand, built site byte for byte the same with a switch off,
the screen driven on the sealed rig, first load measured, and the lane's claimed saving measured again here, three runs before and three after.
A saving that does not repeat here is not counted.

## Not run

No unit suite, lint, ledger, emulator suite or CI browser job: there is no patch to run them on.
