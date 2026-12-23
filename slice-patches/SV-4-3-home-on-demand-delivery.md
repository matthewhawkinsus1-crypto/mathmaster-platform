# Delivery: Home on demand, and Home in the first draw (SV-4-3)

**Audit eleven: take, with two more tests; both are in this cut. No app code changed since `8410e667`.** Accepted by the integrator for landing with the switch off; not yet for the switch going on. Behind `NEW_STUDENT_VIEW`, off. Replaces the earlier `SV-4-3` and `SV-4-2c-first-draw`: both changed the same lines.

With the switch on, Home and its frame appear together, with no "Opening…" first, and today's Home is no longer downloaded. The first assignment comes within about 0.15 s of today's on a slow processor. **On a slow network it is still about 0.2 s later.**

| | |
| --- | --- |
| File | `slice-patches/SV-4-3-home-on-demand.patch` |
| sha256 | `ccafdc25c2e360d3da405814bb7124aae40480efbaaca7a54596dd519015a7b6` |
| Goes on | tree `d0618dda9b8e`: `main` `3c11bfcef`, then rows 1 to 24 of the places lane's copy `cd2309bbf`, with the new `SV-2b-join-hide` (`96080992`) |
| Tree after | `037595f7d00dcb7a56de32f5b8d3063651ae084b` |
| Then | `SV-6-3`, `SV-6-4` and `SV-6-5` apply, as the places lane cut them again on this patch |
| Shared files | `App.jsx` (five folded lines), `lazyScreens.js`, `vite.config.js`; the frame lane's `studentFrameSlot.js` and `StudentFrameChrome.js` |

## Time to the first assignment

Production harness builds, processor slowed four times, nothing cached, medians, in milliseconds: 18 runs (two batches of nine, before and after the last change) without a network, nine with one. `time-to-home-first-work.mjs` is the places lane's script with one more moment.

| | Today | New | New is later by |
| --- | --- | --- | --- |
| Chromebook, first assignment | 1,946 | 2,016 | 70 |
| Phone (390 wide), first assignment | 1,898 | 2,043 | 145 |
| Chromebook, all of Home, the two batches | 2,413 / 2,635 | 2,388 / 2,615 | -25 / -20 |
| Phone, all of Home, the two batches | 2,349 / 2,544 | 2,348 / 2,695 | -1 / 151 |
| Chromebook, 5 Mbps and 60 ms added, first assignment | 5,288 | 5,557 | 269 |
| Phone, the same network, first assignment | 5,396 | 5,565 | 169 |
| Chromebook, the same network, all of Home | 5,855 | 6,073 | 218 |
| Phone, the same network, all of Home | 6,026 | 6,005 | -21 |

- **Is the target met?** Not strictly. The two batches gave 52 and -6 ms on a Chromebook, 78 and 327 on a phone, so the runs are too noisy to call the size of the gap. With the network the new Home's median was later in all three batches.
- **It is not the download (correction, 23 December).** This note said the new Home downloads about 30 KB more first. It does not. In the middle one of five runs with the slow network, both had fetched 250 files when the first assignment showed: 1,291,576 bytes today, 1,285,836 new, the last one in at 4,458 and 4,438 ms. The rest, about a second, is the processor running and drawing the page. In those five runs the medians were 5,443 today and 5,561 new, 118 later.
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

- Off build: 783 files, none differ from `main` `3c11bfcef` with SV-0 and TV-1. Ledger 0. Lint 0.
- Browser, this tree: screens 78, frame 110, places 474 of 474 (the places lane's own run, on `main` `870b3d781`, with the cut before, which differs by one screenshot option in the screens check); all exit 0. On an earlier cut, before `SV-2f`: Grades 89, question 263, bar text 12, exit 0.
- **Firestore reads:** the places lane's check compares every read, query, listener and call with today's in eight places: the same. It failed on my first version (five more reads opening My Path by its address, one more opening Tests), which is why steps 2 and 5 are as they are.
- **The two tests audit eleven asked for:** a frame file that cannot be fetched still signs the student in, at once; and a Home that could not load, today's or the new one, does not offer "Back to Home", while Assignments does. Each goes red for the auditor's fault.
- Planted faults: 16 of 16 caught, and the four for the Class Points message and Live Challenge invite (audit seven's suggested tests, added here).
- `npm run test:platform`: running on this cut. On `8410e667`, which lacks only the two tests: 22,255 tests, 22,253 pass, 0 fail, 2 skipped.
- Not checked: a real Chromebook, the real server, a screen reader.
