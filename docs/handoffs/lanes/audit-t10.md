# Audit, track 10: the launch list in Safari's and Firefox's engines and at a phone's size

Branch `claude/lane-audit-t10`. The lane under audit works on its own branch. Newest first.

## 2026-12-30, 15:20 UTC: ready, waiting for the lane's first piece. No verdict yet

- **Base:** `origin/claude/lane-after-release-set` at `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`. `npm ci` done at the root and in `functions/`.
- **Shared sealed rig** `8590bdb9345e` on that base: started, made its school, 15 of 15 ok, last line "chromium 159.0.8154.112: proved". Stopped again; the checkout was clean.
- **First load of the base**, by `measure.mjs`: sign-in 138,273 / student Home 663,035 / teacher Home 789,202 bytes.
- **Neither Firefox nor WebKit (Safari's engine) is in this container,** and it is set not to download browsers. Not downloaded, not worked around. Until they are here, no fault can be reproduced "in the same engine" by this audit, and no piece that rests on one can get a plain TAKE for that part.
- **Can be judged now, in Chromium:** the patches, trees, tests and breaks, the switch-off build, first load, a phone's size, and "nothing changes at laptop size, pixel for pixel".
- **Not run:** any test suite, any browser job, the rig with `SCHOOL=1`, `PREVIEW=1` or `DRIVERS=1`.
