# Lane: set-up codes, one switch per district (track 7)

Branch `claude/lane-t07-setup-codes`. Base `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when it was cut.

**Now: READY.** The auditor says TAKE, nothing owed. Every job CI would run for these files has been run here. All pass but one: the switch ledger job is red on the untouched base too, for the same 4 and 8 hunks, none of them from these patches. 02 and 03 still wait for the integrator's go-ahead on three files.

## The pieces

In `slice-patches/set-up-codes-by-district/`; its README says what each does.

| Patch | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| 01 the setting | `f2bc65c773f3` | `e0e6a530627c` | `d907d1d862d9` | TAKE |
| 02 class code count (detail with the owner) | `21b3160bec77` | `d907d1d862d9` | `4cd2dd47d926` | TAKE; waits for the integrator |
| 03 by district, off | `29134d5e23d6` | `4cd2dd47d926` | `3475e12cbd14` | TAKE; waits for the integrator |

## What was run

On `56161b74e29a`, unless it says otherwise. The end tree `3475e12cbd14` differs from it by four lines in one emulator test file, asked for by the auditor; the set-up codes row and lint of the changed files were run again on it.

| Run | Result |
| --- | --- |
| Set-up codes in two made-up districts and the current one, real callables, emulators | 34 of 34 |
| Class code count, emulators (on 02) | 8 of 8. On the untouched base's functions: the 2 with one district pass, the other 6 are red |
| Near unit tests: every file that runs or reads these functions, on the end tree | 530 of 530; with 02 alone on the base, 512 of 512 |
| All first sign-in emulator tests: 34 + 8 above, today's 39, and the same 39 again with the switch on | 120 of 120 |
| Other emulator suites: callable isolation 5, callable boundaries 168, roster link 20, account merge 16, record district 16, student deletion 78, student purge 53, export and purge 6, readiness 14, two-district rehearsal 28, district records 7 | All pass |
| The whole unit suite | Finished: 25,567 of 25,569 pass, none red, 2 skipped (they need an emulator, and skip themselves without one) |
| CI's audits, both builds, first-load budget and lint, as one job | Passed |
| The built site, against the untouched base's, with the same build stamp | 830 files each, equal byte for byte |
| CI's 8 browser jobs for these files (17 commands), on the shared sealed rig `8590bdb9345e`, on the end tree `3475e12cbd14` | 8 of 8, each proved sealed first |
| Security rules 616, Live Challenge finish 897, and the other 26 suites of CI's list | All pass. The first try was thrown away: a run of mine had emptied the server packages it needs |
| Lint | Exit 0 |
| Switch ledger against main | **Exit 1, and exit 1 on the untouched base.** Every hunk of these patches has a box. The base itself has 4 without a box and 8 gone, the same after. |

**Deliberate breaks:** 23 on the first cut, 2 of them unseen until tests were added. 6 on this cut's new lines: 5 red, and the sixth showed a read that was not needed, now removed. The auditor's own break of the count is red now. Of the auditor's 28 breaks of this cut 27 were red; the last, a refusal that was not counted, is red with the added lines.

**On the cut before this one** (`cc98baa54e8a`), the whole unit suite was stopped, unfinished, at 18,888 passing and 12 red. All 12 were one cause: a test harness lists what these functions may use, and did not list the new file. A second harness had the same gap (6 more). Both are mended in this cut.

**Withdrawn:** 01 `6b243e60c1c8`, `6597ede55333`. 02 `6e2047fabebe`, `9a2d831f51d0`, `acf0bd91ce3d`. 03 `f9f7b9f7e3f9`, `ecd4c3d5432c`, `cde40213eeb5`. This cut answers the auditor's first findings.

## Not run

- The unit suite and the emulator suites were not repeated on the last tree, whose only difference is that one emulator test file.
- Real CI. No pull request was opened.
- Nothing was run with the switch on in a browser: the screens for that wait for questions 4 and 5.

## Questions for the owner (1 to 4 posted by the lanes lead as SC1 to SC4)

1. A new district starts with set-up codes off? Recommend yes. Built so.
2. Only the platform's administrator may turn them on or off for a district? Recommend yes. How to turn it on for another district waits for this.
3. Turned off, codes already given out stop at once, and work again if turned back on before their last day? Recommend yes. Built so.
4. Once districts can differ, may the first-time line read "Enter the code your teacher gave you" for everyone? Recommend yes. Not built.
5. Once districts can differ, show the PIN box to everyone after a code is refused, so a student who already has a PIN can use it? Recommend yes. Not built.
