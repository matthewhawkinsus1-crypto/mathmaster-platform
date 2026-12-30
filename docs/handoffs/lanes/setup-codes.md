# Lane: set-up codes, one switch per district (track 7)

Branch `claude/lane-t07-setup-codes`. Base `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when it was cut.

**Now:** three patches cut and with the auditor. The long runs are still going. 02 and 03 wait for the integrator's go-ahead on three files.

## The pieces

In `slice-patches/set-up-codes-by-district/`; its README says what each does.

| Patch | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| 01 the setting | `6597ede55333` | `e0e6a530627c` | `9d7fe70d39d0` | with the auditor |
| 02 class code count (detail with the owner) | `9a2d831f51d0` | `9d7fe70d39d0` | `43c53c70d41d` | with the auditor; waits for the integrator |
| 03 by district, off | `f9f7b9f7e3f9` | `43c53c70d41d` | `3ef584d68782` | with the auditor; waits for the integrator |

## What was run

| Run | Result |
| --- | --- |
| Set-up codes in two made-up districts and the current one, real callables, emulators | 20 of 20 |
| Every first sign-in test, switch on | 39 of 39 |
| Class code count, emulators (on 02) | 2 of 2; red on the untouched base |
| New unit tests | 4 of 4 |
| Deliberate breaks, each seen red | 23 of 23 for the setting; 2 of 2 for the count |
| Switch ledger against main | Every hunk of these patches has a box. The base itself has 4 without a box and 8 gone, the same after. |

**The breaks** were made on the cut before 02 was split out. Two passed unseen at first. The tests they called for are in 03, and both are red now.

**02 was cut again at 16:25 UTC.** `6e2047fabebe` is withdrawn: it broke the repository's rule on how a record's district is written, and the unit suite caught it. What it does is unchanged. 03's file is the same; its end tree moved.

**01 was cut again at 16:40 UTC.** `6b243e60c1c8` is withdrawn: it lacked the new switch's row on the page of every switch. The row is the only change. 02 and 03 are the same files; their trees moved. The runs above were on `cc98baa54e8a`, the same tree without the row; `switchLedger.test.mjs` passes on all three new trees.

## Not run

- The whole unit suite and the other emulator suites: running.
- The browser jobs. No screen changes, and the app is opened only on the sealed rig.

## Questions for the owner (posted by the lanes lead as SC1 to SC4)

1. A new district starts with set-up codes off? Recommend yes. Built so.
2. Only the platform's administrator may turn them on or off for a district? Recommend yes. How to turn it on for another district waits for this.
3. Turned off, codes already given out stop at once, and work again if turned back on before their last day? Recommend yes. Built so.
4. Once districts can differ, may the first-time line read "Enter the code your teacher gave you" for everyone? Recommend yes. Not built.
