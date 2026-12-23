# Delivery: 6.7 KB off a student's Home, every switch off (FL-1)

Today's Home, for every student, not behind a switch. **Nothing on a screen changes.** Shared walks and the full suite are running on this cut; their counts go in at "Checks".

| | |
| --- | --- |
| File | `slice-patches/FL-1-student-home.patch` |
| sha256 | `5f453c2b27b51acf50d14437dd3c28f06bfcab35aa83ffa6f09d855e1a6ce8fa` |
| Goes on | `main` `44403d0d1`, first, before the student-view stack |
| Tree after | `b1b65a6a534b3a9777c679d5602385cc7632ea7c` |
| App files | `App.jsx`, `StudentAssignmentResult.jsx`, `frameworkLabels.js` |

| Compressed bytes, every switch off | Before | After | Change |
| --- | --- | --- | --- |
| **Student Home** | 708,638 | 701,741 | **-6,897** |
| **Left before CI's check fails** | **989** | **7,886** | |
| Sign-in | 136,885 | 136,850 | -35 |
| Teacher Home | 822,747 | 815,922 | -6,825 |

As written, student Home goes from 2,176,830 to 2,157,191 bytes. By the lead's figures, #926, #928 and accessibility groups 2 and 3 take the room to 494 over; with this patch that is about 6,400 left. That is adding up, not a build of them together.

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
- Related tests: 3,380, 0 fail. Planted faults: 9 of 9 caught.
- Lint 0. Switch ledger 0 (box c, no behaviour change).
- Three tests that read App's source now read the result page's, and two new ones press the real button and hold the exam list out of the first load.
- Applies to #926 and #928 as they are. On #925 and on the places lane's copy `e5d551e61` the code and tests apply; only the ledger's record for `App.jsx` needs both lists joined.
- **Firestore reads:** none added or removed.
- Not checked: a real Chromebook, the real server, a screen reader.

## If more room is wanted later

Loading an open assignment's screen when Home is up saves about 17 KB more. It is in `SV-4-4` for the new view, tested. The cost: a student who presses Continue the instant Home appears sees the assignment's frame about half a second later on a slow network. That is a change a student could notice, so it is not here.
