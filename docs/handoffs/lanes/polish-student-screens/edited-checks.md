# Existing checks my 26 patches edit

For the rule clarified at 09:21 UTC on 23 December. Each patch was put alone on `main` `2e9ff54b9927`, and **main's own copy** of every check it edits was run against it. Line numbers are main's. "Lines added only" means that nothing already in the file was changed or removed.

**In short.** Browser checks: main's own copies are red for one patch only, ROW-212 (spelling), in five checks, each at the old spelling. Two of those five (`afterLastMiss`, `testCycleLifecycleQa`) stop at the first old spelling, so main's copy says nothing about what comes after it; the patch's copy covers that. Unit tests: red for ROW-24, ROW-23, ROW-55, ROW-109, SHARES, ROW-212 and GRADES-BOXES-APART, only in the tests that hold the changed line.

**Two edits that take something out**, for the audit to look at first: ROW-109 (`liveChallengeGameRender`, one field leaves a list) and ROW-235 (`pathSessionEnd`, one log line is allowed in one scene).

LABEL-BY-ITS-BOX was run in the form that goes after ROW-24; both forms add new checks and edit none.

**ROW-24-YOUR-ANSWER**
- `tests/browser/teacherWorkflow/submitAndFinishJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/literalWithoutSolveFor.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 52, old: `` assert.match(source, /placeholder=\{variable \? `type expression for \$\{variable\}` : 'type your answer'\}/); ``; new: `` assert.match(source, /<MathInput [^\n]*placeholder="Type your answer"/); `` `` for (const html of [named, unnamed]) { `` `` assert.match(html, /<h2 [^>]*>Your answer<\/h2>/); ``. Why: the box says "Type your answer" and the heading "Your answer"; both now read from the drawn page.

**ROW-23-ONE-CONTINUE**
- `tests/browser/teacherWorkflow/submitAndFinishJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/sectionCompletionAchievement.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 54, old: `` assert.match(engine, /Continue to \{continueSectionLabel \|\| 'next section'\}/); ``; new: `` assert.match(region(engine, 'const closedQuestionWayOn =', ': null;', 'the way on from a closed question'), /sectionComplete && typeof onContinueSection === 'function'\s*\? \{ kind: 'continue', label: `Continue to \$\{continueSect … `` `` assert.match(engine, /const barContinueAction = closedQuestionWayOn;/); ``. Why: the second button is gone; the one left is held by its place, its words and its action.
- `tests/platform/submitAndFinish.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 557, old: `` for (const className of ['mathmaster-bar-continue', 'mathmaster-success-next-question', 'mathmaster-section-completion-continue', 'mathmaster-go-back-question']) { ``; new: `` for (const className of ['mathmaster-bar-continue', 'mathmaster-success-next-question', 'mathmaster-go-back-question']) { ``. Why: that button no longer exists.

**ROW-168-ASSIGNMENTS-OPENS-ON-WORK**
- `tests/browser/teacherWorkflow/findWorkJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/studentAssignmentsCenterToday.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**ROW-55-DUE-TODAY-ONCE**
- `tests/browser/studentHomeToday.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/studentHomeTodayMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). Lines added only.
- `tests/platform/studentWorkAttention.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 408, old: `` assert.match(row, /<Suspense fallback=\{null\}>\s*<WorkAtAGlance dashboard=\{dashboard\} recoveryOpportunities=\{recoveryOpportunities\} reopenedByAssignment=\{reopenedByAssignment\} onOpen=\{onOpenAttention\} \/>/); ``; new: `` assert.match(row, /<Suspense fallback=\{null\}>\s*<WorkAtAGlance dashboard=\{dashboard\} recoveryOpportunities=\{recoveryOpportunities\} reopenedByAssignment=\{reopenedByAssignment\} onOpen=\{onOpenAttention\} nextAction=\{nextAct … ``. Why: the panel is told which work the card above already names.

**ROW-246-RADICAL-FACTORS**
- `tests/browser/radicalWorkshop.mjs`: main's own copy against the patch, exit 0. Lines added only.

**INTERVAL-KEEPS-BOTH-ENDS**
- `tests/browser/mathSpeech.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/mathSpeechMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). Lines added only.

**ROW-368-PATH-SAYS-NOT-CORRECT**
- `tests/browser/showTheStep.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/pathClosedQuestionEngine.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**ROW-180-WAITING-BUTTONS**
- `tests/browser/liveChallengeChoiceKeyboard.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/showTheStep.mjs`: main's own copy against the patch, exit 0. Lines added only.

**ROW-109-LIVE-NOT-CORRECT**
- `tests/browser/liveChallengeChoiceKeyboard.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/liveChallengeGameRender.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 72, old: `` for (const field of ['pointsAwarded', 'scorePercent', 'basePoints', 'speedBonus', 'streakBonus']) { ``; new: `` for (const field of ['pointsAwarded', 'basePoints', 'speedBonus', 'streakBonus']) { ``. Why: `scorePercent` left the list because the recap's rule now reads it; two lines added in its place hold that rule.

**ROW-235-PATH-COULD-NOT**
- `tests/browser/pathSessionEnd.mjs`: main's own copy against the patch, exit 0. 1 place(s) changed:
  - line 173, old: `` for (const error of consoleErrors) { ``; new: `` for (const error of consoleErrors.filter((said) => !(scene.logsTheFailure && /^My Math Path session failed to load/.test(said)))) { ``. Why: only in the scene that stages a server failure, that failure's own log line is allowed.
- `tests/browser/pathSessionEndMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). 1 place(s) changed:
  - line 148, old: `` const runtimeFor = ({ finished, recapEntries = entries, recapError = false }) => ({ `` `` startOrResumePathSession: async () => ({ success: true, session: finished }), ``; new: `` const serverFailed = (operation) => normalizePathCallableError(Object.assign(new Error('internal'), { code: 'functions/internal', details: { diagnosticId: 'path-4821' } }), operation); `` `` const runtimeFor = ({ finished, recapEntries = entries, recapError = false, startFails = false }) => ({ `` `` startOrResumePathSession: async () => { if (startFails) throw serverFailed('startMyMathPathSession'); return { success: true, session: finished }; }, ``. Why: only in the scene that stages a server failure, that failure's own log line is allowed.
- `tests/platform/studentWeeklyPath.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**ROW-266-TEST-NOT-TAKEN**
- `tests/platform/studentGradeCenterTeacherGrade.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**SHARES-ADD-TO-100**
- `tests/platform/studentGradeCenterActions.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 282, old: `` assert.match(code, /\{shares\[key\]\.sharePercent\}% of this grade/); ``; new: `` assert.match(code, /\{wholeShares\(shares\)\[key\]\}% of this grade/); ``. Why: shares are printed as whole numbers that add to 100.

**ROW-210-ROUND-NOT-DRAWN**
- `tests/platform/liveChallengeChoiceRadioGroup.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**TIED-MEDAL**
- `tests/platform/liveChallengeStudentScreen.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**FOCUS-ON-ONE-BOX**
- `tests/browser/teacherWorkflow/submitAndFinishJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/platform/studentWords.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**ROW-212-PRACTICE-SPELLING**
- `tests/browser/afterLastMiss.mjs`: main's own copy against the patch, exit 1. 3 place(s) changed:
  - line 132, old: `` const opener = section.getByRole('button', { name: 'Practise one like this (no score)' }); ``; new: `` const opener = section.getByRole('button', { name: 'Practice one like this (no score)' }); ``. Why: the spelling the owner is asked for.
  - line 237, old: `` const opener = section.getByRole('button', { name: 'Practise one like this (no score)' }); ``; new: `` const opener = section.getByRole('button', { name: 'Practice one like this (no score)' }); ``. Why: the spelling the owner is asked for.
  - line 321, old: `` const opener = section.getByRole('button', { name: 'Practise one like this (no score)' }); ``; new: `` const opener = section.getByRole('button', { name: 'Practice one like this (no score)' }); ``. Why: the spelling the owner is asked for.
- `tests/browser/myMathPathProgress.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 43, old: `` 'My Progress', 'This week vs 4 weeks ago', 'Skills mastered', 'Average score', 'Skills practised', ``; new: `` 'My Progress', 'This week vs 4 weeks ago', 'Skills mastered', 'Average score', 'Skills practiced', ``. Why: the spelling the owner is asked for.
- `tests/browser/pathSessionEnd.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 56, old: `` mustContain: ['Weekly target reached!', 'You completed all 4 of 4 weekly Path sessions.', 'Anything else you practise this week is extra.', 'Review what you missed'], ``; new: `` mustContain: ['Weekly target reached!', 'You completed all 4 of 4 weekly Path sessions.', 'Anything else you practice this week is extra.', 'Review what you missed'], ``. Why: the spelling the owner is asked for.
- `tests/browser/pathTopicBrowser.mjs`: main's own copy against the patch, exit 1. 2 place(s) changed:
  - line 66, old: `` steps: [{ click: 'Browse all topics' }, { fill: '#topic-browser-search', value: 'solving' }, { click: 'Practise Solving linear equations' }], `` `` mustContain: ['Strengthen Solving linear equations first — this skill builds on it.', 'Practise Solving linear equations', 'Your class reaches this in about', 'skills match'], ``; new: `` steps: [{ click: 'Browse all topics' }, { fill: '#topic-browser-search', value: 'solving' }, { click: 'Practice Solving linear equations' }], `` `` mustContain: ['Strengthen Solving linear equations first — this skill builds on it.', 'Practice Solving linear equations', 'Your class reaches this in about', 'skills match'], ``. Why: the spelling the owner is asked for.
  - line 105, old: `` 'What the colours mean', 'Secure', 'Needs Attention', 'Not Enough Evidence', 'practice round done', 'Level 3 (stretch) round done'], ``; new: `` 'What the colors mean', 'Secure', 'Needs Attention', 'Not Enough Evidence', 'practice round done', 'Level 3 (stretch) round done'], ``. Why: the spelling the owner is asked for.
- `tests/browser/testCycleLifecycleQa.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 547, old: `` await reflection.getByRole('button', { name: 'Start practising' }).click(); ``; new: `` await reflection.getByRole('button', { name: 'Start practicing' }).click(); ``. Why: the spelling the owner is asked for.
- `tests/platform/ccmrStandardReferences.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 136, old: `` assert.match(hubSource, /Student can practise this/); ``; new: `` assert.match(hubSource, /Student can practice this/); ``. Why: the spelling the owner is asked for.
- `tests/platform/forcedColorsStylesheet.test.mjs`: main's own copy against the patch, exit 1. 2 place(s) changed:
  - line 174, old: `` const key = region(read('src/components/student/MyMathPathDashboard.jsx'), '<strong>What the colours mean</strong>', 'numbers around the wheel', 'the colour key'); ``; new: `` const key = region(read('src/components/student/MyMathPathDashboard.jsx'), '<strong>What the colors mean</strong>', 'numbers around the wheel', 'the colour key'); ``. Why: the spelling the owner is asked for.
  - line 584, old: `` const key = region(read('src/components/student/MyMathPathDashboard.jsx'), '<strong>What the colours mean</strong>', 'numbers around the wheel', 'the colour key'); ``; new: `` const key = region(read('src/components/student/MyMathPathDashboard.jsx'), '<strong>What the colors mean</strong>', 'numbers around the wheel', 'the colour key'); ``. Why: the spelling the owner is asked for.
- `tests/platform/pathMap.test.mjs`: main's own copy against the patch, exit 1. 2 place(s) changed:
  - line 110, old: `` assert.equal(locked.strengthen.leadIn, 'To open this skill, practise this first:'); ``; new: `` assert.equal(locked.strengthen.leadIn, 'To open this skill, practice this first:'); ``. Why: the spelling the owner is asked for.
  - line 114, old: `` assert.equal(strengthen.strengthen.leadIn, 'Practising this first will make this skill easier:'); ``; new: `` assert.equal(strengthen.strengthen.leadIn, 'Practicing this first will make this skill easier:'); ``. Why: the spelling the owner is asked for.
- `tests/platform/pathRecommendationEvidence.test.mjs`: main's own copy against the patch, exit 1. 4 place(s) changed:
  - line 53, old: `` assert.ok(texts(explainRecommendationEvidence(row())).includes("You haven't practised this yet.")); ``; new: `` assert.ok(texts(explainRecommendationEvidence(row())).includes("You haven't practiced this yet.")); ``. Why: the spelling the owner is asked for.
  - line 228, old: `` const expected = "You've practised this with 6 adjusted questions. Your score here comes from questions that are not adjusted, so it is not set yet."; ``; new: `` const expected = "You've practiced this with 6 adjusted questions. Your score here comes from questions that are not adjusted, so it is not set yet."; ``. Why: the spelling the owner is asked for.
  - line 250, old: `` assert.equal(lines.includes("You haven't practised this yet."), false, lines.join(' | ')); ``; new: `` assert.equal(lines.includes("You haven't practiced this yet."), false, lines.join(' | ')); ``. Why: the spelling the owner is asked for.
  - line 264, old: `` assert.ok(texts(explainRecommendationEvidence(row())).includes("You haven't practised this yet.")); ``; new: `` assert.ok(texts(explainRecommendationEvidence(row())).includes("You haven't practiced this yet.")); ``. Why: the spelling the owner is asked for.
- `tests/platform/pathSessionEndWiring.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 105, old: `` assert.match(containerCode, /Anything else you practise this week is extra\./); ``; new: `` assert.match(containerCode, /Anything else you practice this week is extra\./); ``. Why: the spelling the owner is asked for.
- `tests/platform/pathTopicBrowserWiring.test.mjs`: main's own copy against the patch, exit 1. 2 place(s) changed:
  - line 127, old: `` assert.doesNotMatch(wheel, /Not practised yet/, 'the key says "Not Enough Evidence"; so must the hub'); ``; new: `` assert.doesNotMatch(wheel, /Not practi[sc]ed yet/, 'the key says "Not Enough Evidence"; so must the hub'); ``. Why: the spelling the owner is asked for.
  - line 143, old: `` const key = region(dashboard, '<strong>What the colours mean</strong>', '</ul>', 'the colour key'); ``; new: `` const key = region(dashboard, '<strong>What the colors mean</strong>', '</ul>', 'the colour key'); ``. Why: the spelling the owner is asked for.
- `tests/platform/secureResultsWiring.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 271, old: `` assert.match(summary, /Practise this skill/); ``; new: `` assert.match(summary, /Practice this skill/); ``. Why: the spelling the owner is asked for.
- `tests/platform/wheelRetentionMark.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 52, old: `` const key = dashboard.slice(dashboard.indexOf('<strong>What the colours mean</strong>'), dashboard.indexOf('numbers around the wheel are the topics')); ``; new: `` const key = dashboard.slice(dashboard.indexOf('<strong>What the colors mean</strong>'), dashboard.indexOf('numbers around the wheel are the topics')); ``. Why: the spelling the owner is asked for.

**PHONE-TASK-FRACTION**
- `tests/browser/teacherWorkflow/keyboardPhoneJourneys.mjs`: main's own copy against the patch, exit 0 (CI does not run this one). 1 place(s) changed:
  - line 42, old: `` { lesson: 'real', section: 'Classwork', number: 1, label: 'Classwork 1 (a MathLive box)', box: 'math-field' }, ``; new: `` { lesson: 'real', section: 'Classwork', number: 1, label: 'Classwork 1 (a MathLive box)', box: 'math-field', fraction: true }, ``
- `tests/platform/taskCardRoom.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**GRADES-BOXES-APART**
- `tests/browser/studentGradesRaise.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/studentGradesRaiseMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). 1 place(s) changed:
  - line 38, old: `` const whatChanged = ( `` `` <section aria-label="What changed" data-what-changed style={{ padding: 12, marginBottom: 18, borderRadius: 12, background: 'var(--mm-surface)', border: '1px solid var(--mm-border)' }}> `` `` What changed (sample panel) `` `` </section> `` `` ); ``; new: `` const whatChanged = <WhatChangedList items={[{ key: 'k', kind: 'graded', assignmentId: 'a', text: 'Graded: Order of Operations' }]} onOpenAssignment={record('whatChanged')} />; ``. Why: the stand-in carried its own margin and hid the fault; the real list is drawn.
- `tests/platform/studentGradeCenterActions.test.mjs`: main's own copy against the patch, exit 1. 1 place(s) changed:
  - line 265, old: `` const order = ['<PeriodSummary', '{whatChangedPanel || null}', '<WaysToRaise', '{currentGroup && (']; ``; new: `` const order = ['<PeriodSummary', '{whatChangedPanel ? <div style={{ marginBottom: 18 }}>{whatChangedPanel}</div> : null}', '<WaysToRaise', '{currentGroup && (']; ``. Why: the panel sits in a box with 18px under it.

**WORDS-START-AT-THE-LEFT**
- `tests/browser/teacherWorkflow/innerScreenBackJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.

**F57-TAB-WHILE-LOADING**
- `tests/browser/teacherWorkflow/restoredDraftFocusRaceJourneys.mjs`: main's own copy against the patch, exit 0. 1 place(s) changed:
  - line 162, old: `` const openDevice = async (label, { server = null, device = 'chromebook', params = {} } = {}) => { ``; new: `` const openDevice = async (label, { server = null, device = 'chromebook', params = {}, before = null } = {}) => { ``
- `tests/platform/deferredFocusAuthority.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**BLANK-POWER-RAISED**
- `tests/browser/mathSpeech.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/mathSpeechMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). Lines added only.
- `tests/platform/mathDisplayFormat.test.mjs`: main's own copy against the patch, exit 0. Lines added only.

**HISTORY-NO-ANSWERS-YET**
Second cut, on `c9734b4b6bbe`. In `myMathPathProgress.mjs`, one line gains "Correct 67%" (it asks for more than before) and the rest is added.

- `tests/browser/myMathPathProgress.mjs`: main's own copy against the patch, exit 0. Lines added only.
- `tests/browser/myMathPathProgressMain.jsx`: main's own copy against the patch, exit 0 (the page its driver opens, run with it). Lines added only.

**PATH-MENU-AT-THE-LEFT**
- `tests/browser/myMathPathLandmarks.mjs`: main's own copy against the patch, exit 0. Lines added only.

**HINT-LINES-AT-THE-LEFT**
- `tests/browser/teacherWorkflow/findWorkJourneys.mjs`: main's own copy against the patch, exit 0. 2 place(s) changed:
  - line 77, old: `` const openHome = async (device, { teamsGrades = '1', colorScheme = 'light' } = {}) => { ``; new: `` const openHome = async (device, { teamsGrades = '1', colorScheme = 'light', params = {} } = {}) => { ``
  - line 81, old: `` const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades }); ``; new: `` const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades, ...params }); ``

**REWARDS-WAITING-BUTTON**
- `tests/browser/teacherWorkflow/findWorkJourneys.mjs`: main's own copy against the patch, exit 0. Lines added only.

**LABEL-BY-ITS-BOX-AFTER-ROW-24**: edits no existing check.
