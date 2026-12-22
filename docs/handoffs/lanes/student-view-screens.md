# Lane: the new student view's screens (slices 3 and 4)

Branch `claude/lane-student-view-screens`, from `main` `c874fbe1d87f`. Everything is behind `NEW_STUDENT_VIEW`, off.

| Slice | What | State |
| --- | --- | --- |
| 3 | Assignments list, assignment page | Audit seven: take with changes. The changes are `SV-3-4-audit.patch`. Gated: 22,142 pass, 0 fail. Notes: `slice-patches/SV-3-delivery.md` |
| 4 | Home | Audit seven: **take**, after slice 3. `SV-4-2b-estimate.patch` adds "estimate" to the projected TEAMS grade (the integrator's ruling). Gated: 22,142 pass, 0 fail. Notes: `slice-patches/SV-4-delivery.md` |
| 2b join | "Hide grade" read on these three screens; "Hide" on phone Home | Taken by the integrator, to land with 2b. Cut again on the new `05-A`; full suite not run yet on this cut, then the audit. Notes: `slice-patches/SV-2b-join-hide-delivery.md` |
| 4, Home on demand | Switch on: only the Home that is drawn is loaded; first load 697,452, under by 12,175 | Patch cut, last in the stack. Full suite: 4 failures, none from it (2 from the old `05-A`, 2 from slice 6). Final cut and rerun wait for the new `05-A`. Notes: `slice-patches/SV-4-3-home-on-demand-delivery.md` |
| 4, first draw | Home and its frame in the first draw: the first assignment about 0.5 to 0.75 s sooner, still up to 0.2 s later than today's | Working, not gated: `SV-4-2c-first-draw.patch`. Replaces the later-loading patch agreed before. Recommended to land last, with Home on demand; cut again there. Notes: `slice-patches/SV-4-2c-first-draw-delivery.md` |

## Settled by the integrator (22 December)

- The frame lane owns the hidden-grade choice and passes it in; grades show until then.
- The Late Pass reads are made when Assignments opens, and on Home only after it has painted.
- "Hide" goes beside the grade on phone Home, joined to the frame lane's choice after its slice 2b. Until the join, the switch stays off for students, and a test holds that.
- Slice 3's mount lands first; the frame lane re-cuts slice 2b's on top.
- "Ask my teacher" is left off when no question is open.

## Questions still open (built the recommended way)

1. The mock-up says missing work "counts as 0 until it is done". MathMaster's own number leaves missing work out, so today's true words are kept: "N missing — your Classroom grade may be lower".
2. Rewards and Recommended skills are not on the new Home; the design puts them in Rewards and My Path.
3. A "Can reopen" row with no pass in hand still shows, and says the student does not have one right now.


## Polish notes

Raised only, not fixed. "New view" means with `NEW_STUDENT_VIEW` on.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Any student screen while a Warm-Up opens: the "Warm-Up is active" pop-up | "9m remains", even when the student's plan hides countdowns | An accommodation is kept on the page and broken by the pop-up; "9m remains" is also clipped wording | Students with that accommodation |
| New view, phone, any screen with a pop-up | The pop-up slides under the blue name bar, so its title and close button are hidden | The message cannot be read or closed | Phone students (known, slice 1c) |
| New view, laptop, any screen | The page title bar sits above the blue name bar: two header bars | Two headers for one page | Every student (known, slice 1c) |
| New view, left rail, with large text or high contrast | "Assignments" is wider than its box | Text spills out of a control | Students with those accommodations |
| New view, small phone, 200% text: bottom bar | "My Path" drops to a second row alone, and the bar covers about a fifth of the page | Uneven, and it takes the reading space | Students who enlarge text |
| Any page with high contrast in dark mode, outside these new screens | Buttons have black edges on a dark page (`src/App.css`, the high contrast button rule) | The help meant to show the edge hides it | Students with that accommodation |
| Recovery pop-up, Home | "They are listed on Home", shown while on Home | It points to where the student already is | Students with a Recovery |
| Home, grade warning | "your Classroom grade may be lower" beside a number named "Projected · TEAMS" | Two names for where the school's grade lives | Students in TEAMS classes with missing work |
| Home and Assignments | "DOL Recovery Check" in a title beside "Exit ticket Recovery" in the text (harness data) | Two words for one thing, if teachers' titles say DOL | Students |
| Home, foot of the page | "Build dev" (a build number when deployed) | Developer text on a student's page | Every student |
| Home, due lines | "Due: Dec 21, 2026, 11:59 PM" in one place, "Fri, Dec 18, 11:59 PM" in another | Two date styles on one screen | Every student |
| New view with slice 1c, top bar, high contrast in dark mode | The "Warm-Up open" chip and the round account button have black edges on a dark bar | The edge meant to help is the one that vanishes | Students with that accommodation |
| New view with slice 1c, phone Home, while a Warm-Up is open | The same open Warm-Up is said three times: the chip in the top bar, the pop-up, and the bar above the bottom bar | One thing, three controls | Phone students |

With slice 1c, the pop-up no longer slides under a name bar and there is one header, so the two rows marked "known, slice 1c" go when it lands.

## Owed before the switch goes on

- **Larger text.** When the accessibility lane's `A11Y-M` is on `main`, take the six large-text rules out of `studentNextScreens.css` (lines 175 to 180) in the next patch: the page's root will grow once by itself, and these would double it. Not before, or larger text stops working on these screens. Tried on 22 December in a scratch copy with `A11Y-M` at `c57558e38` and the rules out: laptop, phone and laptop at 200% pass. On a 360-wide phone at 200% with larger text and an open Warm-Up, App's sticky Warm-Up banner and the notice cover the page; reported to that lane.
- **Time to the first assignment.** Target: no later than today's. After `SV-4-2c` it is 184 ms later on the slow Chromebook setting and 177 on the phone's (before: 952 and 670). To be timed again on the finished stack, then the integrator or the owner decides.
