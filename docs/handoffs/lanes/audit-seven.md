# Audit seven: verdicts

Independent audit lane for the integrator: the student view slices, then the teacher view patches. Audit six keeps everything else.
Every number below is this lane's own unless it says otherwise. Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

**Interim, 22 December.** Still running: the full platform suite and the browser drivers on everything together, and my planted faults for 1c to 2c, 05-A's third cut, P6 and P7. A verdict marked "so far" waits for them.

| Patch | sha256 | Verdict |
| --- | --- | --- |
| SV-1c frame, SV-1d one full screen | `8595e76737af`, `82521744c2b1` | Not judged yet; the lane has not sent them as gated |
| SV-2a the Late Pass move | `d10ffce94bbe` | Not judged yet |
| SV-2b Grades, SV-2c Late Passes | `093aa9309a6d`, `8d655389f849` | Not judged yet; findings below |
| SV-3-1, SV-3-2 Assignments, SV-3-3 guard | `3623197e666b`, `196ebec0a674`, `f4905ae2d725` | **TAKE WITH CHANGES** |
| SV-4-1, SV-4-2 Home | `615ba8089487`, `d0ad905ecb47` | Nothing owed so far; held until the lane sends it |
| 05-A question frame, third cut | `c2488d197368` | **TAKE WITH CHANGES** so far |
| 05-C the Up place | `45c92eba8a83` | Needs a joined cut on 1c |
| P1 teacher parity | `2c9b3127d91c` | TAKE, with the owner's yes |
| P2 Class → Attendance | `985579f57ff2` | **TAKE WITH CHANGES**, and the owner's yes |
| P3, P4, P5, P6 (new cuts) | `2a1d9598e716`, `13cd8edbd0d5`, `67065f9c32b2`, `720f5599dbef` | Not judged yet |
| P7 Files (CSV) | `18b28be85371` | **TAKE WITH CHANGES** so far |
| X1 extension names | `4cc822a9ca43` | TAKE |
| HELD default flip (new cut) | `4967fa9c45f3` | Stays HELD; needs the owner's yes |

## All of them together

On main `53cb8403c`, in the order 1c, SV-3, SV-4, 05-A, 05-C, P1, P2, X1, 2a, 2b, 2c, 1d, P3 to P7. Every patch also matches its stated sha256 and tree on its own base.

**It does not apply cleanly. A joined cut is owed.** The teacher and student patches do not touch each other. Among the student patches:
1. **Neighbouring rows, keep both sides:** the switch table in the 11 December plan, `ciAreas.mjs`, the browser gates workflow, and the ledger files. After joining, 26 ledger hunks have no box and 7 recorded ones are gone, so the ledger check fails until they are boxed again.
2. **`StudentFrameChrome.js`:** 1c and 05-C change the same line, the Up place. 05-C must keep 1c's "leave full screen, keep the choice".
3. **Two ways to put a new screen in today's place.** 2b brings `newStudentScreen`, SV-3 brings `withNextScreen`, both in `lazyScreens.js`. The lanes' own tests forbid each other: tests 5 and 7 of `newStudentViewFold`, and one in `appShellSplit`, fail together. One way must be chosen.
4. **"Hide grade".** SV-3-3 is written to fail once 2b is there, until the SV-3 and SV-4 screens read the student's choice. That change is still to be made.

**With the student switch off**, all the student patches together build main's own files except one, My Rewards, which is 2a's stated move. First load is the same to the byte as written and, with file names held still, compressed. 05 alone, and SV-3 with SV-4, are identical to `c874fbe1d87f`. Lint and the first-load check exit 0.

## The frame, 1c to 2c (by reading, and against the approved pictures)

The lane's page lists seven departures from the design. These are not on it:
1. The grade panel has no "Open the assignment", and no Google Classroom number.
2. Work open on a Late Pass is not listed under "Raise my grade", on the side panel or the tab. The design puts it first. On a phone the Late Passes come last.
3. On a phone the sections are a table, not the picture's four cards, and the numbers fill most of the first screen.

## 05-A, third cut

Now fixed, by the lane's account: the page opening with its first row under the strip, and focus after a dialog on a phone. Rechecking.

**Owed**
1. **"Tips, in Notes" looks for "Next note"**, which main renamed "Next tip" (#894). The third cut still has the old words. The product is right; the check is not.
2. **A test for Google Classroom's grade**, held by the teacher or hidden by Classroom. On the first cut I removed each rule and every platform test stayed green.
3. **Use the frame's full screen (1d).** This patch still has its own, which remembers nothing.

## SV-3, Assignments and the assignment page

**Owed**
1. **One sentence is untrue** (`StudentNextAssignment.jsx`, near line 221): "Counts what you have answered. Unfinished sections count when the assignment closes." The grade already divides by every required question. On the same screen a student with 100% on the only section they answered sees 17%. The words come from mock-up 03, so tell the owner they were wrong there.
2. **Tests for two held grades.** Showing Classroom's grade, or the Test Cycle breakdown, while the teacher holds feedback left every test green. The code is right today.
3. The joining in items 3 and 4 above.

**Suggested tests** (each fault stayed green): paused work can be continued; "Try again" on a row opens the graded work; the last student's Late Pass uses are kept on a shared Chromebook.

**Reads, counted:** Assignments asks for two things today's view does not, the student's own Late Pass uses and the class's Late Pass policy. The lane says so.

**Ran:** `newStudentViewScreens.mjs`, 69 of 69, with the earlier patches together. Ten faults of mine: five red, five green, as above.

## SV-4, Home

- **Reads, counted:** one more than today, the student's own Late Pass uses, after Home has painted.
- **Suggested tests** (green faults): a hidden projected grade shown; the Class Points celebration missing on a phone; the Live Challenge invite never drawn. Eight faults of mine: five red, those three green.

## Teacher view, P1 to P7 (`c77467689`)

All trees match on `c874fbe1d87f` (last: `32bf934d5303`; the held flip `716f8f06dae3`). Ledger, lint and first-load check exit 0. The earlier P3 to P5 and flip are void: P3 turned two platform tests red.

**P7, owed.** A lesson that reached only one of a class's two TEAMS sections is shown as "In TEAMS" and leaves "To export" (`lessonsSynced` in `filesModel.js` drops the section). I ran it: true. The other section's students then have no grade in TEAMS and nothing says so. Every linked section with a grade must have the lesson, with a test.

**P2, owed: two tests, because both write to the record.** I made a correction on a past day save under today, and I made "Shorten it" keep the extension. Every platform test stayed green for both. The code is right today. Also suggested: the reason a teacher types is not checked as saved.

**P1, suggested:** a test that "No recent session meets the threshold" is not drawn while the sessions are still being read.

**P4, two departures the page should name:** the plan says one filter and *one count*, and only the Library shows a count; the plan moves internal labels into the assignment's details, and P4 writes them on the card in words. Read on the earlier cut; the new one differs in two callback lines.

**Ran on the earlier cuts:** `newTeacherViewParityJourneys.mjs`, both sizes, light and dark: 34 journeys pass, 3 findings on the first run (the lesson strip over its height limit at 1366, in light and dark; one message measured while fading in). Both passed when run again in light. The strip's cause is not established.

## X1

Tree `d62f34e7ea2d` matches, on `c874fbe1d87f`. The app's build is identical. Two faults of mine, both red. Words only; not tried in a real browser.

## Not run

A real Chromebook, a screen reader, real TEAMS, a live account.

## Polish notes

Raised only; none of these holds a patch.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| The same, sideways order (05-A) | On a browser without the newer focus-order rule, Tab reaches the tools before Submit | The order on screen and by keyboard differ | Keyboard students on older browsers |
| Any new student screen | Tab goes through the rail before "Skip to main content" | The skip link comes too late to skip anything | Keyboard students; on main since 1b |
| Attendance, any press (P2) | "Student support note recorded. The event was added to the append-only student support history." beside "Attendance correction saved" | Two messages for one press, one in a programmer's words | Teachers |
| Attendance on a laptop (P2) | The messages cover "Reason and earlier marks" on the rows under them | The next thing to press is hidden | Teachers |
| Attendance on a phone (P2) | An empty band under "Reason and earlier marks" in every row | Long list for few students | Teachers |
| Grades on a phone (2b) | The three numbers are stacked with a five-line sentence, so the list starts at the bottom of the screen; the picture has them in one row | The list is what the student came for | Students, new view |
