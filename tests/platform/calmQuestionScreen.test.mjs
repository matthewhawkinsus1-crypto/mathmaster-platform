// THE QUESTION SCREEN STAYS CALM (owner decisions, 2026-12-02).
//
// Students said a question opened with words everywhere. These bind the screen
// to what was taken off it, so a later change does not put it back unnoticed:
//
//   tries       no "3 of 3 tries left" above an untouched question (Submit says
//               what a try costs); the strip returns once it has news;
//   Work View   no "Open Work View" at phone width, where the work already has
//               the screen, and no room kept clear for a button that is not there;
//   Late        the phone's late and closed chips are a word beside "More", not
//               a row of their own above every question;
//   Notes       the question's Notes start closed, and hold what left the page.
//
// The worked example's pop-up, the Notes' cards and Guided Notes, the hint
// offer, the grade weight, Start question over and the language tools have
// their own tests (workedExamplePlayer, referenceCards,
// referenceInformationHierarchy, learnFromTheMistakeHints,
// questionWeightingWiring, studentToolWords, taskCardRoom).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const engine = executableSource(read('src/QuestionEngine.jsx'));

test('an untouched question draws no tries strip; a try spent, credit held or a state brings it back', () => {
  assert.match(engine, /const triesStripHasNews = Number\(record\.attemptCount\) > 0 \|\| Number\(record\.bestPartialCredit\) > 0;/);
  assert.match(engine, /\{!supportPresentation\.declutter && \(\(showTriesCount && triesStripHasNews\) \|\| stripNamesState\) && \(\s*<div\s+className="mathmaster-question-attempt-strip"/);
  // The states the strip names are drawn whether or not a try was used: complete, closed, locked, submitted.
  assert.match(engine, /const stripNamesState = Boolean\(terminalFeedbackHidden \|\| record\.status === 'correct' \|\| isExpired \|\| assignmentLocked\);/);
});

test('a phone draws no Open Work View on a question, and keeps no room clear for one', () => {
  assert.match(region(engine, '<EnlargeableFigure', '>', 'the question\'s Work View'), /\bhideOpenerOnPhone\b/);
  const figure = executableSource(read('src/components/common/EnlargeableFigure.jsx'));
  assert.match(figure, /const PHONE_WIDTH_QUERY = '\(max-width: 600px\)';/, 'the stylesheets\' own phone width');
  assert.match(figure, /const openerHidden = hideOpenerOnPhone && phoneWidth;/);
  assert.match(figure, /hideOpenerOnPhone = false,/, 'only a host that asks: every other figure keeps its button');
  assert.match(figure, /\{!enlarged && !openerHidden \? \(\s*<button ref=\{openerRef\}/);
  // The stylesheet's fallbacks (176px beside the button, 52px under it) must not stand in for a button that is not there.
  const room = region(figure, 'if (!openerHidden || enlarged || !surface) return undefined;', '}, [openerHidden, enlarged]);', 'the room with no opener');
  assert.match(room, /setProperty\('--mm-work-view-opener-space', '0px'\)/);
  assert.match(room, /setProperty\('--mm-work-view-opener-bottom', '0px'\)/);
  // A Work View already open is not closed by the screen turning: only the button is withheld.
  assert.doesNotMatch(figure, /openerHidden[^\n]*setEnlarged\(false\)/);
});

test('on a phone "Late" and "Closed" are a word beside More; only a status that needs the student takes a row', () => {
  const view = executableSource(read('src/app/student/assignmentWorkspaceView.jsx'));
  assert.match(region(view, 'lifecycle.isLate && {', '},', 'the late line'), /chip: 'Late',/);
  const css = executableSource(read('src/App.css'));
  assert.match(css, /\.mathmaster-assignment-status-chip:not\(\.is-more\):not\(\.is-late\):not\(\.is-practice\) \{\s*order: 10;\s*flex: 1 1 100%;/);
  assert.match(css, /\.mathmaster-assignment-status-chip\.is-more,\s*\.mathmaster-assignment-screen \.mathmaster-assignment-status-chip\.is-late,\s*\.mathmaster-assignment-screen \.mathmaster-assignment-status-chip\.is-practice \{\s*flex: 0 0 auto;/);
  // The date is still said: in the panel the chip opens.
  assert.match(region(view, 'lifecycle.isLate && {', '},', 'the late line'), /before this assignment closes on \$\{studentDueDateLines\(assignment, lifecycle\)\.finalText\}/);
});

test('Notes start closed, open from one button, and hold the learning goal and the grade weight', () => {
  assert.match(engine, /const \[notesOpen, setNotesOpen\] = useState\(false\);/);
  assert.equal((engine.match(/setNotesOpen\(true\)/g) || []).length, 1, 'opened in one place: the button\'s own handler');
  assert.match(engine, /const openNotes = \(\) => \{ setNotesOpen\(true\); setNotesSeen\(true\); \};/);
  const about = region(engine, 'data-notes-about=""', '</div>', 'what Notes say about the question');
  assert.match(about, /\{questionAlignmentPanel\}/);
  assert.match(about, /gradeWeightSentence\(questionGradeWeight\)/);
});

test('a tool\'s "how to do this" steps are read in Notes, not drawn as a fold above the tool', () => {
  // The hand-off: the tool publishes its directions, the figure passes them up, Notes show them opened.
  const figure = executableSource(read('src/components/common/EnlargeableFigure.jsx'));
  assert.match(figure, /const toolDirectionsContent = registeredCapabilities\.directions\?\.content \|\| null;/);
  assert.match(figure, /onToolDirections\(toolDirectionsContent\);\s*return \(\) => onToolDirections\(null\);/);
  assert.match(engine, /onToolDirections=\{setToolDirections\}/);
  assert.match(engine, /const notesAvailable = lessonNotesAvailable \|\| Boolean\(toolDirections\);/);
  assert.match(engine, /\{toolDirections \? \(\s*<TaskDirectionsOpen>\s*<section data-notes-directions=""/);
  const shell = executableSource(read('src/tools/shared/ToolShell.jsx'));
  assert.match(shell, /const open = useTaskDirectionsOpen\(\);/);
  assert.match(shell, /data-directions-open=""/);
  // The fold leaves the page ONLY when Notes hold the steps: the hiding rule hangs on the same flag.
  assert.match(engine, /data-directions-in-notes=\{toolDirections \? 'true' : undefined\}/);
  const css = executableSource(read('src/App.css'));
  assert.match(css, /\[data-directions-in-notes="true"\] \.mathmaster-tool-task-card > \.mathmaster-quiet-disclosure/);
  assert.doesNotMatch(css.replace(/\[data-directions-in-notes="true"\][^{]*\{[^}]*\}/g, ''), /\.mathmaster-tool-task-card > \.mathmaster-quiet-disclosure[^{]*\{\s*display: none/, 'never hidden without the flag');
  // The title bar leaves a phone only while the tool sits in the page (Work View keeps its own header), and stays a heading.
  const phone = region(read('src/App.css'), 'AND ON A PHONE THE TOOL\'S TITLE BAR IS NOT DRAWN', '\n}\n', 'the phone title-bar rule');
  assert.match(phone, /@media \(max-width: 600px\)/);
  assert.match(phone, /\.mathmaster-work-view-host\[data-open="false"\] \.mathmaster-tool-shell-header/);
  assert.match(phone, /clip-path: inset\(50%\)/);
  assert.doesNotMatch(phone, /\.mathmaster-tool-shell-header \{[^}]*display: none/, 'the title is still read aloud');
});

test('a tool does not print the answer or the idea it is asking for', () => {
  const lab = executableSource(read('src/tools/inverseComposition/InverseCompositionLab.jsx'));
  // The restriction is not stated where the restriction is the question.
  assert.match(lab, /showInverse && f\.type === 'quadratic' && !asksRestriction \? <div[^\n]*<strong>Inverse condition:<\/strong>/);
  assert.doesNotMatch(lab, /the inverse should undo that output/);
  assert.doesNotMatch(lab, /the function written closest to x acts first/);
  // The curves are named on the plane, so no colour legend repeats them.
  assert.match(lab, /functionLabels=\{\['f', \.\.\.\(canInvert \? \['f⁻¹'\] : \[\]\)\]\}/);
  assert.doesNotMatch(lab, /solid blue|dashed red|grey mirror line/);
});

test('Expression Meaning shows its expressions as buttons on a phone, not a four-column table', () => {
  const tool = executableSource(read('src/tools/expressionMeaning/ExpressionMeaning.jsx'));
  assert.match(tool, /const phone = usePhoneWidth\(\);/);
  const list = region(tool, '{phone ? (', ') : (', 'the phone list');
  assert.doesNotMatch(list, /<table/);
  // Same name as the table's buttons (drivers and a screen reader find one name), and how much is chosen is said.
  assert.match(list, /aria-label=\{`Edit the meaning of \$\{expr\.expression\}`\}/);
  assert.match(list, /aria-description=\{`\$\{chosen\} of \$\{total\} chosen`\}/);
  assert.match(list, /minHeight: 44/);
});
