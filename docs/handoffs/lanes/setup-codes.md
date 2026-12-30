# Lane: set-up codes, one switch per district (track 7)

Branch `claude/lane-t07-setup-codes`. Base `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when it was cut.

**Now:** three patches cut and with the auditor. The long runs are still going. 02 and 03 wait for the integrator's go-ahead on three files.

## The pieces

In `slice-patches/set-up-codes-by-district/`; its README says what each does.

| Patch | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| 01 the setting | `f2bc65c773f3` | `e0e6a530627c` | `d907d1d862d9` | with the auditor |
| 02 class code count (detail with the owner) | `21b3160bec77` | `d907d1d862d9` | `4cd2dd47d926` | with the auditor; waits for the integrator |
| 03 by district, off | `cde40213eeb5` | `4cd2dd47d926` | `56161b74e29a` | with the auditor; waits for the integrator |

## What was run

On the end tree `56161b74e29a`, unless it says otherwise. The two emulator rows were run just before the harness mend, which changes test helpers only.

| Run | Result |
| --- | --- |
| Set-up codes in two made-up districts and the current one, real callables, emulators | 34 of 34 |
| Class code count, emulators (on 02) | 8 of 8. On the untouched base's functions: the 2 with one district pass, the other 6 are red |
| Near unit tests: every file that runs or reads these functions, on the end tree | 530 of 530; with 02 alone on the base, 512 of 512 |
| Lint | Exit 0, on the cut before this one |
| Switch ledger against main | Every hunk of these patches has a box. The base itself has 4 without a box and 8 gone, the same after. |

**Deliberate breaks:** 23 on the first cut, 2 of them unseen until tests were added. 6 on this cut's new lines: 5 red, and the sixth showed a read that was not needed, now removed. The auditor's own break of the count is red now.

**On the cut before this one** (`cc98baa54e8a`), all passing: first sign-in 100, callable isolation 5, callable boundaries 168, roster link 20, account merge 16, record district 16, student deletion 78, student purge 53, export and purge 6, readiness 14, two-district rehearsal 28. The whole unit suite there was stopped, unfinished, at 18,888 passing and 12 red. All 12 were one cause: a test harness lists what these functions may use, and did not list the new file. A second harness had the same gap (6 more). Both are mended in this cut.

**Withdrawn:** 01 `6b243e60c1c8`, `6597ede55333`. 02 `6e2047fabebe`, `9a2d831f51d0`, `acf0bd91ce3d`. 03 `f9f7b9f7e3f9`, `ecd4c3d5432c`. This cut answers the auditor's first findings.

## Not run

- The whole unit suite and the emulator suites on this end tree: running.
- The browser jobs, a build and the first-load measure. Nothing under `src/` or `functions/shared/` changes, and the app is opened only on the sealed rig.

## Questions for the owner (posted by the lanes lead as SC1 to SC4)

1. A new district starts with set-up codes off? Recommend yes. Built so.
2. Only the platform's administrator may turn them on or off for a district? Recommend yes. How to turn it on for another district waits for this.
3. Turned off, codes already given out stop at once, and work again if turned back on before their last day? Recommend yes. Built so.
4. Once districts can differ, may the first-time line read "Enter the code your teacher gave you" for everyone? Recommend yes. Not built.
