// "My TEAMS grade" on the student's Grades screen (MyTeamsGrade.jsx, inside
// StudentGradeCenter.jsx), rendered through Vite SSR from the contract's own
// synthetic fixture (tests/platform/fixtures/myTeamsGrades.mjs).
//
// What a student reads, in the order they read it: the average TEAMS shows
// and when it was last read; a projection only with its disclaimer; what is
// lowering the grade, costliest first, each with the button that fixes it;
// the reopen and the make-up told apart; every grade by category. And what
// they must not: a number while grades are hidden, another student's
// anything, or a TEAMS section at all before the callable is wired.
//
// The what-if's typing and asking are driven in a browser
// (tests/browser/teacherWorkflow/teamsGradeJourneys.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { TEAMS_FILTER, buildTeamsGradebook } from '../../src/platform/student/teamsGradebookModel.js';
import { formatWhenDate, formatWhenDateTime } from '../../src/platform/student/studentWhen.js';
import {
  TEAMS_FIXTURE_DISCLAIMER,
  TEAMS_FIXTURE_NEEDS_REVIEW,
  TEAMS_FIXTURE_NOT_LINKED,
  TEAMS_FIXTURE_NOW,
  buildEmptyTeamsClassFixture,
  buildMyTeamsGradesFixture,
  buildNoAverageTeamsFixture,
} from './fixtures/myTeamsGrades.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { chainTo, firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';
import path from 'node:path';

const NOW = new Date(TEAMS_FIXTURE_NOW);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const gradebookFor = (payload = buildMyTeamsGradesFixture()) => buildTeamsGradebook(normalizeMyTeamsGrades(payload).classes[0], { now: NOW });
const itemMarkup = (markup, key) => {
  const start = markup.indexOf(`<article data-teams-item="${key}"`);
  assert.notEqual(start, -1, `${key} is drawn`);
  return markup.slice(start, markup.indexOf('</article>', start));
};
// The buttons under a grade. (The grade's own name-and-score button, which
// does the first of these, is myTeamsGradeTopOfCard.test.mjs's.)
const buttonsOf = (markup) => [...markup.matchAll(/<button(?![^>]*data-teams-open=)[^>]*>([\s\S]*?)<\/button>/g)].map((match) => text(match[1]));
const handlers = { onAction: () => {}, onWhatIf: async () => null, onReload: () => {} };

const withServer = async (run) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    await run(server);
  } finally {
    await server.close();
  }
};

test('My TEAMS grade: the average, when it was read, the projection with its disclaimer, and what is lowering it', async () => {
  await withServer(async (server) => {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    const payload = buildMyTeamsGradesFixture();
    const markup = renderToStaticMarkup(React.createElement(MyTeamsGrade, { gradebook: gradebookFor(payload), ...handlers }));
    const shown = text(markup);

    // The grade that counts, first.
    assert.match(shown, /^Algebra I — Period 1 — Marking period 3 My TEAMS grade 68 This is your average in TEAMS\. It is the grade on your report card\./);
    assert.ok(shown.includes(`Last checked ${formatWhenDateTime(new Date(payload.classes[0].asOf), { now: NOW })}.`), 'the "as of" time');
    assert.match(markup, /<h2 id="[^"]+"[^>]*>My TEAMS grade<\/h2>/);
    assert.match(markup, /<div data-teams-average="true"[^>]*>68<\/div>/);
    // A projection never stands without its disclaimer.
    assert.ok(shown.includes(`Projected average: 61. ${TEAMS_FIXTURE_DISCLAIMER}`));

    // What is lowering the grade: the list the screen opens on, costliest first.
    assert.match(markup, /<button type="button" data-teams-filter="lowering" aria-pressed="true"[^>]*>Lowering my grade · 5<\/button>/);
    assert.match(markup, /<button type="button" data-teams-filter="all" aria-pressed="false"[^>]*>All grades · 14<\/button>/);
    assert.ok(shown.includes('What is lowering your grade, biggest first'));
    assert.deepEqual([...markup.matchAll(/<article data-teams-item="([^"]+)"/g)].map((match) => match[1]), ['col-test-1', 'col-daily-4', 'col-daily-6', 'col-daily-5', 'col-daily-2']);
    assert.deepEqual([...markup.matchAll(/<p data-teams-impact="true"[^>]*>([^<]+)<\/p>/g)].map((match) => match[1]), [
      'Lowering your grade by about 6 points.',
      'Lowering your grade by about 4 points.',
      'Lowering your grade by about 3 points.',
      'Lowering your grade by about 2 points.',
      'Lowering your grade by about 1 point.',
    ]);

    // Each one leads with what fixes it: one press.
    const until = formatWhenDate(new Date(2026, 11, 11, 12), { now: NOW });
    const test42 = itemMarkup(markup, 'col-test-1');
    assert.match(text(test42), new RegExp(`^Unit 3 Test: Linear Functions Test · Due [A-Z][a-z]{2}, Nov 24 42 Lowering your grade by about 6 points\\. Reopened: earn up to 50 until ${until}\\. Or use the make-up: Retest\\. Retest Open the reopened work$`));
    assert.deepEqual(buttonsOf(test42), ['Retest', 'Open the reopened work']);
    assert.match(test42, /<button type="button" data-teams-action="makeup" style="[^"]*background:var\(--mm-primary\)[^"]*">Retest<\/button>/, 'the make-up is the primary button');
    const missing = itemMarkup(markup, 'col-daily-4');
    assert.match(missing, /<span data-teams-status-chip="true"[^>]*>Missing<\/span>/);
    assert.doesNotMatch(missing, /data-teams-score/, 'missing work shows no number, and never a 0');
    assert.deepEqual(buttonsOf(missing), ['Open the reopened work'], 'missing and reopened: the reopened work is the one button');
    assert.ok(text(missing).includes(`Reopened: earn up to 50 until ${until}.`));
    // From 50 to 69: the make-up, and no word of a reopen.
    const sixty = itemMarkup(markup, 'col-daily-2');
    assert.ok(text(sixty).includes('You can raise this grade: Exit ticket Recovery.'));
    assert.deepEqual(buttonsOf(sixty), ['Exit ticket Recovery', 'Open this work']);
    assert.doesNotMatch(sixty, /Reopened|reopened|DOL/);
    assert.match(sixty, /<p data-teams-raise="makeup"/);
    assert.match(test42, /<p data-teams-raise="reopened"/);
    // Nothing to open: said plainly, with no dead button.
    const paper = itemMarkup(markup, 'col-daily-6');
    assert.deepEqual(buttonsOf(paper), []);
    assert.ok(text(paper).includes('There is nothing to open for this one. Ask your teacher how to make it up.'));

    // The rule, once on the screen.
    assert.ok(shown.includes('How to raise a grade Reopened work: You can earn up to 50 on reopened work. Your higher grade counts, so trying again cannot lower it. Make-up: use the button next to the grade.'));
    assert.equal([...shown.matchAll(/How to raise a grade/g)].length, 1);
    // The what-if is folded until asked for (and sits under the projected
    // average: myTeamsGradeTopOfCard.test.mjs).
    assert.match(markup, /<section data-teams-what-if="true"[\s\S]*aria-expanded="false"[^>]*><span[^>]*><span>What if I earn…<\/span>/);
    assert.doesNotMatch(markup, /<input/);
  });
});

test('My TEAMS grade: hidden grades show no number anywhere; no average, no projection and a closed window say only what is true', async () => {
  await withServer(async (server) => {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    const render = (props) => renderToStaticMarkup(React.createElement(MyTeamsGrade, { ...handlers, ...props }));

    // "Hide grade": the average, the projection, every score and every impact.
    const hidden = text(render({ gradebook: gradebookFor(), hidden: true }));
    for (const number of ['68', '61', '42', '55', '60', 'about 6 points', 'Projected average']) assert.equal(hidden.includes(number), false, number);
    assert.ok(hidden.includes('Unit 3 Test: Linear Functions'), 'the names stay');
    assert.ok(hidden.includes('Retest'), 'and so does the way to fix it');

    // TEAMS read, nothing graded: words, never a 0.
    const empty = text(render({ gradebook: gradebookFor(buildEmptyTeamsClassFixture()) }));
    assert.match(empty, /My TEAMS grade No average yet TEAMS has no average for you yet\. /);
    assert.ok(empty.includes('No grades in TEAMS for this class yet.'));
    assert.doesNotMatch(empty, /Projected|What if|How to raise|Lowering my grade/);
    assert.match(empty, /All grades · 0/);

    // The server did not say to show a projection: none is drawn.
    const noProjection = buildMyTeamsGradesFixture();
    noProjection.classes[0].projected.shown = false;
    assert.doesNotMatch(render({ gradebook: gradebookFor(noProjection) }), /Projected|data-teams-projected/);

    // No reopen sent (the live server today): no "Reopened" anywhere on the
    // screen and no rule box; each make-up is said on its own grade.
    const closed = render({ gradebook: gradebookFor(buildMyTeamsGradesFixture({ reopenWindow: false })) });
    assert.doesNotMatch(closed, /Reopened|reopened|How to raise a grade/);
    assert.deepEqual(buttonsOf(itemMarkup(closed, 'col-daily-4')), ['Open this work']);
    assert.deepEqual(buttonsOf(itemMarkup(closed, 'col-test-1')), ['Retest', 'Open this work']);
    assert.ok(text(itemMarkup(closed, 'col-test-1')).includes('You can raise this grade: Retest.'));

    // No TEAMS grades at all ("NG"): words in place of an average, no
    // projected average and no what-if; the missing work is still listed, and
    // says nothing of a projected average.
    const ng = render({ gradebook: gradebookFor(buildNoAverageTeamsFixture()) });
    assert.match(text(ng), /My TEAMS grade No average yet TEAMS has no average for you yet\. /);
    assert.doesNotMatch(ng, /Projected|projected|data-teams-what-if|What if/);
    assert.match(ng, /<button type="button" data-teams-filter="missing"[^>]*>Missing · 2<\/button>/);
    assert.deepEqual([...ng.matchAll(/<article data-teams-item="([^"]+)"/g)].map((match) => match[1]), ['col-daily-4', 'col-daily-6', 'col-daily-7']);
    assert.ok(text(itemMarkup(ng, 'col-daily-4')).includes('Missing Past due, with no grade in TEAMS. Open this work'));

    // A code the teacher typed that is not EX: the code where the score goes,
    // and never "Excused". A teacher's assignment nobody has a grade in yet:
    // "Not graded yet", never "Missing".
    const all = render({ gradebook: { ...gradebookFor(), defaultFilter: TEAMS_FILTER.ALL } });
    const code = itemMarkup(all, 'col-daily-11');
    // (In the grade's button the score is a span: only phrasing content in a button.)
    assert.match(code, /<(div|span) data-teams-score="true"[^>]*>INC<\/\1>/);
    assert.doesNotMatch(code, /Excused|data-teams-status-chip/);
    assert.match(itemMarkup(all, 'col-daily-9'), /<span data-teams-status-chip="true"[^>]*>Excused<\/span>/);
    const ungraded = itemMarkup(all, 'col-daily-12');
    assert.match(ungraded, /<span data-teams-status-chip="true"[^>]*>Not graded yet<\/span>/);
    assert.doesNotMatch(ungraded, /Missing|data-teams-score|data-teams-impact/);

    // Nothing to draw without a gradebook; no buttons without handlers.
    assert.equal(renderToStaticMarkup(React.createElement(MyTeamsGrade, { gradebook: null })), '');
    const inert = renderToStaticMarkup(React.createElement(MyTeamsGrade, { gradebook: gradebookFor() }));
    assert.doesNotMatch(inert, /data-teams-action|data-teams-what-if|data-teams-reload/);
  });
});

test('My TEAMS grade: "lock it in" is a button only where the server says there is something to ask for, and says where a request stands', async () => {
  await withServer(async (server) => {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    // Every grade on screen (the screen opens on what is lowering the grade; "All grades" is one press).
    const everyGrade = (payload) => ({ ...gradebookFor(payload), defaultFilter: TEAMS_FILTER.ALL });
    const render = (props = {}) => renderToStaticMarkup(React.createElement(MyTeamsGrade, { gradebook: everyGrade(), ...handlers, onRequestSend: async () => ({ ok: true }), ...props }));
    const markup = render();
    const sendOf = (key, from = markup) => {
      const item = itemMarkup(from, key);
      const start = item.indexOf('<div data-teams-send=');
      return start < 0 ? null : item.slice(start);
    };
    const explained = 'Asks your teacher to send this grade to TEAMS next. It does not change your grade.';

    // Turned in, not in TEAMS yet: the button, named for the grade, and what pressing it does.
    const ask = sendOf('col-daily-7');
    assert.match(ask, /^<div data-teams-send="none"/);
    assert.match(ask, /<button type="button" data-teams-send-button="true" aria-label="Lock it in: 7\. Practice: Zeros and intercepts" style="[^"]*min-height:44px[^"]*">Lock it in<\/button>/);
    assert.doesNotMatch(ask, /aria-disabled|disabled=""/);
    assert.equal(text(ask), `Lock it in ${explained}`);
    // Its two live regions are there before anything is said, so a change is heard.
    assert.match(ask, /<p role="status" data-teams-send-status="true"[^>]*><\/p>/);
    assert.match(ask, /<p role="alert" data-teams-send-problem="true"[^>]*><\/p>/);

    // Asked for: when, and a button that says it cannot be pressed (and keeps the keyboard's place).
    const asked = sendOf('col-daily-3');
    assert.match(asked, /^<div data-teams-send="requested"/);
    assert.match(asked, /<p role="status" data-teams-send-status="true"[^>]*>Asked \d{1,2}:\d{2}\s[AP]M<\/p>/);
    assert.match(asked, /<button type="button" data-teams-send-button="true" aria-disabled="true" aria-label="Lock it in: 3\. Classwork: Slope from two points"/);
    assert.doesNotMatch(asked, /<button[^>]* disabled=""/, 'not the disabled attribute: focus would be dropped');

    // Sent: when, and no button.
    const sent = sendOf('col-daily-1');
    assert.match(sent, /^<div data-teams-send="sent"/);
    assert.match(text(sent), /^Sent to TEAMS \w{3}, \w{3} \d{1,2}, \d{1,2}:\d{2}\s[AP]M$/);
    assert.doesNotMatch(sent, /<button/);
    // The teacher has to review it: the server's one sentence exactly as it
    // wrote it, no button, and not a word of why.
    const cannot = sendOf('col-daily-10');
    assert.equal(text(cannot), TEAMS_FIXTURE_NEEDS_REVIEW);
    assert.match(cannot, /<p data-teams-send-reason="true"[^>]*>Your teacher needs to review this grade\.<\/p>/);
    assert.doesNotMatch(itemMarkup(markup, 'col-daily-10'), /integrity|cheat|flag|decision|hold/i);
    assert.doesNotMatch(cannot, /<button/);
    // Nothing to send and nothing to say: nothing is drawn for it.
    for (const key of ['col-test-1', 'col-test-2', 'col-daily-4', 'col-daily-2', 'col-daily-5', 'col-daily-6', 'col-daily-8', 'col-daily-9', 'col-daily-11', 'col-daily-12']) assert.equal(sendOf(key), null, key);
    // Two buttons in all, each a 44px target.
    assert.equal([...markup.matchAll(/data-teams-send-button/g)].length, 2);

    // With no way to ask (the hook not handed one), there is no button, and what the server said still shows.
    const unasked = render({ onRequestSend: null });
    assert.doesNotMatch(unasked, /data-teams-send-button/);
    assert.match(text(sendOf('col-daily-3', unasked)), /^Asked \d{1,2}:\d{2}\s[AP]M$/);
    assert.equal(text(sendOf('col-daily-10', unasked)), TEAMS_FIXTURE_NEEDS_REVIEW);
    // A server that does not send the field yet: no word of it anywhere.
    const older = render({ gradebook: everyGrade(buildMyTeamsGradesFixture({ sendRequests: false })) });
    assert.doesNotMatch(older, /data-teams-send|Lock it in|Asked \d|Sent to TEAMS/);

    // The press: once at a time, the server's refusal as it came, and its own words for anything else.
    const source = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
    const block = source.slice(source.indexOf('function TeamsSendRequest'), source.indexOf('function TeamsGradeItem'));
    assert.match(block, /const off = Boolean\(send\.button\?\.disabled\) \|\| state\.busy;/);
    assert.match(block, /const press = async \(\) => \{\s*if \(off\) return;/);
    assert.match(block, /setState\(\{ busy: false, problem: outcome\?\.ok \? null : outcome\?\.refused \|\| TEAMS_SEND_FAILED \}\);/);
    assert.match(block, /aria-disabled=\{off \? 'true' : undefined\}/);
    assert.doesNotMatch(block, /canRequest|sendRequest\b|\.status === /, 'it draws the model\'s view and decides nothing');
  });
});

test('My TEAMS grade: every control is a 44px target and every colour is a theme token', async () => {
  await withServer(async (server) => {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    const markup = renderToStaticMarkup(React.createElement(MyTeamsGrade, {
      gradebook: gradebookFor(), classes: [{ classId: 'c-alg1-p1', className: 'Algebra I — Period 1' }, { classId: 'c-2', className: 'Math Lab' }], onChooseClass: () => {}, ...handlers,
    }));
    const controls = [...markup.matchAll(/<(button|select)[^>]*style="([^"]*)"/g)];
    // The class chooser, Check again, four filters, six buttons on the grades,
    // the what-if, and the name-and-score button of the four grades that have
    // something to open.
    assert.equal(controls.length, 17);
    controls.forEach(([whole, , style]) => assert.match(style, /min-height:44px/, whole.slice(0, 80)));
    // A second class brings a labelled chooser.
    assert.match(markup, /<label[^>]*>Class<select[^>]*><option value="c-alg1-p1" selected="">Algebra I — Period 1<\/option><option value="c-2">Math Lab<\/option><\/select><\/label>/);
    // Light and dark come from the tokens: no raw colour in the component or its markup.
    const source = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    assert.doesNotMatch(markup, /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    for (const [, colour] of markup.matchAll(/(?:background|color|border(?:-left|-color)?):([^;"]+)/g)) {
      assert.match(colour, /var\(--mm-[a-z-]+\)/, colour);
    }
    // It computes nothing: no sum, no parsing of a score, and the only
    // arithmetic is a heading's level.
    assert.doesNotMatch(source, /\.reduce\(|parseFloat|parseInt|Number\(/);
    for (const [call] of source.matchAll(/Math\.\w+\([^)]*\)/g)) assert.match(call, /^Math\.min\(6, headingLevel \+ \d\)$/, call);
  });
});

test('Grades: My TEAMS grade is first on the screen, from one prop — and nothing is drawn until there is something to show', async () => {
  await withServer(async (server) => {
    const { default: StudentGradeCenter } = await server.ssrLoadModule('/src/components/student/StudentGradeCenter.jsx');
    const gradeCenter = { periodGroups: [], pastPeriodGroups: [], currentPeriod: { id: 'mp3', label: '3rd Marking Period' }, currentSummary: null, courseLabel: 'Algebra I' };
    const render = (teamsGrades) => renderToStaticMarkup(React.createElement(StudentGradeCenter, { gradeCenter, studentId: 's1', teamsGrades }));
    const ready = { status: 'ready', grades: normalizeMyTeamsGrades(buildMyTeamsGradesFixture()), reload: () => {}, whatIf: async () => null };

    const shown = text(render(ready));
    assert.match(shown, /My Grades Algebra I — Period 1 — Marking period 3 My TEAMS grade 68 /, 'right under the screen\'s heading');
    assert.ok(shown.indexOf('My TEAMS grade') < shown.indexOf('MathMaster work only.'), 'above the MathMaster grade');
    // Two grades on one screen: the second says which one counts, and its
    // "0 missing" says missing where (polish walk, row 234).
    assert.ok(shown.includes('MathMaster work only. The grade on your report card is your TEAMS grade, above.'));
    assert.ok(shown.includes('0 missing in MathMaster'));
    assert.doesNotMatch(shown, /Current MathMaster grade/);
    assert.ok(shown.includes('What is lowering your grade, biggest first'));
    assert.ok(shown.includes('Check again'));

    // No answer and no sentence from the server: the screen is exactly what it was.
    const none = render({ status: 'none', grades: null, reason: null, reload: () => {}, whatIf: async () => null });
    assert.doesNotMatch(none, /TEAMS|in MathMaster/);
    assert.match(none, /Current MathMaster grade/);
    // Nothing to show, and the server says why: its sentence, word for word,
    // under the card's name, and nothing else of the card.
    const why = render({ status: 'none', grades: null, reason: TEAMS_FIXTURE_NOT_LINKED, reload: () => {}, whatIf: async () => null });
    assert.match(why, /<section data-teams-grade-none="true" aria-label="My TEAMS grade"[^>]*><h2[^>]*>My TEAMS grade<\/h2><p[^>]*>Your class is not connected to TEAMS yet\.<\/p><\/section>/);
    assert.doesNotMatch(why, /data-teams-average|data-teams-filter|Check again/);
    assert.ok(text(why).indexOf('My TEAMS grade') < text(why).indexOf('Current MathMaster grade'));
    assert.equal(render({ status: 'idle', grades: null }), none);
    assert.equal(render({ status: 'loading', grades: null }), none);
    // With nothing handed in the screen asks for itself, and a render before the answer draws nothing.
    assert.equal(renderToStaticMarkup(React.createElement(StudentGradeCenter, { gradeCenter, studentId: 's1' })), none);

    // The call failed: one quiet line with a way to ask again, and the MathMaster grades below.
    const failed = render({ status: 'error', grades: null, reload: () => {}, whatIf: async () => null });
    assert.match(text(failed), /Your TEAMS grade did not load\. Your MathMaster grades are below\. Try again /);
    assert.ok(text(failed).includes('Current MathMaster grade'));
    assert.equal(TEAMS_FILTER.LOWERING, 'lowering');
  });
});

test('Grades asks through the one boundary, and a button opens the work that fixes the grade', () => {
  const screen = executableSource(read('src/components/student/StudentGradeCenter.jsx'));
  // One boundary: the hook, for this student only — or the one prop a test or a story hands in.
  assert.match(screen, /const loadedTeamsGrades = useMyTeamsGrades\(\{ studentId, enabled: teamsGrades === undefined \}\);/);
  assert.match(screen, /const teams = teamsGrades === undefined \? loadedTeamsGrades : teamsGrades;/);
  assert.equal([...screen.matchAll(/useMyTeamsGrades\(/g)].length, 1);
  assert.doesNotMatch(screen, /myTeamsGradesService|httpsCallable/, 'the screen never reaches the server itself');
  // First on the screen, above the MathMaster summary, masked by the same "Hide grade".
  // (It is also handed the student, for what the device remembers: teamsProgressMemory.test.mjs.)
  assert.match(screen, /<TeamsGrades teams=\{teams\} hidden=\{hidden\} onAction=\{openTeamsWork\}[^<>]*\/>\s*<PeriodSummary/);
  const section = region(screen, 'function TeamsGrades({ teams, hidden, onAction', '\n}\n', 'TeamsGrades');
  assert.match(section, /buildTeamsGradebook\(shown, \{ now: new Date\(\) \}\)/);
  assert.match(section, /onWhatIf=\{teams\?\.whatIf \|\| null\}/, 'a what-if goes to the server through the same boundary');
  // "Lock it in" too: the class on screen and the item's key, and nothing else.
  assert.match(section, /onRequestSend=\{teams\?\.requestSend && gradebook \? \(item\) => teams\.requestSend\(\{ classId: gradebook\.classId, key: item\.key \}\) : null\}/);
  assert.match(section, /onReload=\{teams\?\.reload \|\| null\}/);
  // A button: the Recovery itself when it is open, the result page when it is not, else the work.
  const open = region(screen, 'const openTeamsWork = (action) => {', '\n  };', 'openTeamsWork');
  assert.match(open, /const go = resolveTeamsTarget\(action\?\.target, \{ recoveries: recoveryOpportunities \}\);/);
  assert.match(open, /if \(go\.destination === TEAMS_DESTINATION\.RECOVERY && onOpenRecovery\) onOpenRecovery\(go\.opportunity\);/);
  assert.match(open, /else if \(go\.destination === TEAMS_DESTINATION\.ASSIGNMENT\) onStart\?\.\(go\.assignmentId, undefined, \{ section: go\.section \}\);/);
  assert.match(open, /else onOpenResult\?\.\(go\.assignmentId\);/);

  const app = read('src/App.jsx');
  const grades = region(app, '<StudentGradeCenter', '/>', 'App\'s Grades screen');
  assert.match(grades, /studentId=\{user\.id\}/);
  assert.match(grades, /recoveryOpportunities=\{studentRecoveryDiscovery\}/);
  assert.match(grades, /onOpenRecovery=\{openStudentRecovery\}/, 'the one door a Recovery has, where the server decides a start');
  // The work is opened where the student can work now; the section it names says why if it is not open.
  assert.match(grades, /onStart=\{\(assignmentId, questionIndex, work\) => startAssignment\(assignmentId, questionIndex \?\? 0, \{ origin: NAV_LEVEL\.GRADES, \.\.\.\(work\?\.section \? \{ launchedSectionKey: work\.section \} : \{\}\) \}\)\}/);
  // Nothing about a TEAMS grade is decided in App.
  assert.doesNotMatch(app, /teamsGradebookModel|myTeamsGrades|getMyTeamsGrades/);
});

test('none of it is in a student\'s first load', () => {
  const graph = firstLoadGraph();
  assert.ok(graph.has(path.join(repo, 'src/App.jsx')) && graph.size > 200, `only ${graph.size} modules reached`);
  for (const file of [
    'src/components/student/MyTeamsGrade.jsx',
    'src/platform/student/teamsGradebookModel.js',
    'src/platform/student/myTeamsGrades.js',
    'src/platform/student/useMyTeamsGrades.js',
    'src/services/myTeamsGradesService.js',
    // The district's "we do not have this", read by the service alone (item 19).
    'src/services/districtFeatureRefusal.js',
  ]) {
    const key = path.join(repo, file);
    assert.ok(!graph.has(key), `${file} is in the first load: ${graph.has(key) ? chainTo(graph, key) : ''}`);
  }
});
