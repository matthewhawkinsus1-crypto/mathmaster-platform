# Delivery: 6.7 KB off a student's Home, every switch off (FL-1)

Today's Home, for every student, not behind a switch. **Nothing on a screen changes.** Asked for by the integrator on 23 December. Audit eleven: take, once a full suite ends on the cut to land. Audit four ran it: 0 fail, nothing owed. Merging needs the owner's yes (Q272).

| | |
| --- | --- |
| File | `slice-patches/FL-1-student-home.patch` |
| sha256 | `5f453c2b27b51acf50d14437dd3c28f06bfcab35aa83ffa6f09d855e1a6ce8fa` |
| Goes on | `main` `44403d0d1`, before `SV-4-4` |
| Tree after | `b1b65a6a534b3a9777c679d5602385cc7632ea7c` |
| **For `main` `e9327740c`** | `slice-patches/FL-1-student-home-main-e9327740c.patch`, sha256 `bdbbf151f5e1e4d3ad1517fa8e496ee1508bbb5791db4936bc28e37ab50d9659`, tree `a22517f78a1550c19dc930c1c0458d3449dab6f3`. The same code and test lines; only the ledger's record for `App.jsx` is joined with the one #924 brought |
| App files | `App.jsx`, `StudentAssignmentResult.jsx`, `frameworkLabels.js` |

| Compressed bytes, every switch off | Before | After | Change |
| --- | --- | --- | --- |
| **Student Home** | 708,638 | 701,741 | **-6,897** |
| **Left before CI's check fails** | **989** | **7,886** | |
| Sign-in | 136,885 | 136,850 | -35 |
| Teacher Home | 822,747 | 815,922 | -6,825 |

As written, student Home goes from 2,176,830 to 2,157,191 bytes. By the lead's figures, #926, #928 and accessibility groups 2 and 3 take the room to 494 over; with this patch that is about 6,400 left. That is adding up, not a build of them together.

On `main` `e9327740c`, built again: 701,728 with the patch, 7,899 left.

## Where the bytes were

| What Home downloaded and never showed | Bytes, by share of file | Why it came |
| --- | --- | --- |
| The list of every SAT, ACT, TSIA2 and ASVAB domain, and which Texas standard belongs to which (`examDomainRegistry.js`, `teksExamCrosswalk.js`) | 4,176 | Home needs the exams' four names, and read their keys from it |
| Reading which skill a question is for (`contract/alignments.js`) | 2,281 | "Practice this skill" on the result page. It brought the list above too |
| Which skill that button opens (`assignmentPathLaunch.js`) | 580 | The same button |

The two cuts work only together, because each kept the exam list in. So one patch, and one saving.

1. `frameworkLabels.js` writes its four keys out. A test holds them to the registry's.
2. The result page works out the skill for its own button, by the same rule from the same assignment, question and section. App did that and handed it over. The code now comes with the result page, which Home already fetches while the browser is idle.

No accessibility support moved. Nothing on Home comes later than it did.

## Checks

- **The same walk on `main`'s build and this one,** production builds, 1366 and 390 wide, light and dark: Home, three result pages, and "Practice this skill" pressed. Words, buttons and addresses are the same, and so is every picture but one per size. That one, the first result page, differs only by which build is walked second: swap the order and the difference swaps too. Walked one at a time, the two pictures are identical. Home's layout shift is 0.000 on both.
- **`npm run test:platform`: 22,161 tests, 22,159 pass, 0 fail, 2 skipped** (tree `b1b65a6a534b`). On the `e9327740c` cut: ledger 0, lint 0, and audit four's full suite: 22,161 tests, 22,159 pass, 0 fail, 2 skipped (tree `a22517f78a15`).
- **Shared walks:** the result page's (`studentResultUpNext`), the teacher journeys, Warm-Up reopen, extra time on the DOL, drafts across devices, and the student bar's text sizes: exit 0.
- **One shared walk exits 1, on `main` too:** `recoveryDraftCrossDeviceJourneys` fails six "no page errors" checks, because something it asks for is refused (403) on this machine. Plain `main` `44403d0d1` fails the same six, with every other check the same. What is refused was not traced; the likely cause is this machine's closed network.
- Related tests: 3,380, 0 fail. Planted faults: 9 of 9 caught.
- Lint 0. Switch ledger 0 (box c, no behaviour change).
- Three tests that read App's source now read the result page's, and two new ones press the real button and hold the exam list out of the first load.
- Applies to #926 and #928 as they are. On #925, on `main` since #924, and on the places lane's copy `e5d551e61` the code and tests apply; only the ledger's record for `App.jsx` needs both lists joined.
- **With the new student view:** `SV-4-4` must land after it. Between the two, and only with that switch on, "Practice this skill" on the new assignment page opens no skill.
- **Firestore reads:** none added or removed.
- Not checked: a real Chromebook, the real server, a screen reader.

## If more room is wanted later

Loading an open assignment's screen when Home is up saves about 17 KB more. It is in `SV-4-4` for the new view, tested. The cost: a student who presses Continue the instant Home appears sees the assignment's frame about half a second later on a slow network. That is a change a student could notice, so it is not here.
