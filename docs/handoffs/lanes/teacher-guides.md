# Lane: teacher guides

Branch `claude/lane-teacher-guides`, base `main` `d542afea7b2f`. Led by the integrator lead. It builds part B of `docs/plans/2026-12-22-built-in-ai-design.md` (AI-5 to AI-7: guides and a plain search, no AI; the owner checks the first 10 before a teacher sees one).

Nothing here calls an AI, writes to the server or changes what anyone sees today. The switch, `TEACHER_GUIDES`, is off.

## Where it stands (22 December 2026, 17:22 UTC)

| Slice | What it is | Patch | State |
| --- | --- | --- | --- |
| B1 | The guide format, names held to the code, the first 10 guides, their pictures, the walk | `slice-patches/TG-B1.patch` | Audit eight: TAKE, if its own full run passes (16:50 UTC) |
| B2 | The "?" and its panel, the search, teachers' words, guides in Find, the question test | `slice-patches/TG-B2-on-TG-B1.patch` | Audit eight: TAKE, if its own full run passes (16:50 UTC) |

The design's B2 holds the panel and the search together, so they are one patch.

**Patch facts**

| | TG-B1 | TG-B2 |
| --- | --- | --- |
| Applies to | `main` `d542afea7b2f` | the tree of TG-B1 |
| Tree after `git am` on a clean checkout | `586c307197cdbd4ab2a0464ed3fcc7a7a7c84dc5` | `e533668989286f3c673e556d38f7e5b86d3f7851` |
| sha256 | `8a024a9b479537b6e459f6d2e28e8f2f452196e4a96b91795456ee6c26c2bc25` | `00ee5dbe5f63e645854134681fdde58604323c52f9cd6dbdd764e30ddd73429d` |
| Same files on this branch | | `78493f6ec` |

Audit: audit eight (the lead, 16:11 UTC). The switch is `TEACHER_GUIDES` in `src/platform/teacher/guides/teacherGuidesSwitch.js`. To see the guides, use the harness below, which sets it to `'preview'`.

**For the owner:** `docs/handoffs/lanes/teacher-guides-to-check.html`, the 10 guides in reading order, each with a picture and a tick box.

## The audit's findings, and what changed (re-cut, 16:40 UTC)

Audit eight's heading was B1 "take with changes" and B2 "take". It checked lines the walk did not cover, and found three to correct in B1:
- **`bell-times`, a short day:** the guide left out pressing "Create Today's Special Times", so a teacher would have found no boxes to type in. The harness hid this, because its school day already has special times.
- **`reset-pin`, a student with no PIN:** the guide said the button is grey. It looks the same as a working one. The guide now says that nothing happens, and what to look for.
- **The student's sign-in page** has a second box, "Type your PIN again". Both guides now say so.

The walk now also drives the first two of these "If it does not work" lines, and fills in the third. Three smaller points were closed too: a test holds the "Draft" mark, a test turns red when a place or screen is renamed and the pictures still show the old name, and the two searches the audit found wrong now pass. All 52 pictures were taken again. The other "If it does not work" lines are checked by reading and by the audit, not by the walk.

## The number for AI-7

The search was tested on 100 questions it had never met, written by a separate helper that was not shown the search or its word list. **It got 85 of 100 right.**

| | Right | Of |
| --- | --- | --- |
| The right guide came first | 65 | 80 |
| It said "I do not have a guide for that" when there is none | 20 | 20 |

- Of the 15 misses, 11 said there was no guide and 4 gave the wrong guide first.
- The 100 were two sets of 50, each scored once: 42, then 43. Between them the search was improved from the first set's misses, so the two halves met slightly different versions.
- The misses of both sets were then learned from. All 150 questions (these and 50 practice ones) now pass, which guards against going backwards. It is **not** a score of 100%.
- Audit eight asked 28 new questions of its own: 26 right.
- The questions are made up. Real teachers will ask things nobody here thought of, so the live number may be lower. A new score needs new questions, used once.

### The 15 misses

Every one already had a guide, so none needs a new one. Two came from a fault in how the search forgives typing slips, two from a not-covered list that was too wide, and the rest from missing words.

| What the teacher typed | Should find | Found | What fixed it |
| --- | --- | --- | --- |
| new kid just showed up in 4th period, she's on my roster already, how does she get in | `first-sign-in` | none | "on my roster" was wrongly on the not-covered list |
| STAAR testing block schedule, just for tuesday | `bell-times` | none | "STAAR" alone was on the not-covered list |
| how to create a leson from scratch on slope intercept form | `build-lesson` | none | A fault in the search: "create" was read as a slip for "cheat" |
| what do students put for student ID | `first-sign-in` | none | Words added |
| where do I check the questions are right before kids see it, I'm still putting it together | `build-lesson` | none | Words added |
| kids are done with the exit slip and i want to shut it off so nobody keeps changing answers | `dol-open-close` | `more-tries` | Words added; the same fault read "changing" as "chance" |
| someone got into another kid's account and did his practice, how do i change the login | `reset-pin` | `first-sign-in` | Words added |
| bell ringer didnt show up today | `bell-times` | none | Words added |
| reteach and retest on the exit ticket | `more-tries` | none | Words added |
| found the one I want on systems of equations, now what do i press so the kids see it | `assign-saved-lesson` | none | Words added |
| one of mine just came back from a family trip and everything he missed says closed | `extra-time` | `message-family` | Words added |
| what website do I send them to and what do they click once there | `first-sign-in` | none | Words added |
| reopen an old assignment for a single student | `extra-time` | `dol-open-close` | Words added |
| hes typed it like ten times and it keeps rejecting him, swears its right. worked last week | `reset-pin` | none | Words added |
| can I type up my own problems | `build-lesson` | none | Words added |

**What needs a new guide** shows in the questions where "no guide" was the right answer. From all 150: taking attendance, giving points and bonuses, Late Passes, starting a live challenge, connecting Google Classroom, supports for one student (calculator, read aloud), adding, moving or removing a student, correcting a grade, reading the skills report, printing, larger text and dark mode, a co-teacher's access, and changing your own password. These are the first candidates for the next 30.

## The 10 guides, and why these

`first-sign-in`, `reset-pin`, `bell-times`, `assign-saved-lesson`, `build-lesson`, `dol-open-close`, `more-tries`, `extra-time`, `message-family`, `send-to-teams`.

These differ from the design's own list, on the evidence of the teacher-first-hour review and the polish walk:
- **Added:** signing students in, bell times and assigning a saved lesson. A new teacher is stuck on these first.
- **"Excuse a student" became "Give one student more time".** No screen lets a teacher excuse a student, although the server supports it. The guide says so.
- **"Reopen" and "close early" are one guide.** Late Passes and fixing a TEAMS difference wait for the next guides.

Two guides say at the top what was not driven: Outlook's own page (`message-family`, step 6) and TEAMS itself (`send-to-teams`, step 4).

## How a guide stays true

- **Screen and place names** are read live from the teacher view's own list.
- **Button, box and heading names** are 87 lines in `guideNames.js`. A test looks for each one in the code that draws it. Rename a button and the test names the button, the file and the guides that say it; one line corrects them all.
- **The steps** are walked in a real browser by `tests/browser/teacherGuides/walk.mjs`, which presses only what the guide names. It is run by hand, not by CI: the design puts the walk at each release in a later slice. Until then a changed *flow* with unchanged names is not caught by CI.
- **The owner's check** is a date per guide in `guideChecks.js`. With the switch at `true`, a guide with no date is not listed, found or offered, and the test refuses `true` until all 10 have one.

## Checks

| Check | Result |
| --- | --- |
| Switch-off build against `main`, two exact builds, `diff -r` | B1: 0 of 783 files differ. B2: 0 of 783 differ |
| First load, as written and as downloaded | Unchanged, since every file is the same |
| `switch-ledger.mjs --base d542afea7b2f --head HEAD` | Exit 0 for both. 77 hunks, all (b) |
| The lane's own tests | B1: 12 pass. B2: 22 pass |
| Lint | Exit 0 for both |
| Full `test:platform` | B2 as re-cut, which holds all of B1: 22,101 pass, 0 fail, 2 skipped. B1 as first cut: 22,090 pass, 0 fail, 2 skipped |
| The walk, new view and classic view, 1366 x 768 | All 10 guides, 52 steps, 0 problems in each. No request left the machine |
| One failure to know about | Audit eight saw the classic walk fail once, with two walks running at once (`dol-open-close` step 5, waiting for "DOL reopened"). It passed three times alone and once with all 10. Not explained |
| The panel, 1366 x 768 and 390 wide, light and dark | 0 problems: keys alone, focus, axe, nothing covered, nothing typed sent or kept |
| Planted faults | 13 of 14 went red. The one that stayed green removed a single phrase whose question other phrases also catch |

**Bytes with the switch on** (raw / gzip). The teacher's page gains the button: about 6.2 KB / 2.4 KB. Opening help the first time adds about 44 KB / 16 KB. Pictures are 10 to 43 KB each and load as they come near the screen; all 52 are 1.17 MB.

**To run it**
```
npx vite --config tests/browser/teacherGuides/vite.config.mjs     # port 5190
node tests/browser/teacherGuides/walk.mjs            # add --usual for the classic view, or a guide's id
node tests/browser/teacherGuides/panel.mjs
```

## Left out, for the lead to decide

- "That worked / Not what I see", counts, and "Send this question to MathMaster" (design B4, B5): each needs a server write.
- The walk in CI at each release, and 30 more guides (the design's B3).
- "Take me there" opens a screen. It cannot choose the class or the lesson, because those have no address.

## Polish notes

Raised only; nothing here was changed. Seen while driving all 10 guides in both views.

**Stops a teacher**
- No screen excuses a student from an assignment, though `setStudentAssignmentControls` supports it.
- Library, `Assign to class`: with a class already chosen at the top, a lesson of another course is a dead end with no way on.
- `Reset PIN` acts at once, with no question asked. The student's old PIN stops working.

- `Reset PIN` on a student with no PIN cannot be pressed, and looks exactly like one that can. Nothing says why.
- A special bell day shows no time boxes until "Create Today's Special Times" is pressed.

**Two names for one thing**
- Student sign-in says "Student ID"; Accounts says "MathMaster ID", and one message says "canonical student ID".
- `Grant +1 DOL attempt` and `+1 attempt` do the same job.
- "Regular due" and "Regular due date".
- A tab and its screen's title differ: Accounts / "Student Access"; Families / "Parent Contact Center"; Grading / "Gradebook and Evidence"; Schedule / "Class & Bell Schedule Settings".
- The student page and the student drawer offer different actions for the same student.

**Words written for builders, not teachers**
- "Content V1", "ONTIME", "freeResponse", "NO CODE REQUIRED" on teacher screens.
- "Classroom needs a mapping" reads as a failure. It is a step not yet done.
- `Save Dates` really means "next: review".
- The lesson builder's error says "before copying the AI build request" when the teacher pressed build.
- "it cannot read your mind", "stays lightweight during class…".
- The classic header says "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" on every screen, whatever the teacher's classes are.

**Looks unfinished**
- Accounts: the introduction is centred over left-aligned content; "ALGEBRA I — PERIOD 1 · PERIOD 1" says the period twice; the teacher's email is repeated on every row.
- Schedule: "Meaning" repeats 8 times; the day buttons sit far to the right of the text they belong to.
- TEAMS: "Enter this class's TEAMS section to start" repeats on every card.
- At 1024 wide the TEAMS tabs are cut off behind Find, and "Ctrl K" wraps.
- After `Give extra time`, the heading slides under the top bar, and two buttons with the same words sit side by side.
- The gradebook's student panel is centred, and an unanswered question reads "0% credit".
- Home's class counts put "8 all here" beside "4 not started", which reads as 8 plus 4.
- The classic view's headings are centred on some screens (Grades) and left on others (Classes, Grade Export).
- With about 800 px for Home, the Warm-Up row squeezes its text into a narrow column beside its buttons (seen with help open at 1366; a narrow window does the same).
- Find writes its small labels in a different typeface from the rest of the view.
