# The waiting patches, for main after polish set A

For the integrator's order of 24 December, 14:00 UTC: #990, #991, #992, LATE-ANSWERS-ON-RESULTS, #955, #960, #962, polish set A. That main is tree `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7`; I built it from its parts and got the same. My three joins needed nothing by hand (`b2cea8fbc7a7` after #962).

**Ready to merge, each in its turn (15:55 UTC, 24 December).** The full suite is clean on the firm base with all ten (`1ce4eaa2e80f`): 23,321 pass, 0 fail, 2 skipped. The owner's yes: Q497 (row 459), Q498 (Test tiles, plain words during a Test, and rows 663 and 664).

**Ledger, one patch at a time.** Each patch exits 0 against the one before it. From the firm base in one step, Test tiles and rows 663/664 exit 1 with 5 hunks without a box: Test tiles rewrites lines row 459 adds, and the two together make hunks neither has alone. So Test tiles goes in its own pull request, opened after row 459 is on main; no box is missing.

**The firm base (the integrator, 24 December) is `62ee00308b54`: main after set A, with #993 in.** All ten files apply on it in order, and give the trees under "New trees". They are at place 5 of the landing order, after teacher Home 01 to 08, whose files 01 and 06 share `TeacherHome.jsx`, `NewTeacherHome.jsx` and `TeacherWorkspace.jsx` with row 459, Test tiles, rows 663 and 664 and "Your school". One check of those is due when 01 and 06 are on main; nothing is cut again before then.

| Patch (`slice-patches/after-set-a/`), in order | sha256 | Tree after it | What had to be joined |
|---|---|---|---|
| `ROW-405-timing-off-stays-open` | `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee` | `7f2528f7d9ecf241064b52f51741067a42dba2d1` | none |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT` | `fa9ccfaeba19851ccb504b4e2f3375bf89d78a44750d97541d8d9ee0c52830ae` | `fb29102122a15e8e6fd600a407f0c9617fbd0297` | ledger records only (3) |
| `ROW-236-233-connection-words` | `a1d08d808afc40a1573ebebdb1a98906a64cdb5a8d176f8630dabe9e992c2a3f` | `a5e66c103d24d6d243ebe8e516b402578173efda` | ledger record only (1) |
| `ROW-480-college-and-career-search` | `95a267c2e2bf52a7f2c9ccc48d772e99b5d4b834970e75892ec4b671f6d3aeee` | `95f584aa2160ab113426f1861b10d3d8e906015f` | none |
| `QUESTION-BENCH-LESSONS` | `481b337319441562cae173c3e5ebc4335565f1c268865ee0a634e32d618386b4` | `6fef06c1eb25597ef7e5516d035f24cec17675f7` | none by hand; git places it (neighbouring lines moved) |
| `EXAM-SKILL-CARDS-FIT` | `3bcfaccea1650dad07d6c8d65b0fa18624a1575127532584136d6ced415512e3` | `86c0fc7abcb615b7032f434432a1b18c85304a4a` | none |
| `YOUR-SCHOOL-FIRST-SLICE` | `9d0e68d012f7263710e753a72c5167490f2351b5c6232c5d626b02f806a73801` | `69115526205c4f4df52a9e770e50ebd04d919942` | **by hand: test files only** |
| `ROW-459-morning-after-a-lesson` | `df5d26a7192fd4e7089cea5045e260fa1b395361d1c6c68b44c6ed2387eff2e8` | `895ae0ef174a175e52af9e4d456b6d712872110f` | **by hand: source** |
| `TEST-IN-CLASS-TILES` | `4c10f187a03bb072d672920dbd1bfb02f155901c8de2d0e8e490e14beb2f8614` | `7efdb5bcad52bd2da234570d304aca2e0aa8cd94` | **by hand: source, and one new rule** |
| `ROWS-663-664-STANDARDS-PAGE` | `180545f00aa039b80a9ae9109e2e12c5b9c8bc28644283ac5f20d71d398eb7b1` | `254b8acfee7ed0e25edd7f93fa799551a926228a` | ledger records only (2) |

Row 480's file looks different from the last cut only in where its lines stand; the old file applies too. Use the files here.

## New trees: two more changes before these patches

LATE-ANSWERS-ON-RESULTS was cut again (`770f174d30e3`: inventory, a plan's words and tests), and #993 changes one test file. No program line changed, and no patch or join here touches those five files, so every file above stands. #990, #991 and #992 are on main (`6bb850097`). After LATE-ANSWERS-ON-RESULTS main is the release candidate (`8b7d8fd1b8eb`); then #955 `7081d9e67ad8`, #960 `6595fe097495`, #962 `7843204b6d1a`, set A `62ee00308b54`.

| Patch | Tree in the table above | Tree now |
|---|---|---|
| `ROW-405-timing-off-stays-open` | `7f2528f7d9ec` | `af4f286cd6a0459ff69df2eebc3a0fc6f8f8bf96` |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT` | `fb29102122a1` | `2f9ac16dd98dac75cea033a2eb6889500721bde0` |
| `ROW-236-233-connection-words` | `a5e66c103d24` | `7f898056943b16daa9b184ed513c38555e5a7fb3` |
| `ROW-480-college-and-career-search` | `95f584aa2160` | `e70b173923e8117e9ea6eb2a4cba8f640ec3d2fd` |
| `QUESTION-BENCH-LESSONS` | `6fef06c1eb25` | `73bb39d4e64daa7664c84cbd04a37aa3e84e7390` |
| `EXAM-SKILL-CARDS-FIT` | `86c0fc7abcb6` | `aca1ed427e104cf936be65315fc73b44d256afe7` |
| `YOUR-SCHOOL-FIRST-SLICE` | `69115526205c` | `77c2fbfcbec9884502cb5e3688807f2ea74d40bf` |
| `ROW-459-morning-after-a-lesson` | `895ae0ef174a` | `ec8351a7c0565640f225f881a00bcbbf46806bce` |
| `TEST-IN-CLASS-TILES` | `7efdb5bcad52` | `66627a2bbb715ca4276552360ae614d15bb159a1` |
| `ROWS-663-664-STANDARDS-PAGE` | `254b8acfee7e` | `1ce4eaa2e80f5f78dba692f8c8c69d2837512bb4` |

## The three joined by hand

**"Your school": test files only.** Set A and this patch each taught the browser tests' stand-in server (`fakeFunctions.js`) to list teacher accounts. Set A's is kept: it returns the records on file, as the deployed function does. This patch's walk now puts three accounts there, one revoked, and checks that the page counts two.

**Row 459: both Homes and `homeModel.js`.** Set A shows a student who worked in the class and then left the lesson as "No assignment open · 5 answered". Row 459 drops a record left from an earlier day, and calls nobody late when the class has nothing to open. Both are kept, in this order: yesterday's record goes first, then today's work is read.

**Test tiles: `LiveClassMonitor.jsx`, `NewTeacherHome.jsx`, and one new rule in `liveAttendance.js`.** Joined word for word, a student who did the Warm-Up and then opened the Test would read "No assignment open" in amber while the others read "Not in a lesson", plain. So during a Test that student reads "Not in a lesson" too, plain, and keeps "3 answered". It follows what the owner approved for the tiles (Q456); it is new since the audit.

A new test in `nothingOpen.test.mjs` holds the three together.

**Audit eleven read these three:** "Your school" TAKE; row 459 and Test tiles TAKE WITH ONE CHANGE each, both tests only, both made. Row 459's walk now has a student with yesterday's record on file who worked today and left: with the two steps the other way round it is red in each Home. `nothingOpen.test.mjs` now holds that such a student stays amber when the class simply has nothing open.

## Checks, at the top (`254b8acfee7e`)

- Each file applied to the tree above it gives its own tree. Ledger 0 at each step, lint 0.
- 2,484 related platform tests pass.
- Walks pass: row 459 52, Test tiles 72, standards page 20, "Your school" 104, and set A's `accountsTabNamed`, `leftTheLesson` and `publishedComesFirst`. The new view's parity driver: 27 of 27 at 1366 in light.
- **Test names removed: 0** in every patch and in the three joins. One test in the standards' wording is rewritten under its own name. No test file is deleted.
- Not run in a browser: a student who did the Warm-Up, during a Test. A platform test holds it.

**Full suites:** the clean runs on the older trees are for the standards' wording, rows 236/233, row 480, the Question bench, the skill cards and "Your school" (`slice-patches/after-990/README.md`; "Your school": `bc4cb31c1d09`, 23,097 tests, 23,095 pass, 0 fail, 2 skipped, 13:11 to 14:01 UTC). None ran on the trees above. Row 459's is clean on `88aea8b8f071` (23,306 pass, 0 fail, 2 skipped; 15:03 UTC): the same program lines as the file here, before the two test changes audit eleven asked for.

## First load on Teacher Home, in bytes

| | File names taken out | As built |
|---|---|---|
| Row 459 | +279 | +279 |
| Test tiles | +306 | +265 |
| Rows 663 and 664 | -9 | +35 |

On student Home, with the names taken out: row 459 +2, the others 0.
