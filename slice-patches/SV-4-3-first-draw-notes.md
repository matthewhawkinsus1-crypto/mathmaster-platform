# Delivery: the first draw holds the frame and Home (SV-4-2c-first-draw)

**Working, not gated.** Behind `NEW_STUDENT_VIEW`, off. With the switch on, a student no longer sees "Opening…" before Home, and the first assignment comes about half a second to three quarters of a second sooner than before this patch. It is still a little later than today's.

| | |
| --- | --- |
| File | `slice-patches/SV-4-2c-first-draw.patch` |
| sha256 | `8ee57da9b665aa815d05192dab32307851229c8d140c0fbbbb7c3fd913bbcd2c` |
| Goes on | the seven patches of slices 3 and 4, on `main` `4d3a1e29f` (tree `db8b3bdd`) |
| Tree | `7f528b5d399176e500f88ad6c0f731e8f99133a8` |
| Shared and frame files | `App.jsx` (four folded lines), `lazyScreens.js`, `studentFrameSlot.js`, `StudentFrameChrome.js` |

**Where it should land: last, with `SV-4-3-home-on-demand`.** It clashes with `05-A`, `05-C`, 1c and 2b (mostly ledger records, and the frame's own file), so under them it would make both lanes cut again. It is to be cut again on the finished stack.

## Time to the first assignment

Production harness builds, processor slowed four times, nothing cached, medians of nine runs, in milliseconds. `time-to-home-first-work.mjs` is the places lane's script with one more moment.

| | Today | New, before | New, with this | Still later by |
| --- | --- | --- | --- | --- |
| Chromebook, first assignment | 2,076 | 3,028 | 2,260 | 184 |
| Phone, 390 wide, first assignment | 2,579 | 3,249 | 2,756 | 177 |
| Chromebook, all of Home | 2,733 | 3,479 | 2,791 | 58 |
| Phone, all of Home | 3,220 | 3,613 | 3,337 | 117 |
| Chromebook, 5 Mbps and 60 ms added, first assignment | 5,669 | not timed | 5,789 | 120 |
| Phone, the same network, first assignment | 5,739 | not timed | 5,748 | 9 |

- **The target, no later than today, is not met.** Longer runs of a near-identical build (19 each) gave 118 later on the Chromebook and 68 *earlier* on the phone. The same build's medians move by 100 to 500 between batches, so read what is left as somewhere between nothing and 0.2 s.
- **What "first assignment" means here.** The places lane's script waits for "Linear Relationships — DOL Recovery Check". Today's Home shows those words early only as a line in "What changed"; the work itself comes with the second draw, in both views. By that measure the new Home is 2,791 against 2,075. This table times "Unit 4 Test", the first work a student can start, which both Homes draw first.

## The cause

Not Home's own work, about 35 ms. Today, App's first full draw holds Home. In the new view that draw held "Opening…"; then the frame's file drew the frame; only then was Home's file asked for; and App drew itself again in between, about 170 ms each time.

1. Both files are asked for when App's own file runs, only on a device that may open the new view, and sign-in waits for them beside the student's record, four seconds at most.
2. The frame and Home are drawn in one draw. A frame that is here but cannot be drawn leaves today's Home, before anything is painted.
3. What only today's Home reads (its My Math Path choices, about 50 ms) is worked out only if today's Home is drawn.

**Tried and left out, because they gained nothing:** drawing the ways to raise, My Math Path, the points message and the build stamp a frame later (2,188 against 2,191); asking from the app's shell (5,590 against 5,352 on the slower network: it competes with App). Late Pass was already read after Home has painted. The TEAMS number comes when its answer does, as before. No code was split off, so the first-load bytes are not smaller.

## Checks

- Off build identical to `main` `4d3a1e29f`'s. Ledger 0. Lint 0.
- Browser: 72 checks, exit 0. New: no "Opening…" before Home; a frame that cannot be fetched leaves today's Home.
- Node: 6 new tests in `studentNextTimeToHome.test.mjs`. Mutations: 11 of 11 caught, 10 by the node tests and one by the browser check only.
- `newStudentViewFold.test.mjs` lists App's lines for the new view exactly; its list has the four new ones.
- `npm run test:platform`: **not run.** To run on the final cut.
- Not measured: a real Chromebook, the real server, and the time with `SV-4-3` or the frame lane's patches in.
