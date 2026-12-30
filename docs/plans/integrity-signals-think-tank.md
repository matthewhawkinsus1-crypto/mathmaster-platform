# Integrity signals: think tank

**What this is:** a design page, no product code. It answers the owner's words of 30 December 2026: are the behaviour signals logically relevant, can the platform see a screenshot, what other evidence is there, what can be refined, what can be automated.

**Read from:** `main` at `23f5bdcca`. Every "file:line" is on that commit. Nothing here was tried on the live site or on production data.

**Second part, added the same day:** the owner read the summary and asked for more (his words are at the head of section 8). Sections 8 to 12 answer him: the watched re-check, in class against outside class, a walk through every monitoring tool, what may be said to a district, and when to build. The two fixes this page asked for first (the Test's pause clock, the projected mark) are with the owner as Q789 and Q790.

**One rule for this page:** the repository is public. Where a signal can be got round, this page says only "a signal a student can avoid". The detail went to the integrator by message.

---

## The five answers first

1. **Can the platform tell when a student takes a screenshot? No.** A web page is not told. We tested it (section 3). So a screenshot cannot be "documented as more evidence" by us. Only the district's device settings can switch screenshots off.
2. **A photo from a second device cannot be seen by any software.** The answer is evidence that does not depend on catching the act (section 4). The strongest is a short "show me" question with new numbers.
3. **No signal today lowers a grade or writes a zero by itself.** A zero needs a teacher's tick. That part is sound.
4. **One thing today does punish with no teacher:** a Test the platform pauses after 3 counted events keeps its clock running, and can be turned in by the platform with blanks counted as zero. Fix this before building anything new (section 2, item T1).
5. **Several signals are too weak to count as they do now.** A window losing focus, a right-click and a shortcut key should be context, not strikes (section 2).

---

## 1. Inventory: what is recorded and what a teacher is shown

There are **two separate systems**. They do not share records and no screen shows both.

### 1A. Secure Tests and practice tests

**Where it runs.** Course Tests, retests and the SAT, ACT, TSIA2 and ASVAB practice tests. One place starts it: `src/components/assessment/SecureExamContainer.jsx:835-860`.

**Where it does not run.** Quiz, a plain assignment of type "test" that is not a Test Cycle, Test Review, Corrections, My Math Path, Live Challenge. A Quiz has no Test logger at all.

**The six events** (`src/platform/assessment/examIntegrityLogger.js:3-10`):

| Event | What triggers it |
| --- | --- |
| `tab_switch` | the tab becomes hidden |
| `window_blur` | the window loses focus, for any reason |
| `fullscreen_exit` | full screen ends |
| `copy_paste_attempt` | copy, cut or paste anywhere on the page |
| `context_menu` | right-click or long press the page did not already cancel |
| `shortcut_attempt` | F12, Ctrl/Cmd+C, V, X, or Ctrl/Cmd+Shift+I, J, C |

Leaving events a moment apart are one event (`:12-21`, owner's Q403 and Q447).

**What is stored.**
- One document per event in `examIntegrityEvents`: the kind, a short detail, the server's time, the student, the session, the district (`functions/testCycleFunctions.js:1064-1076`).
- A count on the session, `violationCount`, and the lock.
- Not stored: which question was on screen, how long the student was away, when they came back. The browser's own time is made and then dropped (`src/services/secureExamService.js:529`).

**How long.** No end date. "Kept until the district's data is deleted at the end of its contract" (`docs/commercial/data-map.md:74`).

**Who sees it.**
- Students and teachers cannot read the events. The rule is "nobody from a browser" (`firestore.rules:3176`). **No screen reads the events back.** A teacher sees a bare number in the "Integrity" column (`src/components/assessment/ProctorLiveMonitor.jsx:55`) and, only while locked, "Locked · 3 integrity events" (`src/platform/teacher/testCycleTeacherRows.js:73-77`).
- The student is told the rule at the start, and warned at 1 and at 2 (`src/platform/assessment/secureExamNavigationModel.js:278-289, 318-325`).

**What it does automatically.**
- The third event of any mix pauses the Test (`functions/lib/secureExam.js:18`; `functions/testCycleFunctions.js:1072-1073`). Only the student's teacher, or the platform administrator, can let them back in (`:2037-2045`).
- **The clock keeps running through this pause** (`functions/lib/secureExam.js:107-110`). A teacher's own pause stops the clock.
- **A timed Test left paused is turned in by the platform** two minutes after its time ends, blanks as zero (`functions/lib/secureExam.js:194-195, 220-223`).
- Letting the student back in does not reset the count, so one more event pauses it again at once (`functions/testCycleFunctions.js:1495`).
- No score formula reads the count. No family message, no conduct record.

**District.** Events and sessions carry `district`.

### 1B. Ordinary work: Warm-Up, Classwork, Practice, DOL

**Stored facts, "Worth a conversation"** (`src/platform/signals/attemptSignalFacts.js`; decided by the owner 20 and 21 November 2026, `docs/platform/SHOWING_THE_PROCESS.md` section 7):

| Fact | What triggers it | Line |
| --- | --- | --- |
| Left the page, then a burst of right parts | the page was hidden for a while, then several parts went right soon after the return | `:201-218, 322-332` |
| Pasted into a math box | a paste into a math answer box. What was pasted is never read | `:219-230, 299-308` |
| Right first time on a hard question, no tool work | first attempt, all right, a hard question, no scratchpad or tool used | `:334-350` |

- Stored at `grades/{student}/attemptSignals`, one document per fact, with the section, whether it was class time, and the supports in effect (`src/platform/signals/attemptSignalWriter.js:19, 50`).
- Not recorded in Quiz, Test, Review, Corrections, My Math Path, Recovery or Live Challenge.
- No switch: on for every student doing credit work.
- **Supports are respected.** No "left the page" fact for a student with text to speech, translation, glossary lookup or every-part-at-once; no "pasted" fact with the word-processor support (`attemptSignalFacts.js:90-108`).
- No end date. Does not carry `district` itself (it sits under the student's grade record, which is tied to the district through the roster).
- Teacher and platform administrator only. "Students never see them." The teacher can "Mark reviewed" with a note. They are kept off projected tiles (`src/components/teacher/LiveClassMonitor.jsx:1457`).
- **Never changes a score** (pinned by `tests/platform/attemptSignalsNeverGrade.test.mjs`).

**Live presence** (`src/livePresence.js`; `src/App.jsx:3158-3180, 3269-3357`):
- Every 20 seconds while an assignment is open: is the page visible, a count of long hidden spells, last answer activity, counts answered and right, how many right answers were unusually fast.
- No addresses of other sites, no answer text, no keystrokes, no pictures.
- Deleted within minutes. One small summary per session is kept in `studentSessionSummaries` with no end date. Both carry `district`.

**What the teacher is shown in the Live Class Monitor** (`src/components/teacher/LiveClassMonitor.jsx:83-91, 319-361`): "Offline", "Not started", "Idle", "Behind pace", "Low accuracy", "Stuck", "Hand raised", and "Integrity review".

**"Unusual response pattern — review"** (`src/platform/teacher/studentSupportSignals.js:54-109`; fast-answer limits in `src/platform/teacher/rapidCorrectness.js:45-53`):
- Worked out on the teacher's screen, **not stored**. It needs high accuracy, several unusually fast right answers on harder questions, **and** either repeated long hidden spells or a sharp mismatch with the student's established record. Speed alone never raises it.
- It does nothing by itself. The teacher may press "Log integrity review" or "Dismiss pattern".

**Other computed prompts** (same file): Watch Practice, small groups, "Low-productivity session — review", parent follow-up. The parent follow-up cannot come from telemetry alone.

**Case review** (`docs/STUDENT_CASE_REVIEW_DESIGN.md:231-264`; `src/platform/caseReview/workPatternSignals.js`): counts of the stored facts, by month, by section and by class time, always headed "not conclusive". A word guard refuses any generated sentence that says a student cheated, copied or used AI (`src/platform/caseReview/narrativeGuard.js:22-63`). Secure Test events are **not** in case review.

**My Math Path:** no integrity signal. **Live Challenge:** no integrity alert; an impossible pace is refused without credit and without a record.

### 1C. What a teacher's decision does

| Teacher's action | What follows | Where |
| --- | --- | --- |
| "Log integrity review" | Stored in the teacher's support log (`studentSupportEvents`, append-only, students cannot read, carries `district`). While open: the TEAMS sync does not **raise** a lower TEAMS grade; a Late Pass is refused; a new Practice Pass 100 waits. **No grade changes.** | `functions/shared/integrityReviewHolds.mjs:1-36`; `functions/shared/latePass.mjs:396-398`; `functions/shared/teamsPracticePass.mjs:26-28` |
| "Dismiss" or "Close review" | The hold ends | `integrityReviewHolds.mjs:21-32` |
| "Apply 0% Integrity Consequence", with the tick "I personally confirm this incident" | A zero on the assignment or section; an incident and a "parent follow-up" to-do for the teacher; the zero goes to Google Classroom and over any TEAMS number | `functions/gradingFunctions.js:2612-2750`; `src/components/teacher/AssignmentGradeOverrideControls.jsx:80-90` |
| "Restore" | The zero is lifted | `gradingFunctions.js:2699-2712` |

- The server refuses a consequence that comes from a system signal (`gradingFunctions.js:2630-2637`).
- The student reads the teacher's chosen reason, for example "Grade set by your teacher: Unauthorized assistance / cheating." (`src/platform/student/studentGradeCenterModel.js:158-173`). The note and the teacher's name are not shown.
- While a review is open the student may meet two neutral lines: "Your teacher is reviewing this work. A Late Pass cannot be used on it." and "Your teacher needs to review this grade." (`functions/shared/myTeamsGrades.mjs:98-102`).
- Nothing is sent to a family automatically.
- Rewards and points are never taken away automatically.
- Retest and Corrections do not read integrity at all.

---

## 2. Is each signal logically relevant?

**The test for "relevant":** does the signal happen much more often when a student is getting outside help than when they are not? And is the innocent story rare?

Each item says: the innocent stories, whether it is a signal a student can avoid, and a rank. **Keep**, **Refine**, **Context only** (shown to the teacher beside other facts, never counted, never a strike) or **Remove**.

### Secure Test events

**T1. The pause at 3 and what it does to the clock — REFINE FIRST.**
This is where the product comes closest to accusing and punishing by itself.
- Three events of any kind pause the Test. The teacher is not alerted; they must have the screen open.
- The pause screen says "Your answers are saved" but not that time is still running. The teacher-pause screen says "your time is stopped".
- A student on extended time loses that time too.
- If nobody lets the student back in, the platform turns the Test in.
- The teacher's label reads "Locked after leaving the test" (`secureExamNavigationModel.js:552`) even when all three events were right-clicks.
- Recommend: the platform's pause stops the clock exactly as a teacher's pause does; the platform never turns in a Test that is waiting for a teacher; the label says what happened ("Paused after 3 counted events"); the teacher sees which events and when; letting the student back in gives them a fresh allowance.

**T2. The tab becomes hidden — KEEP, refined.**
- Innocent: a Chromebook lid closing or the screen sleeping; the sign-in screen appearing; a teacher's classroom-management tool taking over the screen; a system update prompt.
- It is a signal a student can avoid.
- Relevant, because a hidden Test is the one event that plainly means the Test was not on screen. Refine: record how long, and which question. A two-second gap and a four-minute gap are not the same fact.

**T3. The window loses focus — CONTEXT ONLY.**
- Innocent: a notification; a battery or Wi-Fi bubble; the on-screen keyboard or its settings; an assistive tool such as dictation, a magnifier or a screen reader's own window; clicking the address bar; a touch on the shelf; the teacher's own pop-up message.
- Ordinary work already says these are "too ambiguous to be useful" and counts only long hidden spells (`src/App.jsx:3161-3165`). Tests count every one. The two rules contradict each other.
- Recommend: count it only when it lasts; otherwise show it as context.

**T4. Full screen ends — CONTEXT ONLY.**
- Innocent: the Escape key, pressed by habit to close a calculator or a menu; a device that refuses full screen; rotating a tablet.
- It says the picture changed size, not that the student looked anywhere else.

**T5. Copy, cut or paste — REFINE.**
- Innocent: copying your own number from one answer box to the next; Ctrl+C with nothing selected; a held key repeating (read from the code, not tried: each repeat counts as its own event, `examIntegrityLogger.js:121-126`, so one long press could reach three).
- Recommend: keep blocking it; count it only when it is a copy **of the question** or a paste **from outside the page**; never count a repeat.

**T6. Right-click or long press — CONTEXT ONLY.**
- Innocent: a long press on a touch screen is how a caret is placed. Three long presses once locked a student out (`docs/handoffs/SECURE_RICH_TOOLS_2026-10-06.md:45`). The fix covered math fields only.
- Keep blocking the menu. Do not count it.

**T7. Shortcut keys — CONTEXT ONLY for C, V, X (same as T5); REMOVE as a counted event for F12 and the developer-tool keys** on a managed Chromebook, where the district already turns those tools off. Keep blocking them.

**T8. No exemption for accommodations — REFINE.**
The Test pause has no exemption for a student whose plan uses an outside tool. The stored facts in ordinary work do. Recommend the same list applies to Tests, and that a student with such a plan is never auto-paused: their events go to the teacher as context.

### Ordinary work

**S1. Pasted into a math box — KEEP.**
- Innocent: pasting from your own notes; a dictation tool; a password manager or autofill. The word-processor support is already exempt.
- It is a signal a student can avoid.
- Still the most logically relevant stored fact: a math answer rarely arrives by paste in honest work.

**S2. Left the page, then a burst of right parts — KEEP, refined.**
- Innocent: opening a class resource or the textbook the teacher linked; a split screen with notes; coming back from the restroom and entering work done on paper; the screen sleeping while the student worked on paper.
- It is a signal a student can avoid.
- Refine: paper working is the main innocent story, so the teacher's view should say "ask to see the paper" beside it.

**S3. Right first time on a hard question, no tool work — CONTEXT ONLY.**
- Innocent: a strong student; mental math; working on paper, which the platform cannot see.
- It has no accommodation exemption. On its own it describes the best students in the class. It becomes useful only beside S1 or S2, or a failed "show me" question (section 4).

**S4. "Unusual response pattern — review" — KEEP the rule, REFINE the display.**
- The rule is careful: speed alone never raises it.
- Innocent: a student who has just improved sharply (the "mismatch" half can raise it with no focus loss at all); a student retaking familiar questions.
- It ignores supports. Recommend it reads the same exemption list as the stored facts.
- **The pill on the student's tile says "Integrity review" before any teacher has opened a review** (`LiveClassMonitor.jsx:326`), and it still draws beside a named student on the projected "Large room tiles" (`:319-328, 1449`; the neighbouring chip is guarded at `:1457`). Recommend: the mark reads "Noticed" (the one vocabulary of section 10), and never draws while projecting.

**S5. "Idle", "Away N min", "extended inactivity" — CONTEXT ONLY, reworded.**
- They mean only "the tab was hidden at the last check". A student reading, thinking or working on paper looks the same. "Away N min" counts from the last answer, not from when the tab was hidden, so it can overstate.
- "Confirm off-task" is offered for "Behind pace" alone (`LiveClassMonitor.jsx:354-356`). Being behind is not being off task. Two confirmed days lead to a suggested family follow-up. Recommend: offer it only for "Idle", and reword to "I saw this student off task".

**S6. Long hidden spells, as a count — CONTEXT ONLY.** Already treated so in the code's own words: "never as proof of off-task behavior" (`src/App.jsx:3161-3165`).

**S7. "Low-productivity session — review" — KEEP.** It needs a long session, a low active share, little work **and** classmates who were active at the same time. Reasonable. One line elsewhere should go: "The first thing to fix is engagement, not rigor." (`src/platform/teacher/needsAttention.js:273`) states a cause from counts alone.

### Where the product today comes close to accusing by itself

1. The Test pause, its running clock and the platform turning the Test in (T1).
2. "Integrity review" beside a name on the projector (S4).
3. "Locked after leaving the test" when the student did not leave (T1).
4. "Confirm off-task" for a student who is only behind (S5).
5. The teacher's family "Student Progress Brief" lists **every** support event for the student, unfiltered (`src/components/teacher/ParentContactCenter.jsx:122`; `src/platform/teacher/parentContactCenter.js:153`). An unconfirmed review mark, or a signal the teacher dismissed, can land in text meant for a family.
6. Lifting a zero leaves the incident and the family follow-up to-do standing (`gradingFunctions.js:2723`).
7. An open review never ends by itself. It holds a raise and blocks a Late Pass for as long as the teacher forgets it.
8. The student-facing words avoid "cheating" everywhere except one: the teacher's chosen reason "Unauthorized assistance / cheating" is shown to the student. That is a teacher's decision, so it is acceptable, but the reason list is worth the owner's eye.

---

## 3. Screenshots, exactly

### What we tested

In Chromium on Linux, in this session, on a test page that listened for every event a page can hear (visibility, focus, blur, resize, full screen, copy, cut, paste, right-click, print, keys):

| What was done to the page | What the page heard |
| --- | --- |
| The browser captured the visible page | nothing |
| The browser captured the whole page | nothing |
| The browser recorded the page as video | nothing |
| A program outside the browser grabbed the whole display (the picture shows the question clearly) | nothing |
| Print to PDF | "before print" and "after print" |
| A Print Screen key press delivered to the page by the test tool | key down and key up |
| Reading the clipboard without permission | refused by the browser |

There is no "screenshot" event in the browser at all.

**What could not be tried:** a real Chromebook, a real Windows or Mac keyboard, an iPad. The key-press row above was a key sent straight to the page by the test tool. A real screenshot key is taken by the operating system first, and whether the page hears anything is **NOT VERIFIED** on any real device. The test tool also keeps a page "visible" when another tab opens, so the tab-switch signal could not be reproduced here; its logic is covered by the repository's own test (`tests/platform/examIntegrityOneSlip.test.mjs`, 8 of 8 passing locally).

### By device

- **Chromebook.** The screenshot key and the capture tool belong to ChromeOS. The page is not told. Whether the capture tool makes the window lose focus for a moment is NOT VERIFIED; if it does, it looks exactly like a notification.
- **Windows.** The capture tools belong to Windows. The page may hear one key of one shortcut, and is not told that a picture was taken. NOT VERIFIED on a real machine.
- **macOS.** The capture shortcuts are taken by the system. NOT VERIFIED.
- **iPad.** Hardware buttons. The page hears nothing.
- **Lens and "search this page" in Chrome.** These are the browser's own features, outside the page. Whether the page hears anything is NOT VERIFIED. Treat as a signal a student can avoid.
- **Screen sharing and recording.** A page knows only about a recording the page itself asked for. It cannot see another program recording.
- **A second device's camera.** No software on the first device can see it.

### What follows

- A key press is not a screenshot, and a screenshot needs no key press. If we recorded "Print Screen pressed" it would be **context only**: it misses most captures and fires for students who did nothing with the picture.
- Blocking has the same limit. Hiding the page when focus is lost, or stamping the student's name faintly across the question, deters and helps trace a shared picture. It does not stop a phone. The name stamp is worth a small trial (section 7, slice 8); it adds no new recording.
- The platform's own words already say this: "No web page can stop a phone from photographing a screen." (`docs/platform/SHOWING_THE_PROCESS.md:56`).

### What a district can do that we cannot: one page for a technology director

> **Every setting below is NOT VERIFIED.** Google's administrator documentation could not be reached from the session that wrote this page, so nothing is quoted. The names are the ones to look for in the Google Admin console; confirm each against Google's current help before relying on it.

**MathMaster is a web page. It cannot see or stop a screenshot, a browser AI feature, or another site. Your managed-device settings can.**

On managed Chromebooks, for the student organisational unit:

1. **Turn off screenshots and screen recording.** Look for "Screenshot" (policy `DisableScreenshots`) and "Screen video capture" (`ScreenCaptureAllowed`).
2. **Turn off Lens and "search this page".** Look for the Google Lens settings (`LensOverlaySettings`, `LensRegionSearchEnabled`).
3. **Turn off the browser's built-in AI features and the side panel search.** Look under "Generative AI" (`GenAiDefaultSettings`, `GeminiSettings`) and side panel settings.
4. **Block AI answer sites, or allow only the sites a Test needs.** `URLBlocklist` and `URLAllowlist`, and your web filter.
5. **Turn off incognito, developer tools and unapproved extensions.** `IncognitoModeAvailability`, `DeveloperToolsAvailability`, the extension allow list.
6. **For Tests, use a locked session.** A kiosk session that opens only the Test address, with no other tabs or apps. Google describes this for state assessments; ask whether a web address can be set up as a kiosk app for your devices.
7. **Phones.** No device setting reaches a personal phone. This is the school's phone rule and the teacher's eyes. (Texas districts adopted device rules under a 2025 state law; NOT VERIFIED here.)

What to tell us: which of these are on. MathMaster does not check the device and will not claim a Test was locked down on the browser's word alone (`docs/plans/2026-12-09-district-platform-strategy.md:64-68`).

---

## 4. Evidence that does not depend on catching the act

Each of these works even when the help came from a phone. None of them proves anything alone. Each says what we hold today, what we would need to start recording, the fairness risk and what the teacher would see.

What we hold today comes from `docs/plans/2026-12-17-student-data-capture-inventory.md` (on the working branch) and the code on `main`.

### 4.1 A "show me" question with new numbers — the strongest idea

*The owner asked for a stronger form of this, watched by the teacher and worked by hand. It is designed in section 8, which replaces the unwatched version below.*

**The idea.** After a section, the platform deals one more question of the same kind with new numbers. A student who knows it passes in about a minute.

**Make being asked mean nothing.** A random few students in every class get one every time. Students with stored facts are a little more likely to. Nobody, including the student, can tell which reason applied. Being asked is routine, not an accusation.

- **Today:** question families already deal different numbers per student (`docs/architecture/question-families-and-practice-recovery.md:102-138`). Nothing new to record about behaviour.
- **To record:** one fact per re-check: asked, right or not, time taken, class time or not, supports in effect.
- **Fairness:** supports and extended time apply as usual. A miss is not evidence by itself: everyone slips. One miss opens an offer of help; only a pattern goes to the teacher. It never lowers the first grade.
- **Teacher sees:** "Re-check on Lesson 4 Practice: right in 52 seconds." or "Re-check: not right. First answers on this section: 9 of 9."
- It is strongest when done in the room.

### 4.2 In class against outside class, and practised against tested

**The idea.** A student's own work, compared with itself: first-try accuracy in class time against outside it; practice against the supervised Test on the same skills.

- **Today:** every stored fact already carries "during class or outside"; grades hold first attempts and time; Test Cycle holds Test results. **Nothing new to record.** It is arithmetic on what we hold.
- **Fairness:** test anxiety; a student who works better at home with a quiet room or a tutor (help that is allowed); extra tries in practice (so compare first tries only); a small number of questions. Show it only when the gap is large and the counts are not small, and always with the counts.
- **Teacher sees:** "Practice first tries on this unit: 18 of 20. Test on the same skills: 3 of 10."
- **This is also the answer to "make the data more reliable".** The platform need not decide why. It can say "practice results for this student on this unit may not show what they know" and lean on the supervised result when it recommends what to teach next.

### 4.3 Different numbers for each student, and an answer that fits someone else's version

**The idea.** If every student has different numbers, a shared photo does not fit. And an answer that is wrong for this student but exactly right for a classmate's version is hard to explain innocently.

- **Today:** built, but a choice per question; "shared" sections give everyone the same numbers on purpose; older generated questions repeat among classmates.
- **To build first:** a count for the teacher, "14 of 20 questions in this assignment have per-student numbers".
- **To record:** nothing new if the answer history switch is on (`studentAnswerHistory`, built in #843, off, and no screen reads it yet).
- **Fairness:** low risk when versions truly differ. Where numbers are shared, classmates giving the same wrong answer is normal (a common mistake). Use the rule already approved for recommendations: if most of the class gives the same wrong answer, check the answer key first (`docs/plans/2026-12-17-recommendations-from-student-data.md:68`).
- **Teacher sees:** "Question 6: the answer entered fits a different version of this question." One student's record never names another student.

### 4.4 Time to answer, against the question and the student's own history

- **Today:** one time per question in ordinary work; the fast-answer rule by question demand (`rapidCorrectness.js:45-53`). **In a secure Test there is no time per question at all**, only first-open and last-save.
- **To record:** the time each Test question was on screen. No new kind of data, one more number.
- **Fairness:** fast is what fluent looks like. Slow means nothing. Compare a student with their own usual pace, never with the class. Never alone.
- **Teacher sees:** "6 right answers on harder questions, each faster than this student's usual time on easier ones."

### 4.5 A right answer with no working, on a question that asks for it

- **Today:** S3 guesses "needs working" from difficulty. Steps and tool work are stored for ordinary work (the last 80 steps); Tests keep the final tool work only.
- **To build:** let the question itself say "this one needs working shown" (the show-the-step checkpoints already do, `SHOWING_THE_PROCESS.md:69-73`), and use that mark, not the difficulty.
- **Fairness:** paper. Most honest missing working is on paper. The teacher's line must say so.
- **Teacher sees:** "No working recorded on 5 of 6 questions that ask for it. Paper working is not visible to MathMaster: ask to see it."

### 4.6 Identical wrong answers or identical timing across students

- **Today:** not built. No legal page covers comparing classmates' answers.
- **Fairness:** the highest risk on this list. Partner work the teacher allowed looks identical. A common mistake looks identical.
- **Recommend:** only inside one class, only on questions with per-student numbers (where it becomes 4.3), only for the teacher, and only after the teacher can mark an assignment "working together was allowed". Timing across students: not now.

### 4.7 Answers pasted, or arriving whole; how a typed answer was built up

- **Today:** "pasted" exists for math boxes. Nothing records how an answer was built. The owner's rule of 20 November is "No keystrokes, screenshots, camera or contents are recorded" (`SHOWING_THE_PROCESS.md:231`).
- **The only version worth weighing:** three coarse counts per answer, no keys and no content: time from the question opening to the first entry; time from first entry to submit; whether the answer was entered in one piece, by the on-screen keypad, or pasted. An earlier ideas log proposed the same (`docs/qa/2026-11-03-pr537-walkthrough/ideas-log.md:52-58`).
- **Fairness and law:** dictation, switch access, autofill and the keypad all make an answer "arrive whole". The legal research warns that a stored behavioural pattern that could identify a person is a different class of record, and says to stop and research again before storing timing (`docs/commercial/legal-research/01-handwriting-biometric.md:58, 125-126` on the legal research branch). Typing rhythm must never be stored and the platform must never try to tell who is typing.
- **Rank:** last. It needs the owner's new yes because it touches his 20 November rule.

### Also suggested

- **A teacher's own look.** One tap on the evidence summary: "I asked the student to explain it: they could / they could not." The best evidence there is, and it is the teacher's.
- **An honest line to students** at the start of credit work: what is noticed and that the teacher may ask them to show a question again. Deterrence without recording anything.

---

## 5. What to automate, and what never to

### One evidence summary per student per assignment

One card for the teacher, built from what is already stored, in three parts. An example:

> **What we saw**
> - 9 of 9 right on the first try in Practice, outside class time.
> - 2 answers pasted into a math box (questions 4 and 7).
> - No working recorded on 5 of 6 questions that ask for it.
> - Re-check question: not right.
> - Test on the same skills: 3 of 10.
>
> **What it could mean**
> The practice answers may not be this student's own work.
>
> **What else could explain it**
> Working done on paper. Help at home that you allow. A bad day on the Test. Supports in effect: none recorded. This student's first tries were at 40% last unit and may have improved.
>
> **Not conclusive.** Nothing here has changed a grade.
>
> [Ask a re-check in class] [Hold this grade for my review] [I talked with the student] [Nothing to follow up]

Rules for the card:
- Facts with counts; never a score, a percentage "likelihood" or a colour for the student.
- "What else could explain it" is always filled, and always names supports in effect and paper.
- The word guard that case review uses applies to every sentence.
- Secure Test events appear here too, with kind and time, so the teacher finally has something to review.
- No card when there is nothing: most students never have one.
- Never on a projected screen. Never to a student. Never copied into a family brief unless the teacher confirmed it.

### What the platform may do by itself

- Record the facts already decided, and build the card.
- Deal a routine re-check question to a random few, and a little more often where facts exist (4.1).
- Lean on supervised results when practice and Test disagree, for its own teaching recommendations only (4.2).
- **Suggest** a hold, and remind the teacher of a review left open for more than a set number of days.
- Pause a Test after counted events, **once T1 is fixed**: clock stopped, teacher alerted, nothing turned in.

### What stays a teacher's decision, always

- Starting a hold. Today only the teacher's mark holds anything, and a system signal "opens nothing" (`integrityReviewHolds.mjs:19-20`). Keep that. The platform suggests; the teacher taps.
- Any zero, any lowered grade, any refused credit.
- Any word to the student or the family that there is a concern.
- Closing a review.

### What is never built

- A grade lowered, a zero, or work turned in by the platform because of a signal.
- A lasting label or risk score on a student.
- Identifying who is typing, the camera, the microphone, screen pictures, other sites' addresses.
- Comparing students across classes, schools or districts for integrity.

---

## 6. Privacy and law

Written by an assistant that is not a lawyer. The legal pages are on the branch `claude/lane-legal-research` under `docs/commercial/legal-research/`; none is on `main`.

**The owner's standing words (23 December 2026):** "No former teacher access to student records. I do not sell student information. Other students can not view a students grade."

What they mean here:
- Integrity records follow the student to the current teacher. A former teacher sees none. The support log already moves its reader list on reassignment; the complete former-teacher rule is still to be built (owner's Q331, Q385).
- Nothing on this page is sold, shared outside the district, or used for anything but the school's purpose.
- One student's evidence never names another student. No student sees any of it. The projector fix in section 2 is part of this.

**What each idea means for recording about children:**

| Idea | New recording | Note |
| --- | --- | --- |
| Fixes in section 2 | none; some less | |
| Evidence card | none | a new view of what is held |
| In class against outside; practice against Test | none | computed |
| Re-check question | one small fact per re-check | school purpose; list it in the agreement's data exhibit |
| Fits another version | none if answer history is on | answer history is its own switch, the owner's yes |
| Time per Test question | one number per question | |
| Event duration and question in Tests | two numbers per event | makes the record fairer, not wider |
| Coarse "how it was built" counts | new kind | owner's new yes; legal page 01 re-read first; never rhythm |

**What the documents say, and the gaps:**
- **Texas Education Code chapter 32** binds us directly and bars a profile of a student except for a school purpose (`11-children-consent-and-other-laws.md:10, 50`). An integrity fact used by the student's teacher is a school purpose. A lasting "honesty score" would be a profile; we do not build one.
- **Section 26.009** needs a parent's written consent for a method designed to draw out a habit, trait or attitude (`04-goals-and-reflections.md:33`). So no questions or scores about effort or honesty.
- **The district agreement's data exhibit** must list each kind of data. The draft lists work, attempts, time and activity, and Test session records, but **no row names page-leaving, paste or integrity records** (`signing-pack/exhibits-a-b-h-draft.md:60-66`). Leaving out a known kind is "a small false statement" (`04…:57`). Add the row.
- **The draft family page** does not mention them either (`docs/commercial/privacy-at-a-glance-draft.md:17-38`). Add one honest sentence before launch.
- **Retention.** Every integrity record is kept until the district's data is deleted. The legal research says "kept until the contract ends", with a contract that renews, "comes close to 'indefinitely'" (`11…:167`), and that the district decides what is destroyed (`03-district-data-agreement.md:33`). So an end date needs the district's written agreement.
- **Parents' rights.** A parent is entitled to all written records about their child (`18-claims-behind-the-owner-questions.md:71`). "Teachers only" is a screen rule, not a promise that a family or district cannot get the record. Write every stored sentence as if the family will read it. The "what else could explain it" part helps here.
- **Under 13.** No student under 13 until the written security programme and the posted retention schedule exist (`11…:166`).
- **Not researched anywhere:** discipline law and a student's right to be heard; Section 504 and IDEA rules on discipline; comparing classmates' answers; automated decisions. These go in the lawyer's packet.

**Accommodations.**
- The supports in effect are stored with each fact. Those rows are "the most sensitive data we hold" (`exhibits-a-b-h-draft.md:85`), so the facts inherit that care.
- One exemption list for every signal, Tests included (section 2, T8 and S4).
- Extended time must never be eaten by a platform pause (T1).
- A re-check question carries the student's supports.

---

## 7. Build order, and the owner's questions

Each slice is small and sits behind its own switch, off. Cheapest and most reliable first. Slices 1 to 3 change what the current district sees, so each is shown to the owner before it is built.

| # | Slice | New recording | Why here |
| --- | --- | --- | --- |
| 1 | **Test pause is fair:** clock stops, teacher is alerted, the platform never turns in a paused Test, fresh allowance on return, honest label | none | removes the only automatic harm |
| 2 | **Stop the leaks:** no mark while projecting; the mark reads "Noticed"; the family brief takes only teacher-confirmed entries; lifting a zero closes its follow-up | none | privacy, tiny |
| 3 | **Count only what is relevant in Tests:** focus loss, full screen, right-click and developer keys become context; no repeats; own-box copy not counted; one exemption list | none | fewer false pauses |
| 4 | **Teacher can read Test events:** kind, time, how long, which question, in the monitor and in case review | two numbers per event | review becomes possible |
| 5 | **Evidence card**, read-only, from existing data, with the in-class and practice-against-Test comparisons | none | the owner's "one summary"; no new data |
| 6 | **Re-check question**, random few plus facts, class time by default | one fact per re-check | strongest evidence against a second device |
| 7 | **Per-student numbers:** the coverage count, then "fits another version" | none beyond answer history | needs the answer history switch |
| 8 | **Faint name stamp on Test questions**, as a trial | none | deterrence and tracing only |
| 9 | **Time per Test question** | one number per question | |
| 10 | **Open reviews remind, then ask** | none | |
| 11 | **The district page** (section 3), once verified against Google's documentation | none | a document, not code |
| 12 | **Coarse "how it was built" counts** | new kind | last; only on the owner's new yes |

Section 12 says which of these come before the February pilots. Slice 6 is now the watched re-check of section 8.

Slices 1, 3, 4 and 9 touch the secure Test server code; slice 5 onward reads grades. Territory and the grading code are the integrator's to rule on.

### What earlier work already decided (so nothing is designed twice)

- **Teacher signals as facts, never grades:** owner, 20 and 21 November 2026; built (`docs/platform/SHOWING_THE_PROCESS.md` section 7).
- **"No keystrokes, screenshots, camera or contents are recorded":** same page, line 231.
- **The integrity review hold on TEAMS:** owner, 3 December 2026; built (#675).
- **The teacher-confirmed zero and its privacy:** built (#673; `docs/handoffs/STUDENT_PUSH_I_SERVER_TRUTH.md:92-95`).
- **Late Pass, Practice Pass and make-ups under a review or a zero:** settled (`docs/plans/2026-12-04-late-pass.md`; `docs/plans/2026-12-03-teams-make-up-rules.md`; `docs/architecture/rewards.md:455-468`).
- **One slip is one event; a resumed Test's return is no slip:** owner's Q403 and Q447, 24 December; built (#978). A real Chromebook was not checked.
- **Navigation hidden during a secure Test** (Chromebook review finding 24): routed and described as fixed in the student view build notes.
- **Monitored web delivery, not a lockdown browser:** `docs/handoffs/TEST_CYCLE_ARCHITECTURE.md:218-223`; an empty slot for an outside lockdown tool (`docs/plans/2026-12-08-district-plugin-inventory.md:206`).
- **Case review:** built; signals as counts, never in the narrative; the word guard.
- **Different numbers per student:** built, per question.
- **Answer history:** built (#843), off; three separate yeses before anything is captured.
- **Calculator keystrokes and graphing lines are not captured:** owner, 19 December.
- **Recommendations from student data:** approved 19 December; "check the key" rule; no lasting label or risk score; accommodations never read into grouping.
- **Live Challenge:** an "unusual pace" flag for the teacher is still deferred (`docs/qa/live-challenge-hardening-2026-10-01.md:332-333`).
- **Open and undecided:** what the student sees in the Response Inspector under an integrity zero (`docs/handoffs/NOVEMBER_BUILD_2026-11.md:494`).

### Questions for the owner

Each has a recommendation. None is a yes to a merge, a release or a switch. Two were asked already by the integrator: **Q789**, a Test the platform pauses stops its clock and is never turned in by the platform while it waits; **Q790**, the mark on a tile never shows while projecting. Recommend yes to both.

- **Q795. Should a window losing focus, full screen ending, a right-click and the developer keys stop counting toward the Test pause, and be shown to the teacher as context?** Recommend yes. The tab being hidden, and copy or paste from outside, still count.
- **Q796. Should a student whose plan uses an outside tool never be auto-paused, with events going to the teacher as context?** Recommend yes.
- **Q797. Should the teacher be able to read each Test event (kind, time, how long, which question)?** Recommend yes. It adds two numbers per event.
- **Q798. Should the tile mark read "Noticed" (today "Integrity review") until a teacher opens a review?** Recommend yes; see the one vocabulary in section 10.
- **Q799. Should the family Progress Brief include only entries a teacher decided?** Recommend yes.
- **Q800. Do you approve the evidence card as drawn in section 5, built from data already held?** Recommend yes, read-only first.
- **Q801. May the platform start a hold by itself?** Recommend no. It may suggest one and remind; the teacher's tap starts it, as today.
- **Q802. How long are integrity records kept?** Recommend: facts, Test events and re-check results to the end of the school year after the one they were made in; a teacher-decided incident for as long as the grade it changed; each subject to the district's written agreement. A lawyer's question too.
- **Q803. Coarse "how the answer was built" counts (no keys, no content): build, or leave your 20 November rule as it stands?** Recommend leave it.
- **Q804. Should the reason shown to the student for a zero still carry the word "cheating"?** Recommend the student-facing words become "Unauthorized assistance", with the teacher's list unchanged.
- **Q805. The watched re-check (section 8): do you approve it as designed** — a class setting, off by default, class time only, the question appears only when the teacher presses Start, "Showed it" or "Could not show it", never an automatic grade? Recommend yes.
- **Q806. Should a random few students also get a watched re-check, so being asked accuses nobody?** Recommend yes: one per class meeting by default, the teacher may set 0 to 3. It costs the teacher about a minute each.
- **Q807. Is a spoken explanation enough for "Showed it" when a student's plan calls for it?** Recommend yes; the teacher judges.
- **Q808. "Done outside class, not yet shown in class" as a fact on the card (section 9), with no effect on a grade:** build it? Recommend yes, after the pilots start.
- **Q809. The setting "counts once shown in class" (section 9):** build it? Recommend not before the pilots, and only if pilot teachers ask for it. It touches how grades are sent, and it must be allowed by the district's grading policy.
- **Q810. One place and one vocabulary, "Noticed, Checking, Decided" (section 10):** approve the words and the picture? Recommend yes to the words now, so every later slice uses them.
- **Q811. May the district sheet and the site carry the three sentences in section 11, and only once each named tool is released?** Recommend yes, after a lawyer and the claims ledger have them.
- **Q812. When (section 12):** fixes and the teacher-started watched re-check before the 22 February pilots; everything automatic after them. Recommend yes.

Also for the owner's hands: adding the row to the agreement's data exhibit and the sentence to the family page; asking the lawyer the four unresearched points in section 6; and one real Chromebook, for an hour, to try what this page marks NOT VERIFIED.

---

# Second part: the owner's additions of 30 December

## 8. The watched re-check

**The owner's words:** "The show me follow up I like the idea ... allow the teacher to toggle on setting where when the platform flags a particular student the show me follow up can also be a generated question that the student is given the teacher is alerted to watch the student complete this question by hand. then the teacher clears or confirms the alert. This is all part of the monitoring tools on the teacher end. We need to collect and walk all of these monitoring tools and make sure they are all intuitive ... This also should tie in to what students are doing outside of class. Because many students refuse to do work in class and then try to do it on their personal computer at home that is not restricted ... then claim they don't know what is going on. We needs the tools to fight back. ... it might be beneficial to tying this in to marketing ... you are not locked in to this I only want it if you find it strategically beneficial."

This replaces idea 4.1 with a stronger form: the question is worked **by hand, in the room, with the teacher watching**. The teacher's eyes are the evidence. The platform only deals the question and keeps the record.

### The setting

- A **teaching setting** on the class: "Watched re-check". Off by default. Because it is a teaching setting, the built-in assistant may turn it on or change it when the teacher asks.
- Its three choices: which kinds of work it applies to (Classwork, Practice, DOL); how many random re-checks per class meeting (0 to 3, default 1); the most re-checks the teacher will be asked to watch in one class meeting (default 3).
- Behind a district switch that is off.

### What a teacher sees and does

1. **A re-check becomes ready.** Three ways: the teacher taps "Ask a watched re-check" on any student (always available when the setting is on); the platform has noticed a stored fact on that student's work; or the student is one of the random few.
2. **Only in class time, and only for a student marked present.** Work done at 9 pm waits for the next class meeting. Nothing is dealt during a Test, or when the teacher of record is not the one in the room.
3. **The teacher is told whom to watch**, in the one place (section 10): "Val Jensen has a re-check ready. Stand where you can see the paper."
4. **The question appears only when the teacher presses "Start — I am watching".** The student gets no notice before that.
5. The platform deals **one generated question on the same standard, with new numbers**, from the question families already built.
6. The student works it on paper and enters the answer.
7. The teacher taps one of three: **"Showed it"**, **"Could not show it"**, **"I did not watch"**. An optional note, 500 characters at most.

### What the student's screen says

The same words for every student, whether random or noticed:

> **Quick check.** Your teacher would like to see you work one question on paper. It has new numbers. It does not change your grade. Take the time you need.

- Never "cheating", "integrity", "flagged" or "review".
- No timer on the screen.
- The student is not told why they were chosen. Neither the screen nor the timing differs.

### What each answer does

- **"Showed it":** closes the teacher's open review on that work, if there is one, exactly as "Close review" does today. The card reads "Shown in class on [date]". Any hold ends.
- **"Could not show it":** changes no grade and starts no hold. It is **evidence for a conversation and a teacher's decision.** The card then offers: "Offer help" (recovery practice on that standard), "Ask again another day", "Hold this grade for my review" (the hold that exists today), and the note. The zero stays in its own form, closed, never pre-filled.
- **"I did not watch":** no result is kept against the student. The re-check comes back once, then is dropped.
- If the teacher taps nothing by the end of class, it is treated as "I did not watch".

The card always carries, beside "Could not show it": "One miss is not proof. Being watched, a harder version or a bad day can explain it."

### A random few

One student per class meeting by default, chosen by the platform, gets the same screen and the same watching. Over a term most students meet one. This is what makes being asked ordinary. The teacher sees why a re-check was dealt (random, a fact, or their own tap) only on the card, not in the alert, so the watching is the same.

### Accommodations

- Every support in the student's plan applies to the question. Extended time needs nothing, because there is no timer.
- A student whose plan calls for oral responses or a scribe may explain aloud; the teacher judges "Showed it".
- The teacher may tap "Not today" for any student, with no record against them.
- An absent student's re-check waits. A student back from an absence is not dealt one on their first day back.

### What is stored, and for how long

- One record per re-check in the teacher's support log (`studentSupportEvents`: append-only, no student can read it, it carries `district`, and its rules exist). Two new kinds: "re-check asked" and "re-check result".
- Fields: student, class, assignment, standard, which generated question, why it was dealt, the time it started, the result, the teacher, the note, the supports in effect.
- **No picture of the paper. No camera.** The paper stays with the teacher and the student.
- Kept as long as other integrity records (Q802): to the end of the following school year, with the district's agreement.
- New server functions the build would need, named here so both leads can check them: one that makes a re-check ready, one that starts it and deals the question, one that records the result. Each refuses anyone but the student's current teacher.

### What a family may be told

- Nothing is sent automatically.
- If the teacher records a family contact, the brief may carry only the teacher's decision, in these words: "On [date] [first name] was asked to work one question in class and showed it." or "…and has not shown it yet."
- A parent may ask for all written records about their child (section 6). Every stored sentence is written to be read by the family.

### How it fails safely

- No network: nothing is dealt.
- A substitute is in the room: nothing is dealt.
- The class has no generated questions for that standard: the teacher is told "No new-numbers question is available for this standard" and may ask one aloud and still tap a result.
- The teacher is swamped: the cap holds; the rest wait for another day and then drop.

### Considered and rejected

- **Dealing it at home.** A re-check outside the room proves nothing.
- **The student's answer deciding the result.** The teacher's tap is the result. The answer is shown to the teacher as one more fact.
- **A photo of the paper.** A new kind of record about a child, for little gain.
- **Counting misses into a score for the student.** No lasting label (section 5).

---

## 9. In class against outside class

### What we can truly know

- **When the class meets:** the bell schedule. Each stored fact already carries "during class", "outside class" or "not known" (`src/platform/signals/classTimeFact.js:82-109`).
- **Whether the student was marked present:** the teacher's attendance marks.
- **When each answer arrived:** the server's time on each attempt.
- **Active minutes:** minutes the page was visible with some input, per assignment (`src/platform/supportEvidence/useEngagementLedger.js:25-64`).

So for one student and one assignment the platform can say, as fact: "In class Tuesday: present, 2 active minutes, 0 answered. Tuesday 9:40 pm: 12 answered, 12 right on the first try."

### What we must not guess

- **The device.** No device, browser or network address is recorded with an answer, and this page recommends not starting. A home computer is not proof of anything.
- **Where the student was.** "Outside class" includes study hall, tutoring, the library, a bus, and home.
- **Who was typing, or whether help was allowed.**
- **Why.** A student who does nothing in class and everything at night may be avoiding work, or may have no quiet at school, or may have been told to finish at home.
- When the bell schedule changed that day (an assembly, an early release), the answer is "not known", never "outside".

### What a teacher sees

One line on the evidence card, only when all three hold: the student was marked present; little or nothing was done in class; most of the section was then done outside class.

> **Done outside class, not yet shown in class.** In class Tue: present, 2 active minutes, 0 answered. Tue 9:40 pm: 12 answered, 12 right first try.
> *What else could explain it:* homework honestly done at home; help you allow.
> [Ask a watched re-check]

It is a fact with a next step. It joins the watched re-check: the re-check is dealt at the next class meeting.

### The setting "counts once shown in class"

**What it would do.** For the kinds of work the teacher chooses, work a present student did outside class keeps its score but is marked "waiting to be shown" until the student passes one watched re-check for that assignment, or the teacher taps "Count it". Students are told on the assignment itself: "In this class, Classwork done outside class time counts after you show one question in class."

**Weighed against honest work:**

| Case | Rule |
| --- | --- |
| Homework meant for home | The teacher chooses the kinds of work. Suggested default: Classwork only. Practice stays as it is unless the teacher adds it |
| Absent, excused, or on a return-from-absence extension | Never waits |
| Work under a Late Pass or a teacher's extension | Never waits; the pass is a right the student used |
| A plan that allows work at home or more time | The teacher exempts the student, once |
| No device in class that day | The teacher taps "Count it" |
| End of the grading period | Nothing becomes a zero by itself. Anything still waiting goes to the teacher as a list to decide |

**The risks.**
- It changes when a grade is sent to the gradebook, Google Classroom and TEAMS. That is the grading code, where a mistake reaches real grades.
- It is a grading rule. A district's grading policy must allow it, so it needs a district setting above the teacher's.
- It adds work for the teacher. One re-check per assignment, not per question, keeps it small.
- Although the teacher chose the rule in advance, it is the nearest thing on this page to the platform withholding credit. It must never lower a score and never run without the student being told first.

**Recommendation.** Build the fact first (Q808). Hold the setting until pilot teachers ask for it (Q809).

---

## 10. A walk through every monitoring tool

**How it was done.** The real teacher screens, run on this machine against the repository's own synthetic school (made-up students, nothing leaves the machine), at Chromebook width (1366) and phone width (390). Three live states were set by hand: one student with the unusual pattern, one with the page hidden, one stuck. The Test Cycle table, the Test monitor with a live session, the student page and case review were read from source, not seen.

### What a first-time teacher meets

**Live Class, Room view**
- In ten seconds: a tile per student, who is working, "2 need a look".
- Confusing: five of eight tiles were red only because the student had not opened anything yet. Each flagged tile carries six or seven buttons ("Watch Practice", "Small-group candidate", "Adjust Path", "Use this move"). On a phone one tile fills the screen.
- The tile for the unusual pattern shows a yellow "Integrity review" mark and, just below, a "Log integrity review" button. It reads as if a review is already open.

![One tile at phone width](assets/integrity-signals/today-tile-phone.png)

**Large room tiles (the projected view)**
- In ten seconds: names and progress, big enough for the room.
- Confirmed by eye: the "Integrity review" mark is drawn beside the student's name here, and so are "Idle", "Stuck" and "Not started".

![Large room tiles](assets/integrity-signals/today-large-room-tiles-chromebook.png)

**Student Support & Intervention (on Home)**
- In ten seconds: five boxes. "Integrity Review: Unusual response patterns only. MathMaster never labels a student as cheating." That sentence is good.
- Confusing: the same student appears in "Watch Practice" as "unusual response pattern" and again under "Integrity Review". After "Log for review" is pressed the student is listed a third time under "Open integrity reviews", and the first entry still offers "Log for review". "Check-in done" and "Observed — okay" do not say what they record.

![Student Support after a review is logged](assets/integrity-signals/today-student-support-chromebook.png)

**To review (the new teacher view)**
- In ten seconds: "Integrity reviews (1)", the student, the lesson, "Open work", "Close review", "How this works". The clearest screen of all.
- Confusing: only reviews the teacher already opened are here. What the platform noticed is somewhere else.

![To review at phone width](assets/integrity-signals/today-to-review-phone.png)

**Action Center**
- An open integrity review does not appear here. Only the family follow-up after a zero does.

**Secure Exams**
- The setup says "leaving the test window is logged, and a third time pauses the test for you to review". It leaves out copy, paste and right-click, and there is nothing to review: the monitor shows a number.

**Test Cycle table** (from source)
- "Locked · 3 integrity events", only while locked. After the teacher lets the student back in, the count is gone from this table.

**Student page and drawer** (from source)
- "Fast and right", "Worth a conversation", "N focus-loss event(s)", "N integrity review open": four more phrases.

**Parent Contacts**
- The reason list has "Academic integrity" and "Cellphone". "Generate progress brief" pulls in every support entry (section 2).

### The count

The same three ideas go by at least fourteen names across these screens: "Integrity review", "Unusual response pattern", "Worth a conversation", "Fast and right", "integrity events", "Locked after leaving the test", "need a look", "Needs Check", "Needs attention", "Watch Practice", "Productivity Review", "off-task concern", "Academic integrity consequence", "incident". They live on at least eight screens.

### One place, one vocabulary

**Three words, used everywhere:**

| Word | Means | Who made it |
| --- | --- | --- |
| **Noticed** | a fact the platform recorded. Not conclusive. The platform has done nothing | the platform |
| **Checking** | the teacher opened a review, or a watched re-check is waiting | the teacher |
| **Decided** | the teacher closed it: shown, nothing to follow up, or a consequence | the teacher |

**One place, "Check on"**, under To review in the new teacher view. One card per student per assignment: the evidence card of section 5. Three columns on a Chromebook, three stacked lists on a phone.

![Proposed, Chromebook width](assets/integrity-signals/proposed-one-place-chromebook.png)

![Proposed, phone width](assets/integrity-signals/proposed-one-place-phone.png)

(The picture is a drawing, `assets/integrity-signals/one-place-mockup.html`, not product code.)

**What moves:**

| Today | Becomes |
| --- | --- |
| "Integrity review" mark on a tile, "Unusual response pattern", "Worth a conversation", "Fast and right" | **Noticed**, with the fact in plain words. On a tile: a small "1 noticed" link to the card, never while projecting |
| "Log integrity review", "Log for review", "Open integrity reviews", a waiting re-check, a locked Test | **Checking** |
| "Close review", "Dismiss", "Showed it", "Could not show it", the zero | **Decided** |
| Test events (a number in a column) | facts on the same card, with kind and time |
| Family brief: every support entry | only **Decided** |
| Live tiles: red for "Not started" | red only for "Hand raised" and "Stuck"; the tile keeps teaching states only |

The live monitor stays for teaching: who is stuck, who has a hand up. Everything about whether work is a student's own goes to the one place.

---

## 11. What we may say to a district, and what we must never say

**The test for every sentence:** is it true of the product a district can use that day, and would it still be true in front of a parent whose child was wrongly noticed?

### May say (each only once the tool it names is released)

1. "MathMaster gives teachers tools to see, check and document whether a student can show their own work."
2. "When something looks unusual, the teacher gets the facts and other explanations side by side, and can ask the student to work one new question by hand in class."
3. "Nothing automatic lowers a grade. Every decision about a student's work is a teacher's."

Also true today, and worth saying: students can get different numbers on the same question; a Test pauses for the teacher when a student leaves it; none of this is shown to other students.

### Must never say

- That MathMaster detects AI, catches cheating, or proves anything.
- "Lockdown", "secure browser", "cheat-proof", "screenshot detection" or "screenshot blocking". The claims ledger already holds "Not a lockdown browser" (`docs/commercial/2026-12-11-site-claims-ledger.md:63`).
- Any number for how much cheating it stops. We have none.
- That it "monitors students at home", or anything that sounds like watching a child's device. We record when work was done, not where or on what.
- That families cannot see these records. They can ask the district for them.

### A one-page district sheet, in outline

1. **The problem, in a teacher's words.** A photo of a question and an answer from a phone. No software sees a phone.
2. **What MathMaster does instead.** Three short parts: notices facts (never verdicts); helps the teacher check, by hand, in the room; keeps the teacher's decision on record.
3. **What it never does.** No camera, no microphone, no screen pictures, no keystrokes, no automatic penalty, no label on a student.
4. **What your district controls.** The switches; how long records are kept; your device settings for screenshots and AI features (the page in section 3, once verified).
5. **Students with supports.** Their supports apply everywhere and they are not noticed for using them.
6. **Privacy in four lines.** School purpose only; not sold; the current teacher only; deleted on your schedule.

A lawyer reads it before a district does, and each sentence goes in the claims ledger with the release that makes it true.

---

## 12. Is it worth building, and when

**Plainly: yes, in two parts, and not all of it.**

**Before the 22 February pilots:**
- **The fixes** (Q789, Q790, Q795, Q796, Q799). A pilot teacher wrongly locking out a student on extended time, or a mark beside a child's name on the projector, would cost more trust than any new tool would earn. These are small and record nothing new.
- **The watched re-check, started by the teacher only.** The button "Ask a watched re-check", the generated question, the three answers, the record. No automatic noticing, no random few yet. It is the owner's own classroom need, it reuses the question families and the support log, it touches no grading code, and it is the one tool here that works against a phone. Pilots are where we learn whether teachers use it.
- **The three words** (Q810), on whatever is touched anyway.

**After the pilots start, in this order:** the one place and the evidence card; the platform dealing re-checks for noticed work and for the random few; "done outside class, not yet shown in class" as a fact; Test events readable by the teacher.

**Only if pilot teachers ask:** "counts once shown in class". It is the only idea here that touches how grades are sent.

**Not at all, for now:** how an answer was typed; comparing classmates' timing; any detection of screenshots.

**Marketing:** do not lead with it before the pilots. One honest sentence on the district sheet is enough, and the pilots will tell us which sentence teachers would say themselves.

**Why this order.**
- The district path is the first job before 22 February, and nothing here should slow it.
- The value is in the teacher's check, not in more recording. The cheapest slice carries most of it.
- Every automatic step raises the cost of a wrong notice. They should follow evidence from pilots that the facts are right often enough.
- It is strategically useful beyond integrity: it gives the platform a truthful answer to "how do you know this is the student's work", which every district will ask.

---

## What was run

- Five existing test files that pin these rules, locally, 86 of 86 passing: `examIntegrityOneSlip`, `attemptSignalFacts`, `attemptSignalsNeverGrade`, `studentSupportSignals`, `integrityOverridePrivacy` (all under `tests/platform/`).
- The screenshot checks in section 3, in Chromium, headless and in a window on a virtual display.
- The walk in section 10: the real teacher screens on this machine against the repository's synthetic school (`tests/browser/accessibilityAppHarness.vite.config.mjs`), not the Firebase emulators and never the live site. Six pictures are in `docs/plans/assets/integrity-signals/`.
- Nothing else. Outside section 10, every statement about a screen comes from reading the source, not from seeing it drawn. Production switches and production data were not looked at.
