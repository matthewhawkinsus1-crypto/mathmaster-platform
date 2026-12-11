# MathMaster Accessibility Conformance Report

**WCAG Edition, based on VPAT® Version 2.5**

> **DRAFT. NOT FOR DISTRIBUTION.**
>
> This document is a working draft for MathMaster's owner. It must not be given to a district, posted, or attached to
> a proposal until the owner has approved it and the two gaps below are closed.
>
> 1. **No one has tested MathMaster with a screen reader or any other assistive technology.** Every "Supports" below
>    rests on automated checks, scripted keyboard tests, and reading the code. Those say what a screen reader is
>    *given*; they do not say what a blind student *hears* or whether they can finish a lesson.
> 2. **Nobody qualified has reviewed or signed this report.**
>
> A buyer who reads "Supports" in a published report takes it as a promise. Until a person has done the work in
> [What still needs a person](#what-still-needs-a-person), this draft promises less than that, and says so row by row.

| | |
| --- | --- |
| **Name of product / version** | MathMaster, web application for students and teachers. There is no release number; a build is named by its commit. Measured at commit `57734fe4` (the district-platform branch, 2026-12-10) with the fixes of the accessibility lane on top. **Before publication, replace this with the deployed commit.** |
| **Report date** | 2026-12-10 (draft) |
| **Product description** | A web platform for secondary mathematics. Students do assignments with interactive math tools, practice on My Math Path, sit tests and secure exams, play Live Challenge games, and see grades and rewards. Teachers run a live class, assign and review work, keep a gradebook, and manage rosters and settings. It runs in a browser on Chromebooks, laptops, tablets and phones. |
| **Contact information** | **Blank, for the owner.** The address a district writes to about accessibility. |
| **Sign-off** | **None.** No name, role or date is recorded. |
| **Notes** | Two columns are given for each criterion, because the two halves of the product have been measured to different depths: **Student** (the screens a student uses) and **Teacher** (the screens a teacher uses, in the classic view and in the new view). An older and much longer engineering draft, `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` (2026-10-25, student screens), holds the detailed evidence behind many Student rows; this report is the shorter one meant for a buyer. Where the two disagree, this one is later. |
| **Evaluation methods used** | See [Evaluation methods](#evaluation-methods). In short: automated rule checks (axe-core 4.11.4) on 172 screen states at two sizes and in two colour themes; scripted keyboard walks and keyboard tasks; reading the browser's accessibility tree; and reading the code. All in Chromium. **No assistive-technology testing. No testing by people with disabilities.** |

## Applicable standards and guidelines

| Standard / guideline | Included in this report |
| --- | --- |
| [Web Content Accessibility Guidelines 2.0](https://www.w3.org/TR/2008/REC-WCAG20-20081211/) | Level A: Yes. Level AA: Yes. Level AAA: No. |
| [Web Content Accessibility Guidelines 2.1](https://www.w3.org/TR/WCAG21/) | Level A: Yes. Level AA: Yes. Level AAA: No. |
| [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) | Not claimed. Three of its new criteria (2.4.11, 2.5.7, 2.5.8) were partly measured and are noted after Table 2. |
| Revised Section 508 / EN 301 549 | Not reported separately. Both rest on WCAG 2.0 / 2.1 A and AA for web content, which Tables 1 and 2 cover. |

The rule that public schools in the United States must follow (ADA Title II, 28 CFR 35.200) names WCAG 2.1 Level AA.
Tables 1 and 2 are that standard.

## Terms

- **Supports**: the functionality has at least one method that meets the criterion without known defects, or meets it
  with equivalent facilitation.
- **Partially Supports**: some functionality does not meet the criterion.
- **Does Not Support**: the majority of functionality does not meet the criterion.
- **Not Applicable**: the criterion is not relevant to the product.
- **Not Evaluated**: the product has not been evaluated against the criterion. (The VPAT format reserves this term for
  Level AAA. This draft also uses it wherever nobody has tested, because writing "Supports" there would be a guess.
  **A published report cannot contain "Not Evaluated" at Level A or AA: each such cell has to be tested first.**)

**How sure each cell is.** Each remark ends with the kind of evidence behind it:

- **[sweep]** measured for this report in December 2026 (`tests/browser/accessibility/`, results in
  `docs/accessibility/2026-12-accessibility-audit.md`);
- **[CI]** an automated check that already runs on every change to the product (named in the older draft);
- **[code]** read in the source code, not measured in a browser;
- **[none]** nobody has looked.

No cell rests on a screen reader or on a person with a disability using the product.

## WCAG 2.1 report

### Table 1: Success Criteria, Level A

| Criteria | Student | Teacher | Remarks and explanations |
| --- | --- | --- | --- |
| **1.1.1 Non-text Content** | Partially Supports | Partially Supports | Every picture, icon-only button, graph and math box the sweep met has a text alternative: 239 icon-only controls all named, 29 large graphics all with a name or description, 19 math boxes all named, and no raw formula code reaching a screen reader. Mathematics is spoken as one sentence ("y equals negative 2 over 3 x plus 4"); a screen-reader user cannot move around inside an expression. A graph a student must *read* to answer a test question needs a description written by its author, or the "graph read-out" support on the student's plan; a lesson a teacher imports is not checked for this. [sweep] [CI] |
| **1.2.1 Audio-only and Video-only (Prerecorded)** | Not Applicable | Not Applicable | The product contains no prerecorded audio or video. [code] |
| **1.2.2 Captions (Prerecorded)** | Not Applicable | Not Applicable | No prerecorded media. [code] |
| **1.2.3 Audio Description or Media Alternative (Prerecorded)** | Not Applicable | Not Applicable | No prerecorded media. [code] |
| **1.3.1 Info and Relationships** | Partially Supports | Partially Supports | No automated failure of the structure rules (headings, lists, tables, form labels, landmarks) on any of 172 screen states. Fixed for this report: 15 text fields that had only a placeholder for a name, 8 table columns with an empty header, the sign-in PIN box (it was named "PIN Show"), six teacher screens whose headings skipped a level, the lesson review dialog (its headings began at level 3) and the Math Tools Lab (two level-1 headings). Seven landmark details fixed as well. Known and not fixed: eight landmark details (three drawers are `aside` elements with a dialog role; the Administration tab strip sits outside every landmark), advice-level only (see the audit). Whether a screen reader conveys the structure well has not been tested. [sweep] |
| **1.3.2 Meaningful Sequence** | Supports | Supports | The order in the page is the order on screen on the screens read. A keyboard walk visited 11,709 controls across the student and teacher screens in page order and reached every one. Reading order with a screen reader has not been tested. [sweep] [CI] |
| **1.3.3 Sensory Characteristics** | Partially Supports | Not Evaluated | Instructions are text. One student tool (Systems Workspace) refers to "the purple point" and "the green shaded area"; each is also identified another way (its coordinates, a legend). Teacher screens have not been read for instructions that depend on colour, shape or position. [CI] [code] |
| **1.4.1 Use of Color** | Supports | Not Evaluated | On student screens, what colour shows is also shown another way (a mark, a pattern, a word), checked with colour removed. Not for the product to fix: a graph an author draws with two solid lines told apart only by colour and no label. Teacher screens: selected and pressed states were checked under Windows contrast themes; a full colour-only review has not been done. [CI] |
| **1.4.2 Audio Control** | Supports | Supports | Sound (Read Aloud, Live Challenge) plays only when asked for and can be stopped or muted. Nothing plays by itself. [code] |
| **2.1.1 Keyboard** | Partially Supports | Supports | Student: every one of 47 question types was walked by keyboard and every control reached; sign-in, page navigation, answering and submitting a question, and the math keypad were done with real key presses. Known limits are in a few graph tools: for example a misplaced point in one tool can only be removed with Undo. Teacher: every control on 106 screen states was reached by Tab and none answers only to a mouse. [sweep] [CI] |
| **2.1.2 No Keyboard Trap** | Supports | Supports | No trap on any screen. A secure test holds Tab inside the test on purpose, as a dialog does; every control of the test stays in reach and Submit leaves it. Dialogs release focus with Escape or their Close button. [sweep] [CI] |
| **2.1.4 Character Key Shortcuts** | Supports | Supports | No single-letter shortcuts outside a focused editor. The teacher's Find opens with Ctrl+K. [code] |
| **2.2.1 Timing Adjustable** | Partially Supports | Supports | **A district should read this before a student meets it.** On a timed test the limit is the teacher's: a student cannot lengthen it or turn it off. More time comes from the student's support plan (extra time on secure exams and exit tickets, shown to the student as "Includes your extended time") or from the teacher (an extension, a reopened window, "give extra time"). Live Challenge rounds are real-time games, which the criterion excepts. The "Are you still working?" prompt never ends or loses work. [code] [CI] |
| **2.2.2 Pause, Stop, Hide** | Partially Supports | Supports | Animations follow the device's "reduce motion" setting. A secure test's countdown can be hidden and shown again from the keyboard. Live Challenge countdowns cannot be paused (real-time). Not every animation has been audited. [sweep] [CI] |
| **2.3.1 Three Flashes or Below Threshold** | Supports | Supports | Nothing flashes. [code] |
| **2.4.1 Bypass Blocks** | Supports | Supports | Every signed-in screen starts with a "Skip to main content" link that works, and has one main landmark (99 of 99 whole pages read). The sign-in screen has no repeated block to skip. [sweep] |
| **2.4.2 Page Titled** | Supports | Supports | Every page's title names the screen ("Grades – MathMaster"): 101 of 101 whole pages read. [sweep] [CI] |
| **2.4.3 Focus Order** | Supports | Supports | Six dialogs tested with real key presses (the teacher's Find in both views, a student's drawer, the student's Work View and Scratchpad, the account menu): each takes focus when it opens, keeps Tab and Shift+Tab inside, closes on Escape and returns focus to the control that opened it. Three teacher dialogs that hold typed text (the Response Inspector, the Library's folder dialog, the lesson review) close on Escape since 2026-12-10, at once when nothing has been typed and after asking when something has (the owner's decision). [sweep] [CI] |
| **2.4.4 Link Purpose (In Context)** | Supports | Supports | No link without a name on any screen read. [sweep] |
| **2.5.1 Pointer Gestures** | Partially Supports | Supports | Student graph tools that use dragging have a click or keyboard route; one sketching tool (Graph Story) may not have a single-pointer equivalent by mouse or touch and needs a person's judgement. Teacher screens use no multi-point or path gestures. [CI] [code] |
| **2.5.2 Pointer Cancellation** | Supports | Supports | Actions happen when the pointer is released; a drag can be abandoned. [code] |
| **2.5.3 Label in Name** | Partially Supports | Supports | Names start with the words shown. The check that math controls are named from the same expression they show does not cover every student control. Fixed for this report: the PIN box's name now matches its label. [sweep] [CI] |
| **2.5.4 Motion Actuation** | Not Applicable | Not Applicable | Nothing is operated by moving the device. [code] |
| **3.1.1 Language of Page** | Supports | Supports | Every page states its language (English): 101 of 101 whole pages read. [sweep] |
| **3.2.1 On Focus** | Supports | Supports | Moving focus changes nothing by itself. [code] [sweep] |
| **3.2.2 On Input** | Supports | Not Evaluated | Student screens change context only when a button is pressed. Teacher screens: choosing a class in a class chooser changes the screen's content, which is the control's stated purpose; not reviewed criterion by criterion. [code] |
| **3.3.1 Error Identification** | Supports | Not Evaluated | A wrong answer is identified in words, and the field is marked for a screen reader. A failed sign-in is announced. Teacher forms (create an assignment, settings) have not been tested for how they report errors. [sweep] [CI] |
| **3.3.2 Labels or Instructions** | Partially Supports | Supports | Every field on every screen read has a name; after this report's fixes none depends on a placeholder alone. Student tools state both the pointer and the keyboard way to use them; this was not confirmed for every tool. [sweep] [CI] |
| **4.1.1 Parsing** | Supports | Supports | Obsolete in WCAG 2.2 and treated as met in WCAG 2.1 by its errata. No duplicate-id failure on any screen read. [sweep] |
| **4.1.2 Name, Role, Value** | Supports | Supports | No automated failure of the name, role and state rules on 172 screen states, in two sizes and two themes. Every one of 11,709 keyboard stops has a name. What a given screen reader does with those names and roles has not been tested. [sweep] |

### Table 2: Success Criteria, Level AA

| Criteria | Student | Teacher | Remarks and explanations |
| --- | --- | --- | --- |
| **1.2.4 Captions (Live)** | Not Applicable | Not Applicable | No live audio. [code] |
| **1.2.5 Audio Description (Prerecorded)** | Not Applicable | Not Applicable | No prerecorded video. [code] |
| **1.3.4 Orientation** | Supports | Not Evaluated | Student screens work upright and sideways; nothing locks orientation. Teacher screens were measured upright only. [CI] [code] |
| **1.3.5 Identify Input Purpose** | Supports | Supports | The sign-in fields declare what they are (username, current password, new password), so a browser or password manager can fill them. [code] |
| **1.4.3 Contrast (Minimum)** | Partially Supports | Partially Supports | In the light theme, no text fails on any screen read. In the dark theme the one item the sweep found, the Complex Plane Lab's blue and purple readouts (3.7:1 and 3.3:1), was fixed on 2026-12-10 with the owner's approval: they are now 7.9:1 and 6.7:1, and the sweep finds no text failing in either theme on any of the 47 question types. Found by calculation, then fixed on 2026-12-10 with the owner's approval: the same lab's red and green, in two modes the sweep does not stage, were 3.5:1 and 2.8:1 on the dark background and are now 7.0:1 and 6.9:1 (dark theme only; the light theme unchanged). Measured on 2026-12-11 over every student scene of the sweep (sign-in, the student screens and all 47 question types, both sizes, both themes): the sign-in page's blue panel failed (its points 3.56:1, the line under its headline 3.62:1, its wordmark 2.99:1) and was fixed with the owner's approval (now 4.64, 4.51 and 3.5:1); numbers on the graphs of 13 question types had an axis, curve or label line drawn through them (docs/accessibility/owner-review-2026-12-11/graphs.md). Fixed on 2026-12-11 with the owner's approval (fixes A, B and C: numbers drawn after the lines, with an edge in the graph's background; the older graphs' "0" moved into the origin's corner), measured on 45 graphs at laptop and phone size. The further fix for the older graph picture was approved the same day for Multiple answers, the older Graphing question and Graph story, and made after its measurement; it also reaches three other types that picture draws, which wait for the owner's answer before it is merged: numbers with a line touching their digits went from 14, 19 and 10 to none (docs/accessibility/owner-review-2026-12-11-phone-fix). Still open: labels a tool places by a point (vertex, latus rectum and the like) are unchanged, and Graph and scenario match needs a person to look. Partially Supports remains for those. Automated checks cannot decide text drawn over a gradient or picture; a separate contrast review decides those on the certified screens, not on every screen of this sweep. [sweep] [CI] |
| **1.4.4 Resize Text** | Supports | Supports | At 200% text nothing is cut off or fails to grow, on the student scenes and the 70 certified teacher scenes. The new teacher view (33 screens, laptop and phone, measured by hand on 2026-12-10 after the owner-approved fix to its side rail and the Failure notices screen): nothing cut off, nothing past the edge, every text grows. [CI] [sweep] |
| **1.4.5 Images of Text** | Supports | Supports | Text and mathematics are real text, not pictures. [code] |
| **1.4.10 Reflow** | Partially Supports | Partially Supports | At 320 pixels wide the measured screens do not scroll sideways; wide tables and graphs scroll inside their own box, which is allowed. The new teacher view at 320 pixels (33 screens, measured by hand 2026-12-10): nothing scrolls sideways. Found by hand at 390 pixels, and fixed on 2026-12-10 with the owner's approval: the teacher's mastery table was squeezed out of sight beside the selected student's card; it now takes its own row. [CI] |
| **1.4.11 Non-text Contrast** | Partially Supports | Not Evaluated | Focus rings, graph points and lines are measured at 3:1 or better in both themes on student tools. Not every control edge and icon has been measured; teacher screens only under Windows contrast themes (the new teacher view included since 2026-12-10, after its rail's "More" was given the edge the other controls have). [CI] |
| **1.4.12 Text Spacing** | Supports | Supports | With wider letter, word and line spacing nothing is cut off on the measured screens, the new teacher view's 33 included (measured by hand, 2026-12-10, laptop and phone). [CI] |
| **1.4.13 Content on Hover or Focus** | Partially Supports | Not Evaluated | Student: coordinate readouts and wheel details appear on hover or focus and can be dismissed with Escape; one wheel's detail closes when the pointer moves onto it. Teacher: not reviewed. [CI] [code] |
| **2.4.5 Multiple Ways** | Supports | Supports | Student work is reachable from Home, Assignments and Grades. Teachers have the navigation and a Find box that searches students, classes, assignments and screens. [sweep] [code] |
| **2.4.6 Headings and Labels** | Supports | Partially Supports | Screens and dialogs are headed and labelled. After this report's fixes, teacher screens no longer skip from heading level 1 to 3 on the six screens found; one teacher dialog still starts at level 3, and the Math Tools Lab has two level-1 headings. [sweep] |
| **2.4.7 Focus Visible** | Supports | Supports | Every one of 11,709 keyboard stops changed visibly when it took focus. The one exception found, on a phone the teacher's mastery table squeezed to 2 pixels wide with about 28 names Tab reached unseen, was fixed on 2026-12-10 with the owner's approval; the certification of the new view's 33 screens then finds no keyboard stop out of sight. [sweep] [CI] |
| **3.1.2 Language of Parts** | Partially Supports | Not Applicable | Spanish translations mark their language. Graph descriptions and tool hints are English only, including inside a Spanish page. Teacher screens are English only. [CI] [code] |
| **3.2.3 Consistent Navigation** | Supports | Supports | One navigation in the same place on every screen of each view. [sweep] |
| **3.2.4 Consistent Identification** | Supports | Not Evaluated | The same function has the same name across student screens (one Undo, one Hint). Teacher screens: the classic and the new view name some things differently by design; not reviewed within each view. [CI] [code] |
| **3.3.3 Error Suggestion** | Partially Supports | Not Evaluated | Practice feedback says what kind of mistake was made without giving the answer. On a test no suggestion is given, which is correct for a test. Teacher forms: not tested. [CI] |
| **3.3.4 Error Prevention (Legal, Financial, Data)** | Supports | Partially Supports | Submitting a secure test asks for confirmation. Teacher: deleting a test cycle needs its title typed; not every destructive teacher action was reviewed. [sweep] [code] |
| **4.1.3 Status Messages** | Partially Supports | Not Evaluated | Student: the result of submitting an answer is announced without moving focus; so are a new question, a plotted point and a calculator result. Whether the new-question announcement and the move of focus are heard in a sensible order needs a person with a screen reader. Teacher: a running clock is not inside an announcing region (good); save and error notices were checked on eight screens only. [sweep] [CI] |

### Three WCAG 2.2 criteria (not part of the WCAG 2.1 claim)

| Criteria | Student | Teacher | Remarks |
| --- | --- | --- | --- |
| **2.4.11 Focus Not Obscured (Minimum)** | Partially Supports | Partially Supports | Classic teacher view and student screens: no keyboard stop found hidden under a bar in this sweep. New teacher view: 74 controls were found hidden under its bars, 72 of them on a phone; after this report's fixes, the controls under the bars and the mastery table on a phone (see 2.4.7) are fixed, and the certification of the new view finds none. [sweep] [CI] |
| **2.5.7 Dragging Movements** | Partially Supports | Supports | See 2.5.1. [code] |
| **2.5.8 Target Size (Minimum)** | Partially Supports | Supports | Teacher, measured on 2026-12-10 at the same commit, at 1366 by 768 and on a 390 by 844 touch phone: the classic view's 73 certified screens (146 readings) and the new view's 33 screens (66 readings) have no target under 24 by 24 pixels without room around it. Targets under 24 pixels are 253 readings in the classic view and 57 in the new one, each with room around it (the spacing exception). The new view's Failure notices passes because the check now judges a row where the page can show it, not under the phone's bottom bar at the moment of reading. The equivalent-control and essential-size exceptions are not read by the check; teacher dialogs not opened in these scenes were not measured. One student wheel (My Math Path) has segments smaller than that with no room around them. The list beside it offers every one of the wheel's choices at full size on the same screen; the owner decided on 2026-12-10 that this list is the wheel's equivalent (2.5.8 allows a control to be met by an equivalent one on the same page). A reviewer should confirm it. [CI] |

### Table 3: Success Criteria, Level AAA

Not evaluated.

## Evaluation methods

1. **Automated rules.** axe-core 4.11.4, the WCAG 2.0 and 2.1 Level A and AA rule set, on 172 screen states: 66 a
   student sees (sign-in, Home, Assignments, an open lesson, Grades, Rewards, Tests, My Math Path, a secure test, a
   Live Challenge lobby and round, the math keypad, and all 47 question types), 73 of the teacher's classic view and
   33 of the teacher's new view. Each at 1366×768 and at 390×844 (a phone), each in the light and the dark theme: 688
   readings in all. An automated rule set finds, by common estimates, a third to a half of real accessibility
   problems. It cannot find the rest.
2. **Keyboard walk.** On each screen state, in each size, Tab was pressed from the first control to the last. Each
   stop was checked for a name, a visible change on focus, and not being covered by something else; a control that
   answers only to a mouse, or that Tab never reaches, is reported. 340 walks, 11,709 stops.
3. **Keyboard tasks.** Nine scripted tasks with real key presses: sign in; the skip link; move between pages; answer
   and submit a question and hear the result announced; six dialogs; math boxes and displayed math; graphs; timers;
   the math keypad. 27 checks.
4. **Structure read.** Language, title, headings, landmarks, text alternatives, announcing regions, timers and dialogs
   on every screen state.
5. **Existing automated checks.** The product already runs an accessibility ratchet, a contrast review, 200% text,
   320-pixel reflow, text spacing, target size, Windows contrast themes and a 54-scene keyboard sweep on every change.
   Rows marked [CI] rest on those and were not run again for this report.
6. **Code reading.** Rows marked [code].

Everything ran in Chromium on synthetic users and data. Nothing was pointed at the live system.

## What still needs a person

A published report needs all of these. None can be done by a script.

1. **A screen-reader pass** by someone who uses one daily: NVDA and JAWS on Windows, VoiceOver on an iPad, ChromeVox
   on a Chromebook (the device most students use). At least: sign in; open and finish a lesson with a typed answer, a
   graph question and a multi-step algebra question; sit a secure test; read Grades. For a teacher: start a class,
   open a student's work, enter a grade, create an assignment.
2. **Every "Not Evaluated" cell in Tables 1 and 2** tested, so that the published tables contain none.
3. **Other browsers.** Safari on iPad and Firefox were not used at all.
4. **A keyboard-only and a switch or voice-control pass** by a person, on the graph tools in particular.
5. **Low vision:** a person using 200% to 400% zoom and a screen magnifier on the new teacher view and on graphs.
6. **The owner's decisions**, answered on 2026-12-10: the dark-theme colours and the three dialogs and Escape were
   approved and built; the mastery table on a phone, the new teacher view at 200% text and target size, and the
   lab's red and green were approved and built; the mastery wheel's list is accepted as its equivalent. This draft becomes the document a
   buyer sees only after item 1; the October draft (`VPAT_2.5_WCAG_MathMaster.md`) stays as its evidence file.
7. **A named reviewer's sign-off**, and the contact address.

## Legal disclaimer

This draft describes the product as measured on the date above, by the methods above. It is not a warranty and not a
certification. It has not been reviewed by a qualified accessibility professional and must not be given to a customer
in this form.
