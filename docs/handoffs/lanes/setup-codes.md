# Lane: set-up codes, one switch per district (track 7)

Branch `claude/lane-t07-setup-codes`. Base `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when it was cut.

**Now (2 January):** the owner said yes to SC1 to SC4 (Q1009 to Q1012), and to SC7 before them (Q881), which is SC6 in newer words; SC5 falls away. All of it is built, off, in `slice-patches/set-up-codes-by-district-2/`. With the auditor; the long runs are going.

## The new set (2 January)

Base, by the lanes lead's ruling: `b27256ecaeb3`, the tip of `claude/lane-after-release-set` (tree `a643a2611d11`). On step 1 joined with Monday's list (`05447ce8c30d`) the product's lines go on unchanged, and three records or test lines need joining; the README names them.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| 01 the setting | `15c8ba7272f7` | `4779dae6e458` |
| 02 class code count, no switch (detail with the owner) | `ad38b73917fc` | `61d247926729` |
| 03 by district, off | `f04f8e0556db` | `12c784c88e4f` |
| 04 one first-time line, and the PIN box after a refusal, off | `5f0b5db03223` | `27fc5e7cf25b` |
| 05 the owner's command | `318175182561` | `13ad8498a15f` |

**Withdrawn:** the cut of 03:15 UTC on `05447ce8c30d` (04 was `02885c24b988`).

Run on this base so far: ledger, every hunk boxed and none gone; the PIN box and first-time line in the emulators, 12 of 12. On the withdrawn cut, whose product lines are the same: three districts 34, class code count 8, today's first sign-in tests with the switch on 40, the command 6; the built site with the switch off the base's byte for byte (809 files). In a real browser on the sealed rig the offered PIN box works; that journey's last part failed on its own set-up, is mended, and is to be run again.

Running now, on this base: the whole unit suite, the rest of the deliberate breaks, the emulator suites CI would choose, and nine browser jobs.

**On a recommendation, not yet the owner's (SC8):** the words "Have a PIN already? Type it here. If not, leave this empty." and "Those do not match. Check your student ID, the code and the PIN, or ask your teacher."

# The first set (30 December), on the line before step 1 was joined with Monday

READY then: the auditor said TAKE, nothing owed. The new set replaces it.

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
