# Goal setting, the next slices: the plan

**Plan only: no code is written.** For the lanes lead and the audit, before the first slice is cut. It builds what the owner
approved as Q140 on 22 December: the teacher's evidence page (`2026-12-22-teacher-goal-evidence-page.md`) and the
student's goal-setting screen, together.

**A question about timing, before anything is cut.** The integrator's page says the slices may be planned and cut as
patches, with nothing on `main` before the freeze ends on Friday 8 January 2027. The decisions page records Q140 as "no
build before the freeze ends". Those differ on whether patches may be cut now. Nothing is cut until that is settled.

## The slices, in order

| | Slice | Holds | Changes what anyone sees |
| --- | --- | --- | --- |
| E1 | The report, server only | `getGoalEvidenceReport` and its rule | Nothing: switch off, and no screen calls it |
| E2 | The student's screen | Choose, see and finish a goal | Nothing while the switch is off |
| E3 | The teacher's page | The page, its printed copy, and one journey through both screens | Nothing while the switch is off |

E2 does not need E1. E3 needs both. **Turning goals on is not one of these slices**; its conditions are at the end.

**Base:** the `main` that has S1, S1b and S1c. Until they merge, `main` `3df8f1daf72d` plus the three patches in
`slice-patches/after-filing-68a1347/`, which give trees `d2cd0bf964e0`, `644d1014393f` and `a4237a34a509` (checked here).
E1 is cut on S1c, E2 on E1, E3 on E2.

## Server functions

| Function | Slice | Who may call it |
| --- | --- | --- |
| **`getGoalEvidenceReport`** (new, the only one) | E1 | The class's teacher of record, for that class. Reads only |
| `suggestMyGoals`, `setMyGoal`, `getMyGoal` (S1) | used by E2, unchanged | The signed-in student, for themselves |

**The check in `getGoalEvidenceReport`, in this order,** each refusal before the next read:

1. signed in as a teacher;
2. `studentGoals` is on for the caller's district;
3. the class exists and **has** a teacher of record;
4. that teacher's email is the caller's verified email. **No exception for the root administrator**: root passes only when
   root is that class's teacher. It does not use `requireClassTeacher`, which lets root through;
5. the caller's district is known and is the class's district, as `goalContext` requires.

## E1: the report

- **New files:** `functions/shared/goalEvidence.mjs` (the rule: pure, no database) and `functions/lib/goalEvidenceStore.js`
  (the reads). **Changed:** `mathPathFunctions.js` (the function), the gate's list, and the lists that name every function.
- **Stores:** nothing.
- **The reads and their bounds** (the audit's two notes are here):

| Read | Bound | Past it |
| --- | --- | --- |
| Goals of the class | 500 | **No totals and no skill entries**: no counts, no levels. The page says why |
| My Path recommendations for the class | 500 | None are listed, and the page says so. Never a partial list |
| Assignments of the class | 200, only the fields needed | The page says the class work may be incomplete |
| Students in the class | 100 | Refused with a plain message |
| Mastery profile and weekly history | One each per student with a goal | |

- **One thing to settle while building, in writing:** which date an assignment shows. I have confirmed only that a creation
  date is recorded. If no reliable date it was given exists, the page says "created", not "given".
- **The data map:** its goal lines are made exact in this slice, since it adds a reader to them (allowed by the integrator).
- **Tests:**
  - every caller in the order above, on a fake database that records each read: root, a co-teacher, another teacher, a
    student, a class with no teacher, another district;
  - in the emulator, a made-up class with every kind of goal: reached, moved up, not yet, running, ended by a combine;
    and a student who moved, was turned off, was combined, was deleted;
  - the result equals what `getMyGoal` saves for the same goal;
  - the database before and after is identical;
  - the answer has no estimate, typed words or emails; the typed-words collection is never read;
  - 500 and 501 goals; 500 and 501 recommendations; 200 and 201 assignments.
- **Mutations, each must turn a test red:** root let through; the no-teacher check removed; the district check removed; the
  switch check removed; the saved email list used instead of the class's teacher; a moved student kept; a combined goal
  counted; the result saved; the estimate returned; another teacher's recommendation listed; each bound removed; skill
  entries still shown past 500.

## E2: the student's screen

- **Where:** a "My goal" panel on My Math Path's **My Progress** tab. This week's
  Path goal is on the Path tab; My Progress shows only past weeks of it. So the two things called "goal" are kept apart as
  far as they can be without renaming one, and the panel needs no new web address. A card on the student's Home is left
  for the new student view, because Home is in the first load.
- **What it does:** three steps, choices only: which skill, how far, my plan. Then the goal, where they are now, this week's
  tries, and at the end the result. Past goals are listed. "Practice this skill" opens the existing practice.
- **Before a student sets a goal, one plain sentence:** *"Your teacher can see your goals and may use them to show how our
  class is learning."* The wording is for the owner to see with the pictures.
- **No typed words** unless the district's setting is on (it is off).
- **Two plan choices wait for a check:** "do my corrections" is offered only if the student has corrections to do, and the
  worked-example choice says it is for assignments. The server does not check either today. If the browser cannot tell, the
  choice is left out.
- **Stores:** nothing new. "Not now" is remembered on the device only.
- **Needs a ruling: a goal cannot be changed once set.** The server refuses a second goal until the first ends, which is 21
  to 28 days. *Recommended: keep that, and have the last step say so with the date ("You can set a new goal after Feb 8"),
  with a Back button. Letting a student swap goals would be a new server action, and can come later.*
- **Tests:** the panel drawn for each state; every refusal shown in plain words; the sentence present before the first goal;
  only offered skills can be chosen; keyboard and screen reader; 375-pixel width; dark and light; a teacher's preview of My
  Path never calls the student functions.
- **Mutations:** the sentence removed; the end date removed; the typed box shown with the setting off; the panel shown with
  the switch off; Mastered offered where it cannot be reached.

## E3: the teacher's page

- **Where:** a "Goals" button on the Standards dashboard, for each class the signed-in teacher is teacher of record of. Root
  sees no button for other teachers' classes, and the server refuses in any case.
- **What it holds:** the approved page, its dates, notes and printed copy, exactly as designed.
- **Stores:** nothing.
- **Tests:**
  - the page drawn from the server rule's own answers, not from made-up ones;
  - "not a rating" on the screen and on the copy; no percentage or average anywhere;
  - the printed copy, in a real browser: no students by default; the choice made each time and not remembered; the
    browser's own Print obeying it; skills with 1 or 2 students grouped with no levels;
  - no assignment described with "I";
  - one journey in the browser on the emulators: a student sets a goal, does work, the teacher sees it and prints.
- **Mutations:** students printed by default; names left in the print style; the floor at 2 or removed; either "not a
  rating" removed; the T-TESS line on the screen or worded differently; totals shown past the limit.

## First load: nothing

- E1 changes no browser file.
- E2 and E3 are new files, fetched only when opened. Their hosts, `MyMathPathApp` and `TexasStandardsDashboard`, are not in
  any first load today (checked in a build of `main` `09b0271d`).
- **One trap, and how it is avoided.** The list of later-loaded switches (`districtLaterScreens.js`) sits inside a single
  file today. If a second screen imports it, the builder splits it into a file of its own and adds a name to every first
  load. So the two screens are held by one build constant instead, off, as the new student view is. Off, the built files
  should be byte for byte today's.
  - **The cost, stated:** a build constant is the same for every district. With it on, a district whose own switch is off
    makes one call when a student opens My Progress; the server refuses it, and nothing is drawn. That fits a launch switch
    that will be on everywhere (Q127). If you would rather have no call at all, the price is that added name.
- **Each slice reports** the exact bytes of the three pages against its parent, switch off **and** on.

## What is the integrator's: listed, not written

- **Rules:** none. **Indexes:** none expected; each query is by one or two equal fields, and the build confirms it.
- **`vite.config.js`:** one line for the build constant (E2).
- **District tools:** the data map's goal lines (E1, already allowed).
- **The callable-isolation, request-coverage and tenancy lists** gain one function (E1), as S1's three did.

## Before goals are turned on, in any district (not these slices)

1. All three slices are out, and S1b has been out long enough that no old browser tab is open.
2. New records are being stamped with their district (`stampNewWrites`): until then every goal function refuses. The
   readiness tool's line 15 checks it.
3. The owner says yes by number.
