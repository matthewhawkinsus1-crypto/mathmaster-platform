# Audit of track 10, batch 1: DROPPED, given to another auditor

**This page gives no verdict.** The lanes lead gave the batch to another auditor at 17:49 UTC, 30 December 2026, before I had finished. What follows are my notes as they stood. The near tests and the question driver were stopped before they ended.

By track 1's auditor, on the lanes lead's word of 30 December 2026 (track 10's own auditor could not be started). Branch of this page: `claude/lane-audit-t01`.
**Read:** `claude/lane-safari-firefox-new-views` at `7449dd1968fd`, `slice-patches/safari-firefox-new-views/`.

## Where I stood (not verdicts)

| Patch | sha256 | My reading so far |
| --- | --- | --- |
| 1 SUBMIT-FIRST-IN-THE-PAGE | `2138f62aee7e` | No fault found; the question driver was not finished |
| 2 SAFARI-KEEPS-THE-DOWNLOAD | `a4bee9b44722` | No fault found. No switch. Nobody has seen it in a real Safari |
| 3 SAFARI-DRAG-SELECTS-NO-WORDS | `b55e80fc4139` | No fault found. No switch. Nobody has seen it in a real Safari. It stands on the trial's file 24, Grab the Graph included |
| 4 MONITOR-WORDS-IN-SIGHT | `ab5485d9eaa2` | No fault found; it needs the owner's yes |
| 5 CONTACT-BUTTONS-APART | `8e6ae5708368` | Needs a change, below; then the owner's yes |

**The whole unit suite on the end tree is not run, by the lane or by me. No patch is READY until it is.**

### The change to 5

It adds the 12 px below 640 px of width only, but the export button drops onto its own line, and touches, at wider screens too:

| Width | 390 to 639 | 640, 700, 768 | 800, 834 | 900, 960, 1024 | 1100 and up |
| --- | --- | --- | --- | --- | --- |
| Usual view | dropped, 12 px | **dropped, 0 px** | beside the title | **dropped, 0 px** | beside the title |
| New view | dropped, 12 px | **dropped, 0 px** | **dropped, 0 px** | beside the title | beside the title |

The usual view has two ranges because its side menu appears between them, so one higher number will not do: the space has to follow the button dropping, not the width of the screen. The patch's own test asks for 0 px at 640, 768 and 1024, and has to change with it.

## What I ran

- **Trees rebuilt from the files, all equal:** the trial's 84 files on `225bf1b91d64` `0dfd339e0660`; 1 to 4 each alone; the five in order `69218a40c5cb`. Sums right.
- **Patch 1, switch off:** 746 built files, none differs from the base's. Patches 2 to 5 have no switch.
- **First load:** 133,820 / 629,042 / 758,580 before, 133,820 / 629,041 / 758,579 after.
- **My own breaks: 13, all red.** Two on 1 (the parts not keyed; the order never turned back), four on 2, three on 3, two on 4, two on 5. The new check on 1 is red on the base as well.
- **Ledger 0** in one step from the base; **lint 0.**
- **Near tests,** every file of `tests/platform` that names a changed source file: stopped unfinished.
- **`newStudentViewQuestion.mjs --part=frame`** on the end tree: stopped unfinished. An earlier run failed on page-load timeouts while this machine was overloaded, and was not repeated.

## Driven on the sealed rig, "proved" first (Chromium, CI's fonts)

- **1, laptop, question 1, with an answer typed.** Firefox is not on this machine, so I turned `reading-flow` off in Chromium, which leaves Tab the page's own order. Before: Submit comes last, after More. After: Submit comes after Read aloud and before Undo, where it is drawn. With `reading-flow` on, Tab goes the same way before and after.
- **1, a screen reader's order in Chromium** (the accessibility tree) is the same before and after with an answer typed: 171 lines on question 1; and 94 lines on a phone with none typed. On question 9 one status line differed in one of two runs, by when it was read.
- **1, pixels:** the same on question 1 (laptop and phone). On question 9 only the pulsing dot on Notes differs.
- **1, across a resize** from 1366 to 900 and back: what had focus keeps it, on a tool and on Submit, and the typed answer stays.
- **2, Contacts' export.** Before: the address is let go in the same moment. After: alive at 5 seconds, let go at 40. Same file name and same contents. The other seven screens I read, and did not press.
- **4.** Before, at 390: the words stand from 271 to 489 in a box of 322, cut. After: in sight at 320, 390, 600, 640, 700, 768 and 1366. At 1366 the picture is the same, pixel for pixel.
- **5.** At 390, 0 px before and 12 after. At 1366 only the page's own clock differs.

## Not run

- The whole unit suite, CI's other browser jobs, the emulator suites.
- Real Firefox and Safari's engine: neither is on this machine. The lane's Firefox half saw fault 1 in real Firefox before the patch; nobody has seen it there after.
- Patch 3's drag: read and tested, not driven. Chromium cannot show the fault.
