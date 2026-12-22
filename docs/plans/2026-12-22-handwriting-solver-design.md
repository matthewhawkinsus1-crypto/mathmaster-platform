# Solve it by hand ("Drawn algebra steps"): design for the owner's review

**Design only. No code, no rules, no release.** Written 2026-12-22 on `claude/lane-handwriting-solver-design`, from `main` at `33a6e97`. Where a fact comes from the district branch it says "district branch" (`claude/district-platform-phase2`, read at `d4bc8e99a`).

**What this is about.** The proof of concept prints an equation. The student works on it by hand, with a stylus or a finger, and presses Check after each step. The browser reads the writing, gives feedback, and rewrites the equation with what remains. This page says how that could become part of MathMaster.

**I have not seen the proof of concept itself.** It is not in the repository. What I say about it comes from the integrator's written description.

## What you are deciding (one page)

1. **Where first:** inside the box students already get after missing a question, "Practise one like this (no score)". A second button there says **Solve it by hand**. That box is already unscored and unsaved.
2. **A misread can never cost a student anything.** Nothing is graded. The page always shows what it read. If it is not sure, it asks; it does not guess.
3. **One change to the proof of concept.** Today, when a step fails, it tries the second-best reading and tells the student afterwards. I recommend it **asks first**: "Did you write 6?" (section 2.3).
4. **What is stored: nothing.** Handwriting never leaves the device in the first version.
5. **No student sees it until reading is measured** on the writing of at least 30 people it has never seen (section 4).
6. **First mathematics:** one variable, whole numbers, linear equations.
7. **The typed solver stays**, equal and one press away.
8. **Timing:** no building before Monday 11 January 2027. Nothing merges until the district separation releases are finished: Thursday 14 January at the earliest, Thursday 21 January on the comfortable calendar.

The questions for you are H1 to H12, in section 8.

## 1. Where it lives first

### 1.1 What the platform already has

| What | Where | What it means for this design |
| --- | --- | --- |
| The typed step solver | `src/StepByStepAlgebra.jsx`, `src/StepByStepAlgebraCore.jsx` | The student picks an operation, places it on both sides, cancels and simplifies. This is the equal alternative |
| **Crossing out by hand already works there** | `src/strokeGeometry.js`, used by `StepByStepAlgebraCore.jsx` | A student can already draw a line through terms to cancel them. The new feature reuses this check |
| The algebra engine | `functions/shared/algebra/algebraAstEngine.mjs` | Applies moves, finds what cancels, compares two expressions |
| Exact fractions | `functions/shared/algebra/algebraExactRational.mjs` | Keeps 5/2 as 5/2, never 2.5 |
| "Practise one like this (no score)" | `src/platform/supports/workedExample/PracticeLikeThis.jsx` and `practiceLikeThis.js` | A new problem of the same kind. Its label already says "No score · not saved" |
| "Spot the mistake" | `src/platform/supports/workedExample/spotTheMistake.js` | A wrong step with three choices for what is wrong |
| The Scratchpad | `src/ScratchpadOverlay.jsx` | Freehand drawing with pages. It reads nothing. **It saves a picture** (section 3) |
| A teacher's view of saved solver steps | `savedWorkSteps` in `functions/shared/responseInspectorView.mjs` | Shows before and after for each typed step |
| A teacher's preview bench | Math Tools Lab, `src/dev/MathToolsLab.jsx` | Nothing there is graded or saved. Every teacher can open it |

### 1.2 The choices

| Choice | For | Against | Verdict |
| --- | --- | --- | --- |
| **A. Ungraded practice in a lesson** | The no-score place exists and makes its own fresh problem. No record, no teacher work | Students see it only after a miss, on Classwork and Practice. Few will meet it at first | **First** |
| B. Error-analysis warm-up: find and fix a wrong step | Strong teaching. The printed work is ours, so there is less to read | Needs authored wrong steps. Today's "Practise one like this" is never on a Warm-Up, because Warm-Ups have Recovery | Second, after the reading is proven |
| C. Teacher view: each chain of steps, and the class's first wrong step | The most useful thing for a teacher | Must store something about students. Needs a server, privacy work and trust in the reading | Third |
| D. No-calculator STAAR practice, grades 6 and 7 | Fits the rule: `functions/shared/courseCalculatorRule.mjs` gives those classes no calculator, and the switch is on in the code on `main` | There are no grade 6 or 7 lessons yet, only My Math Path question banks. Three of the 212 grade 7 items use the typed solver, none of the 237 grade 6 items. My Math Path is graded by the server, and the "practise one" box is not offered there | Later; needs its own door |
| E. A graded answer | | One misread could cost a grade | Not in this plan |

**Recommendation: A.** It is the smallest honest start: one button, in a box that already promises no score.

### 1.3 Exactly where it would sit

- A button in `PracticeLikeThis.jsx`, beside the typed answer boxes. Those boxes stay.
- That puts it in two places at once, because both use the same box: the assignment (`src/QuestionEngine.jsx`) and Review My Work (`src/components/student/ReviewMyWork.jsx`).
- The rules for when the box appears (`practiceLikeThisOffered`) do not change: never on a Warm-Up, exit ticket (DOL), quiz, test, Recovery or My Math Path.
- The problem comes from the platform's own maker of similar problems (`similarProblem.js`). It already gives, for example, "Solve 6x + 11 = 53 for x" with worked steps.
- The button appears only when the problem is one the feature can handle. Some similar problems have fractions (I got ¾x + 11 = 14). On those there is no button.
- No new web address or screen. It opens over the page, as the Scratchpad does.

### 1.4 Which algebra engine

**Use the repository's engine. Do not bring the proof of concept's.** I ran the repository's engine on sample equations.

| The student's move | What the repository already has |
| --- | --- |
| Add or subtract on both sides | `applyBalancedOperation`: (3x + 6) − 6 = 21 − 6, and it names the cancellation |
| Divide or multiply both sides | The same function, with the work shown as a fraction or with brackets |
| Cancel | `src/algebraCancellationModel.js`, plus the crossing-out check in `src/strokeGeometry.js` |
| Combine like terms | `src/algebraLikeTermsModel.js` |
| Distribute | `src/algebraDistributionModel.js` for the structure. The result is compared by `expressionsEquivalent` |
| Factor | `src/algebraFactoringModel.js` |
| "These make 1", k(x/k) | The cancellation model |
| Is it solved? | `isSolvedEquation` |

Two gaps a build must close:

- **A step judge.** The typed solver asks for one operation and applies it to both sides, so a student cannot write −6 on one side and −5 on the other. By hand they can. A small new piece compares the two sides and decides which move was made. This is the only new algebra logic.
- **The last tidy-up.** With default settings the engine counts x = 10/2 as solved. The hand version must ask the student to finish it.

The proof of concept's own engine is still useful as a second opinion in tests. If the two disagree on any step, the test fails.

### 1.5 It must not slow anyone's first load

- **How:** the drawing screen, reader and samples are a separate file, fetched only when the student presses the button. This is the repository's usual pattern, `lazy(() => import(...))`. `ExampleDialog.jsx`, in the same folder, loads its player this way.
- **What guards it:** a test measures what a student downloads before Home and refuses growth past a fixed allowance (`scripts/check-first-load-budget.mjs`). The baseline is 701,435 bytes, with 8,192 bytes allowed. `initialBundleBoundary.test.mjs` also fails if on-demand code joins the start.
- **One catch:** the first load carries the names of files it may fetch later, so a new file can add a few bytes. The build measures this with `npm run budget:exact`. I did not measure it.
- **With the switch off,** the built files must be byte for byte today's.

## 2. A misread can never cost a student anything

### 2.1 What "not graded" means

It means the feature **has no way to reach a grade**, not that a grade is ignored. `PracticeLikeThis.jsx` already works this way: it passes nothing to a grader, an attempt, a grade or the mastery record. The new screen is given no function that could save, and a test holds that.

So it does not touch: tries, score, time, mastery, My Math Path, rewards, streaks, Google Classroom or the gradebook.

### 2.2 What the student sees

A misread can still hurt without a grade: a student who is right is told they are wrong. So:

1. **Every check starts with what was read:** "I read: − 6 under both sides."
2. **Three answers, not two:** "That works", "Look again", and "I can't read this part". An unclear mark is never called a mistake.
3. **"That's not what I wrote" is always there.** The student taps the mark and picks the right one, or erases and rewrites.
4. **"Look again" names the reading:** "I read − 6 on the left and − 5 on the right."
5. **Back one step** always works.

### 2.3 When it is not sure

| Choice | Risk |
| --- | --- |
| Use the second-best reading, and say so (today) | It uses the second reading *because* that one makes the step right. A student who really wrote 5 can be told "that works" for a 6. Many will miss the note |
| Never try a second reading | More "can't read this". Slower, but honest |
| **Ask first: "Did you write 6?" Yes / No, I wrote 5** | One extra tap |

**Recommendation: ask first.** The equation is not rewritten until the student answers. The question appears for any close call, whether or not the step works, so the question itself does not give away that the step was wrong. The screen lists every reading the student confirmed.

### 2.4 What a teacher sees

**First version: nothing.** The label says "Practice, not graded. Your teacher does not see this." If the teacher view (choice C) comes later, that label changes first, and the view says "as read by the computer; may be misread". It never makes a score.

The live view of a student's work (Spotlight, `src/platform/liveSpotlight.js`) is built from the question's own answer, not from a picture of the screen. The practice box keeps its work to itself, so the drawing should not appear there. A test must prove it before the label is used.

## 3. What is stored

### 3.1 A finding: handwriting is already stored today

- When a student saves a Scratchpad page, its **picture** goes to `grades/{student}/scratchpads`. The data map calls it "handwriting/drawing image" with no automatic expiry (`docs/commercial/data-map.md`).
- The graphing tool can also keep freehand strokes with the student's work (`functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs`).
- The draft page for families says "scratch work" but not "handwriting" (`docs/commercial/privacy-at-a-glance-draft.md`).
- The Texas agreement checklist says "No biometric data is collected" (`docs/commercial/texas-privacy-agreement-checklist.md`).

This does not say anything is wrong. It means your lawyer should look at handwriting **whether or not** this feature is built.

### 3.2 The options

| | **1. Nothing** (recommended) | 2. Steps only | 3. Strokes |
| --- | --- | --- | --- |
| What is kept | Nothing on our servers. The page's memory only, gone when it closes | The equation, each move, the verdict, whether a reading was confirmed. No drawing | The drawing itself: points and timing |
| What it is good for | Practice | The teacher view (C) | Replaying work; improving the reader |
| Families' privacy page | Suggested sentence: "Handwriting in hand-solving practice is read on the device and not sent to us" | "Steps" is already listed. Say the computer read them | Must say handwriting, why, and for how long |
| Data map (`scripts/lib/districtDataMapNotes.mjs`) | No change | A new entry | A new entry, marked handwriting |
| Record list (`tests/platform/tenancy/tenancyInventory.mjs`) | No change | Add the collection as the district's | The same |
| District label on each record | Nothing to label | A top-level collection, written only by the server and labelled at its first write | The same |
| District export and deletion | Nothing to export or delete. The page should say so | Both tools work from the record list, so they follow once it is added. Prove it with a test | The same, but larger |
| One student: deletion and combining accounts | Nothing | Must be added to both paths (`functions/accountsFunctions.js` has the lists) | The same |
| Database rules | None | "Nobody writes from a browser", with rules tests | The same |
| How long | Not applicable | An end date. I suggest the end of the school year | As short as possible, days not months |
| Lawyer | Confirm the wording | Confirm the wording and the period | **Before any design work** |

Why a *top-level* collection: records filed underneath a student's record are not labelled with a district, by design (`placeIsStamped` in `functions/shared/districtTenancy.mjs`). Labelling is also still switched off in the code on `main`. So options 2 and 3 must wait until separation is live.

**Recommendation: option 1.** Practice needs nothing stored. Option 2 is its own later decision, only if you want the teacher view. I do not recommend option 3 for students.

**The proof of concept's "Copy session log" button must not reach students.** It copies strokes. Keep it in the test version only.

### 3.3 For your lawyer

1. **Is handwriting a "biometric identifier"?** Texas lists "a retina or iris scan, fingerprint, voiceprint, or record of hand or face geometry" ([Texas Attorney General](https://texasattorneygeneral.gov/consumer-protection/file-consumer-complaint/consumer-privacy-rights/biometric-identifier-act)). Handwriting is not named there. The federal children's privacy rule covers what "can be used for the automated or semi-automated recognition of an individual", and gives examples ([16 CFR 312.2](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.2)). I read search summaries of both, not the full texts. We would read *what* was written, never *who* wrote it; that difference should be put to the lawyer.
2. Does the answer change for the Scratchpad pictures we already keep?
3. Do the samples in "teach me your handwriting" change the answer, even on the device only? They are tied to one student.
4. The consent form for collecting samples (section 4.3), above all for anyone under 18.

## 4. Reading accuracy across many hands

This is the hard part, and the real research. Today the built-in samples are **one adult's**, with no real 8 or 9.

### 4.1 Three things that help before any new samples

1. **We know the equation.** The reader need not read any mathematics in the world, only the marks that make sense here. This narrows the choices a lot. The catch: "makes sense" must include the *usual wrong* answers, or the reader will lean towards "correct".
2. **Position helps.** A mark under both sides is probably an operation. A long flat line under a side is a division bar.
3. **Refusing is allowed.** A reader that says "I can't read this" one time in ten is better than one that is quietly wrong one time in fifty.

### 4.2 "Teach me your handwriting"

The student writes each digit a few times, and the reader compares against those too.

| Where samples live | Verdict |
| --- | --- |
| **On the device only** | **Recommended.** Nothing leaves it. A new Chromebook means teaching it again |
| On our servers, following the student | Not now. That is stored handwriting (option 3) |

Rules: optional; about a minute; one set per student on a shared device; kept only if the student presses "Remember on this device"; a "Forget my handwriting" button; removed after 45 days unused, as unfinished answers already are (`src/questionDraftStorage.js`). The student's work never depends on it. **An honest limit:** another person using the same Chromebook profile could, with effort, find the samples. A school may also wipe Chromebooks at sign-out; I did not check.

### 4.3 A seeded sample set

| Source | For | Against |
| --- | --- | --- |
| **Adult volunteers you ask** (family, colleagues, friends) | Can start first; simple consent | Adults do not write like sixth graders |
| **Students, with a parent's signed consent** | The right hands | Needs the lawyer's form. Must be outside class credit, with no names |
| A public set of pen digits, [44 writers](https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits) | Real strokes, many hands | Digits only. From the 1990s. I could not confirm its licence |
| Large public sets of handwritten mathematics (MathWriting, CROHME) | Very large | The papers I found give **non-commercial** licences ([MathWriting](https://arxiv.org/html/2404.10690v1), [CROHME](https://arxiv.org/pdf/2611.38852)). Do not use them without the lawyer |
| Students' work on the live platform | Exactly right | **Never without your yes.** Not proposed |

**What to collect:** digits 0 to 9, + − × ÷ / = ( ) and x, a circle, a strike-out, a division bar, and 20 whole steps. Record the grade band, hand used, device and finger or stylus. **No name, no school, no birthday.** The repository is public, so samples never go in it. They live in a private place you choose, and a list by number lets one person's samples be removed on request.

If simple comparison is not good enough, the next step is a small trained reader that still runs in the browser. That is a fallback, not the plan.

### 4.4 How accuracy is measured

**A replay set.** We save strokes from consenting volunteers with what they *meant* to write. The computer replays them and we count. Two parts, split **by person**: some people's writing is used for building; other people's is locked away and used only for the test. Otherwise the score flatters itself.

**The bar before any student sees it.** These numbers are my proposal, not measurements. No accuracy has been measured yet.

| Measure | Bar | Why |
| --- | --- | --- |
| People in the locked test | At least 30, with at least 6 each from grades 6, 7, 8 and Algebra I | One hand proves nothing |
| Steps in the locked test | At least 600 | Zero serious errors in 600 supports "about 1 in 200 or fewer" |
| **A wrong verdict from a misread the student was not asked about** | **At most 1 in 200 steps** | The harmful one. It counts both ways: right called wrong, and wrong called right |
| Steps read correctly first time | At least 95 in 100 | Below this it is annoying |
| "I can't read this" or "Did you write…?" | At most 1 step in 10 | |
| The person it reads worst | At least 85 in 100 | An average can hide one student it fails |
| Left-handed, finger, trackpad | Reported separately | Any group that misses the bar is not offered the button on that kind of input |

If it misses the bar, it does not go to students. We say so and bring you the numbers.

**What the session log gives us.** It is the right raw material: strokes and verdicts. It lacks the one thing a test needs, **what the person meant**. In the test version, add "Was that read right?" after each check. Your own sessions are good for finding faults. They cannot count towards the bar, because the samples came from an adult's hand and one person is one person.

### 4.5 Devices

| Device | What happens |
| --- | --- |
| Tablet or Chromebook with a stylus | Best case |
| Touch screen, finger | Works with larger writing. Thick strokes make 4/9 and 1/7 harder |
| Chromebook without touch, trackpad | **Writing digits on a trackpad is poor.** Offer drawing for crossing out and circling, and a small keypad for the numbers. That mix is still working by hand, step by step |
| Mouse | As a trackpad |
| Phone | Not in the first version. An equation with room to write needs width |

- The button is offered where the browser reports touch or a pen. Elsewhere the student gets the mix above or the typed solver.
- A palm on the screen must not write. When a stylus is in use, ignore touch.
- **I could not find which Chromebooks the district uses, or how many have touch.** The repository says most students use Chromebooks (`docs/accessibility/accessibility-conformance-report-draft.md`), but not which. Question H7.

## 5. The mathematics

| In the first build | Out, and why |
| --- | --- |
| Linear equations in **x**, whole-number coefficients, brackets, x on one or both sides | **Two variables:** more letters to read; y, z and 2 look alike |
| Add, subtract, multiply, divide both sides | **Inequalities:** < and > are easy to misread, and turning the sign is the very skill being taught, so a misread there would mislead |
| Cancel, combine, distribute, factor | **Exponents:** small raised digits depend on size and place |
| **Answers** that are fractions, written with a bar | **Fractions as coefficients:** stacked fractions beside a division bar are the hardest layout. The engine can do them; the reader cannot yet |
| A step that is legal but longer: accepted, "a longer way round", as the typed solver does | **Decimals:** a dot is easily lost |
| | **No solution / all numbers:** needs written words. A later slice with two buttons |

Order for later: grade 6 one-step and grade 7 two-step equations, fraction coefficients, then inequalities. (The Texas standards 6.10A and 7.11A cover inequalities too, so the first build covers only part of them.)

## 6. Every student can do this

- **The typed solver is the equal choice.** "Type my steps instead" is on the drawing screen from the first second, on the same equation. It never says "easier" or "for accommodation", and never asks why. **This needs work:** today the practice box offers only answer boxes, not the step solver. The slice that adds drawing must also add this.
- **Keyboard:** the typed solver has a keyboard route today: arrow keys to place a term (`src/algebraOperationPlacement.js`), Tab and Enter to cancel. All the drawing screen's buttons work by keyboard. Freehand drawing itself cannot, and the repository already treats freehand as exempt from the keyboard rule (`docs/accessibility/KEYBOARD_SWEEP.md`). That is fair only because the typed way is there.
- **Screen readers:** the equation, what was read and the verdict are announced. The drawing is not. "Type my steps instead" comes first in the reading order.
- **Limited hand movement:** large writing space, no time limit, crossing out by tapping, undo.
- **Other:** colour is never the only sign; English and Spanish wording; left-handed layout; works at 200% text and in dark and high contrast.

## 7. A staged build

**How the switch works.** The repository's newest pattern is one line that is on or off, read by both the build and the server (`functions/shared/learningDesignSwitches.mjs`). I would add `DRAWN_STEPS`, **off**. While off, nothing of it is in the built site. It also needs:

- a row in the list of switches, which a test enforces (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, held by `tests/platform/switchLedger.test.mjs`);
- a box "b" (behind a switch that is off) for every change, in `docs/plans/switch-ledger/`, with the lane's notes;
- before a second district uses it, a per-district switch, `drawnSteps`, off for all (`functions/shared/districtFeatures.mjs`). District records that do not mention it read it as off, so none breaks.

**The slices.** Each is asked by number. Merging, releasing and turning on are three separate questions.

| Slice | What | Main tests | What you are asked |
| --- | --- | --- | --- |
| **S0. Collect and measure.** Outside the platform; no student account | Consent form, volunteers, replay set, first true numbers for the proof of concept | The replay count, split by person | "May we ask these people?" and "Is the lawyer's form agreed?" |
| **S1. The reader and step judge.** No screen; loaded by nothing | Reading rules and samples as plain code, joined to the existing engine. Only samples with consent to publish go in, because the code is public | Every move, right and wrong; one-sided mistakes; "not sure" never becomes "wrong"; agreement with the proof of concept's engine | "Merge S1, switched off?" |
| **S2. The screen, on a test page** like those in `tests/browser/` | Drawing, read-back, "Did you write…?", undo, keypad mix, "Type my steps instead" | Browser walks with recorded strokes; keyboard; screen-reader names; contrast; small Chromebook; nothing sent over the network | "Try it. Are the words right?" then "Merge S2, switched off?" |
| **S3. The button in the practice box** | `PracticeLikeThis.jsx` gains the button, behind the switch | Off: built files identical to today's. On: never on a DOL, quiz, test or Warm-Up; cannot reach a grade; first load within its allowance | "Merge S3, switched off?" |
| **S4. The bar, then turn it on** | The locked test; you and a few adults use it for a week; the numbers on one page | Section 4.4, all of it | "It read N of M. Turn it on for DeSoto?" |
| S5. Error-analysis warm-ups | A wrong step to mark and correct | Its own design page | Later |
| S6. Teacher view, steps only | The first stored record | Rules, district label, export, deletion, combining accounts, privacy pages | Later, after the lawyer and after separation is live |
| S7. Grades 6 and 7 STAAR practice | Its own door for those classes | No calculator, by the existing rule; accommodation respected | Later |

**A one-class trial.** The switch is all or nothing, so a trial in one class needs a small extra setting. Question H11.

**Turning it off again** is the same one line and a release. Nothing is stored, so there is nothing to clean up.

**When.**

- To Friday 8 January 2027: no building. This page, your answers, and perhaps the lawyer's question. The freeze itself is your Q102: whole days, Tuesday 5 to Friday 8 January (district branch, `docs/commercial/owner-decisions.md`).
- From Monday 11 January: S0, and S1 on its own branch, unmerged.
- After the last separation release, called R7: merging may be asked. The break calendar (district branch, `docs/plans/2026-12-21-break-calendar.md`) puts R7 on Thursday 14 January at the earliest, or Thursday 21 January.
- This never joins a separation release.

## 8. Questions for you

| | Question | My recommendation |
| --- | --- | --- |
| **H1** | Should it start as ungraded practice in the "Practise one like this" box, after a miss on Classwork and Practice? | **Yes** |
| **H2** | When it is not sure, should it **ask** "Did you write 6?" before going on, instead of assuming and telling the student afterwards? | **Yes, ask** |
| **H3** | What is stored in the first version: (a) nothing, (b) steps only, (c) strokes? | **(a) Nothing** |
| **H4** | Do teachers see nothing in the first version, with a label that tells students so? | **Yes** |
| **H5** | May "teach me your handwriting" keep samples on the student's own device only, when the student asks? | **Yes, once the lawyer has answered** |
| **H6** | Who gives the first samples: (a) adult volunteers only, (b) adults first, then students with a parent's signed consent, (c) a public set only? | **(b)**. The bar in H8 cannot be met without students |
| **H7** | Can you tell us which Chromebooks your students have, and whether they have touch or a stylus? | **Please.** It decides how many students can use this |
| **H8** | Is the bar in section 4.4 right, above all "at most 1 wrong verdict in 200 steps", with no student use until it is met? | **Yes** |
| **H9** | Is the first mathematics one variable, whole numbers, no inequalities, fraction coefficients, exponents or decimals? | **Yes** |
| **H10** | May the lawyer be asked section 3.3 now, including about the Scratchpad pictures already kept? | **Yes, now.** It does not depend on this feature |
| **H11** | When the bar is met: (a) one class first, or (b) every class at once? | **(a)** It costs a small extra setting |
| **H12** | May S0 and S1 start on Monday 11 January, with nothing merged until separation is fully live? | **Yes** |

A graded version is not asked. If you ever want one, it would need its own page and real classroom numbers first.

## 9. What I did not check

- The proof of concept: its page, its code and how well it reads today.
- No build was run, so no size was measured. The engine was run on a few sample equations only.
- How many of your lesson questions would offer the button. I tried to count from the import files, but they do not name the solver in a form my quick count could read.
- Which devices the district has, whether they have touch, and whether they are wiped at sign-out.
- That a teacher's live view leaves the drawing out (section 2.4): I read the code's own description, and did not run it.
- The full legal texts, and the licences of the public sample sets. I read search summaries, not the originals.
- How it feels on a real Chromebook, or in a real screen reader.
