# Delivery: Home on demand, and Home in the first draw (SV-4-3)

**SUITE_STATE** Behind `NEW_STUDENT_VIEW`, off. Replaces the earlier `SV-4-3` and `SV-4-2c-first-draw`: both changed the same lines.

With the switch on, Home and its frame appear together, with no "Opening…" first, and today's Home is no longer downloaded. The first assignment comes about as soon as today's on a slow processor. **On a slow network it is still about 0.2 s later.**

| | |
| --- | --- |
| File | `slice-patches/SV-4-3-home-on-demand.patch` |
| sha256 | `598bb429e84f625e490918157708d6508a4576b913fe0e43b55d7bbf4f3788e8` |
| Goes on | tree `d0618dda9b8e`: `main` `3c11bfcef`, then rows 1 to 24 of the places lane's copy `cd2309bbf`, with the new `SV-2b-join-hide` (`96080992`) |
| Tree after | `e6b9692276f2cdbe0bd34d69814e3d750217a7a3` (on `main` `32a5b9bb4`, without `SV-2f`: `48adf8600bbf`) |
| Then | `SV-6-3` and `SV-6-4` apply. `SV-6-5` clashes in one ledger record (`lazyScreens.js`), no app code |
| Shared files | `App.jsx` (five folded lines), `lazyScreens.js`, `vite.config.js`; the frame lane's `studentFrameSlot.js` and `StudentFrameChrome.js` |

## Time to the first assignment

Production harness builds, processor slowed four times, nothing cached, medians of nine runs, in milliseconds. `time-to-home-first-work.mjs` is the places lane's script with one more moment.

| | Today | New | New is later by |
| --- | --- | --- | --- |
| Chromebook, first assignment | 1,878 | 1,930 | 52 |
| Phone (390 wide), first assignment | 1,832 | 1,910 | 78 |
| Chromebook, all of Home | 2,413 | 2,388 | -25 |
| Phone, all of Home | 2,349 | 2,348 | -1 |
| Chromebook, 5 Mbps and 60 ms added, first assignment | 5,288 | 5,557 | 269 |
| Phone, the same network, first assignment | 5,396 | 5,565 | 169 |
| Chromebook, the same network, all of Home | 5,855 | 6,073 | 218 |
| Phone, the same network, all of Home | 6,026 | 6,005 | -21 |

- **Is the target met?** Not strictly. Without the network, 52 and 78 ms are inside the spread between runs (about 100). With it, the new view is really later on a Chromebook: it downloads about 30 KB more before Home, in more files.
- Before this work the new Home was 952 ms later on a Chromebook and 670 on a phone (an earlier batch, no network added).
- **What "first assignment" means.** The places lane's script waits for "Linear Relationships — DOL Recovery Check", which today's Home shows early only as a line in "What changed". By that measure: 1,877 today and 2,388 new on a Chromebook, 1,831 and 2,347 on a phone. This table times "Unit 4 Test", the first work a student can start.

## The first load, in bytes

| Student Home | As written | Downloaded (gzip) |
| --- | --- | --- |
| Off, today | 2,173,765 | 709,001 |
| On, before this patch | 2,184,188 | 714,200 |
| On, with it | 2,140,270 | 699,572 |
| On, before, counting the frame and the new Home too (`SV-6-3`) | 2,294,240 | 753,324 |
| On, with it, counted the same way | 2,251,798 | 739,630 |

## How

1. With the switch on, `vite.config.js` resolves App's import of today's Home to a small file that hands over both Homes, each loaded when drawn. A plain fold in `App.jsx` left today's Home in the first load, and bytes behind with the switch off.
2. The frame and the new Home are asked for when App's own file runs, only on a device that may open the new view. Sign-in waits for them beside the student's record, four seconds at most, and not at all when they are here already.
3. The two are drawn in one draw. A frame that cannot be fetched or drawn leaves today's Home.
4. What only today's Home reads (its My Math Path choices) is worked out only when today's Home is drawn.
5. A page opened at another place's address stays on "Opening…" until that place opens, and does not draw Home on the way.

**Tried and left out, no gain:** drawing the lower cards a frame later, and asking for the code from the app's shell.

## Checks

- Off build: 783 files, none differ from `main` `32a5b9bb4` with TV-1. Ledger 0. Lint 0.
- Browser, this tree: screens 78, places 405, frame 100, Grades 89, question 263, bar text 12; all exit 0. (Places, Grades, question and bar text, the timing and the off build are from `main` `32a5b9bb4`, before `SV-2f`; screens and frame ran again on the newest tree.)
- **Firestore reads:** the places lane's check compares every read, query, listener and call with today's in eight places: the same. It failed on my first version (five more reads opening My Path by its address, one more opening Tests), which is why steps 2 and 5 are as they are.
- Planted faults: 14 of 14 caught, and the four for the Class Points message and Live Challenge invite (audit seven's suggested tests, added here).
- `npm run test:platform`: SUITE_NUMBERS
- Not checked: a real Chromebook, the real server, a screen reader.
