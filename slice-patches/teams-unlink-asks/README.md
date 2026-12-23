# Finding 58: emptying the TEAMS section asks before it unlinks the class

- **Base:** `main` `c9734b4b6bbe`. Recut on 23 December; the code is what was audited.
- **Patch:** `teams-unlink-asks.patch`, sha256 `0daeda6940ca0b20be7637aaf53ae31abb4ae57ffd56c7686acbfbf655e80474`, resulting tree `efe6f64a676f`
- **Owner's yes needed:** the new words, listed on `docs/handoffs/lanes/grades-6-8-tools.md`. No switch.

**Before.** Emptying a class's TEAMS section and saving unlinked the class without a word. I did not drive this on `main` separately: planted fault A puts the old behaviour back, and the walk then shows the class unlinked with no question.

**After.** It asks, names the class and its section, and says grades stop going to TEAMS. It opens on "Keep it linked". If nothing is linked, it says "Type a TEAMS section first."

**Checks.** Faults planted: 4 of 4 made a test fail, by unit test and walk. `teamsRemovalJourneys.mjs` step T1 covers it; the other TEAMS walks pass. First load: 0 bytes. The TEAMS screen's file: +136 compressed. The switch ledger exits 0.

**Full test run:** on the earlier base, 22,127 tests, 22,125 passed, 0 failed, 2 skipped. On this one: running.

**Audit nine: TAKE**, with the owner's yes on the words.

**Landing.** With #926, one ledger record stops the merge: keep both sides. If this patch is cut again, the comment in `teamsUnlinkAsks.test.mjs` should name `teamsRemovalJourneys.mjs`.
