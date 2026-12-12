// THE NEW TEACHER VIEW, PHASE 3: TEAMS
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "TEAMS and Grade
// Export"; audit findings 2 and 7).
//
// Grade Export hid the daily sync under a CSV list, and each class's tools
// six folds deep in its card. The new view shows the same screen as six tabs:
// Sync first, one tool a tab, the CSV files apart. They are VIEWS of the one
// Grade Export screen and its components: nothing about the sync, the files
// or what any tool does is changed, and the classic view draws it whole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { TEAMS_CARD_TOOLS, TEAMS_FOCUSES, describeTeamsSyncState, teamsCardParts } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { TEAMS_HOME_REFRESH_MS, readTeamsSyncStates } from '../../src/components/teacher/next/useTeamsSyncStates.js';
import { HAND_OFF_VIEWS, handOffsInto, keepsScope } from '../../src/app/teacher/useNewTeacherView.js';
import { createVisitReads } from '../../src/platform/gradeTransfer/visitReads.js';
import { TEAMS_STANDING, teamsHomeSummary, teamsStanding } from '../../src/platform/teacher/nextView/teamsHomeModel.js';
import { buildHomeJobs } from '../../src/platform/teacher/nextView/homeModel.js';
import { DISTRICT_WORDS } from '../../src/platform/teacher/nextView/districtWords.js';
import { TEACHER_PLACES, findScreens, placeForTab } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
const center = read('src/components/teacher/GradeTransferCenter.jsx');
const panel = read('src/components/teacher/TeamsSyncPanel.jsx');
const card = read('src/components/teacher/TeamsSyncClassCard.jsx');

test('TEAMS is six screens of one address: Sync first, then one tool each, the CSV files last', () => {
  const teams = TEACHER_PLACES.find((place) => place.id === 'teams');
  assert.equal(teams.label, DISTRICT_WORDS.gradebookName, 'the district\'s word for its gradebook, from one place');
  assert.deepEqual(teams.tabs.map((entry) => [entry.id, entry.view, entry.label]), [
    ['gradeTransfer', null, 'Sync'], ['gradeTransfer', 'differences', 'Differences'], ['gradeTransfer', 'routes', 'Routes & make-ups'],
    ['gradeTransfer', 'outlook', 'Outlook'], ['gradeTransfer', 'gradebook', 'TEAMS gradebook'], ['gradeTransfer', 'files', 'Files (CSV)'],
  ]);
  assert.equal(placeForTab('gradeTransfer').id, 'teams');
  // Find reaches each by what a teacher calls it, old names included.
  const first = (query) => findScreens(query)[0]?.key;
  assert.equal(first('audit grid'), 'gradeTransfer:differences');
  assert.equal(first('make-up'), 'gradeTransfer:routes');
  assert.equal(first('extra credit'), 'gradeTransfer:routes');
  assert.equal(first('outlook'), 'gradeTransfer:outlook');
  assert.equal(first('csv'), 'gradeTransfer:files');
  assert.equal(first('grade export'), 'gradeTransfer');
  assert.equal(first('send now'), 'gradeTransfer');
});

test('with no focus the class card is the classic card: every part, every tool folded', () => {
  for (const focus of [null, undefined, 'notAFocus']) {
    const parts = teamsCardParts(focus, true);
    assert.equal(parts.focus, null);
    assert.equal(parts.showsSetup, true);
    assert.equal(parts.compact, false);
    for (const tool of TEAMS_CARD_TOOLS) {
      assert.equal(parts.showsTool(tool), true, `${tool} is drawn`);
      assert.equal(parts.startsOpen(tool), false, `${tool} starts folded`);
    }
  }
});

test('a focus draws one part of the card: Sync has no tools; a tool tab has its tool and no setup', () => {
  const sync = teamsCardParts('sync', true);
  assert.deepEqual([sync.showsSetup, sync.compact], [true, true]);
  assert.ok(TEAMS_CARD_TOOLS.every((tool) => !sync.showsTool(tool)), 'no tool on the Sync tab');
  const shown = (focus) => TEAMS_CARD_TOOLS.filter((tool) => teamsCardParts(focus, true).showsTool(tool));
  assert.deepEqual(shown('differences'), ['audit']);
  assert.deepEqual(shown('outlook'), ['outlook']);
  assert.deepEqual(shown('gradebook'), ['mirror']);
  assert.deepEqual(shown('routes'), ['routing', 'matches', 'removals'], 'Match and Remove are actions on the routes');
  // Every tool of the classic card is on exactly one tab: none was lost.
  for (const tool of TEAMS_CARD_TOOLS) {
    assert.equal(TEAMS_FOCUSES.filter((focus) => teamsCardParts(focus).showsTool(tool)).length, 1, `${tool} has one tab`);
  }
  for (const focus of ['differences', 'routes', 'outlook', 'gradebook']) assert.equal(teamsCardParts(focus).showsSetup, false);
  // The tab's tool starts open when one class is shown; Match and Remove never open by themselves.
  assert.equal(teamsCardParts('differences', true).startsOpen('audit'), true);
  assert.equal(teamsCardParts('differences', false).startsOpen('audit'), false, 'several classes: each opens on a press');
  assert.equal(teamsCardParts('routes', true).startsOpen('routing'), true);
  assert.equal(teamsCardParts('routes', true).startsOpen('matches'), false);
  assert.equal(teamsCardParts('routes', true).startsOpen('removals'), false);
});

test('the card and the panel draw from that: the classic branch is the default, and a tab change keeps the card', () => {
  assert.match(card, /const \{ showsSetup, compact, showsTool, startsOpen \} = teamsCardParts\(focus, focusOpen\);/);
  assert.match(card, /focus = null,\s*focusOpen = false,\s*onOpenFocus = null,\s*\}\) \{/);
  for (const tool of TEAMS_CARD_TOOLS) {
    assert.match(card, new RegExp(`\\{linked && showsTool\\('${tool}'\\) && \\(\\s*<details data-teams-sync-${tool} open=\\{startsOpen\\('${tool}'\\) \\|\\| undefined\\}`), `${tool}: drawn by its tab, and still only for a linked class`);
  }
  // One Send now, wherever it is drawn: the same button, the same handler.
  assert.equal(card.split('onClick={sendGrades}').length, 2);
  assert.match(card, /\{compact && sendButton\}/);
  assert.match(card, /\{!compact && sendButton\}/);
  // The panel: no focus is the classic fold; a focus draws the cards at once, read from the server.
  assert.match(panel, /focus = null,\s*onOpenFocus = null,\s*\}\) \{/);
  assert.match(panel, /opened=\{opened \|\| Boolean\(focus\)\}/);
  assert.match(panel, /key=\{entry\.classId\}/, 'one card per class across the tabs (finding 16)');
  assert.match(panel, /focusOpen=\{Boolean\(focus\) && classes\.length === 1\}/);
  const classic = panel.slice(panel.lastIndexOf('return ('));
  assert.match(classic, /<details className="tw-disclosure" data-teams-sync-panel onToggle=\{onToggle\}>/, 'the classic fold, last and unconditional');
  // The long explanation is the same text in both; the new view puts it behind "How this works".
  assert.equal(panel.split('The MathMaster extension in your signed-in TEAMS tab').length, 2, 'written once');
  assert.match(panel, /<summary>How this works<\/summary>\s*<div[^>]*>\{explanation\}<\/div>/);
});

test('Grade Export draws whole unless given a view; the workspace gives one only in the new view, and the class follows the top bar', () => {
  assert.match(center, /initialScope = null,\s*view = null,/);
  assert.match(center, /const showsFiles = !view \|\| view === 'files';/);
  // Which part the sync cards draw, and where they are kept, is teamsPanelMount's (re-review 12, below).
  assert.match(center, /const syncPanel = teamsPanelMount\(\{ view, lastFocus: lastTeamsFocus\.current \}\);/);
  assert.match(center, /<TeamsSyncPanel [^>]*focus=\{syncPanel\.focus\} onOpenFocus=\{onOpenView\} \/>/);
  assert.match(center, /\{showsFiles && shownGroups\.map\(/, 'the lesson list is the Files tab\'s');
  assert.match(center, /\{!view && <div>\s*<h2 id="grade-transfer-heading"/, 'the classic heading and its paragraph, in the classic view');
  const call = region(workspace, '<GradeTransferCenter', '/>', 'Grade Export in the workspace');
  assert.match(call, /view=\{newView\.on \? \(newView\.viewOf\('gradeTransfer'\) \|\| 'sync'\) : null\}/);
  assert.match(workspace, /const selectClassInTopBar = \(classContext\) => \{\s*setActiveClass\(classContext\);\s*if \(teacherTab === 'gradeTransfer'\) setGradeExportScope\(\{ classIds: classContext\?\.classId \? \[classContext\.classId\] : \[\], assignmentId: null, nonce: Date\.now\(\) \}\);/);
  assert.match(workspace, /onSelectClass=\{selectClassInTopBar\}/);
});

// ---------------------------------------------------------------- Home's card
const linked = (lastStep, extra = {}) => ({ ok: true, state: { sections: [{ sectionRef: '15001/05' }], targetCount: 12, lastStep, ...extra } });
const NOW = Date.parse('2026-12-08T16:00:00.000Z');
const IN_SYNC = linked({ at: '2026-12-08T15:44:00.000Z', status: 'done', exceptionCount: 0 });
const NEEDS = linked({ at: '2026-12-08T15:44:00.000Z', status: 'done', exceptionCount: 3 });
const NOT_LINKED = { ok: true, state: { sections: [] } };
const WAITING = linked(null);

test('Home\'s card counts each class by the sync screen\'s own standing, and an unread class is never "in sync"', () => {
  assert.equal(teamsStanding(IN_SYNC, { now: NOW }), TEAMS_STANDING.IN_SYNC);
  assert.equal(teamsStanding(NEEDS, { now: NOW }), TEAMS_STANDING.NEEDS_YOU);
  assert.equal(teamsStanding(NOT_LINKED, { now: NOW }), TEAMS_STANDING.NOT_LINKED);
  assert.equal(teamsStanding(WAITING, { now: NOW }), TEAMS_STANDING.WAITING);
  assert.equal(teamsStanding({ ok: false }, { now: NOW }), TEAMS_STANDING.UNREAD);
  assert.equal(teamsStanding(null), TEAMS_STANDING.UNREAD);

  const summary = teamsHomeSummary({ status: 'ready', now: NOW, results: [IN_SYNC, IN_SYNC, NEEDS, NOT_LINKED, WAITING, { ok: false }] });
  assert.equal(summary.line, '1 class needs you · 2 classes in sync (oldest sync 16 min ago) · 1 waiting for TEAMS · 1 not linked · 1 could not be read');
  assert.equal(summary.count, 1, 'the badge is what needs the teacher');
  assert.equal(summary.status, 'partial');
  assert.equal(teamsHomeSummary({ status: 'loading' }).line, 'Checking TEAMS…');
  assert.equal(teamsHomeSummary({ status: 'ready', results: [{ ok: false }, { ok: false }], now: NOW }).line, 'TEAMS status could not be read');
  assert.equal(teamsHomeSummary({ status: 'ready', results: [{ ok: false }], now: NOW }).status, 'failed');
  assert.equal(teamsHomeSummary({ status: 'ready', results: [NOT_LINKED], now: NOW }).line, 'No class is linked to TEAMS yet');
  assert.equal(teamsHomeSummary({ status: 'ready', results: [], now: NOW }), null, 'no class to ask about: no claim');
  assert.equal(teamsHomeSummary({ status: 'ready', results: [IN_SYNC], now: NOW, gradebookName: 'Skyward' }).line, '1 class in sync (last sync 16 min ago)');
  assert.equal(teamsHomeSummary({ status: 'loading', gradebookName: 'Skyward' }).line, 'Checking Skyward…', 'the district\'s word');

  const day = { inSession: [], next: null };
  const job = buildHomeJobs({ day, needsYou: [], questions: { status: 'ready', count: 0 }, teams: summary }).find((entry) => entry.id === 'teams');
  assert.deepEqual([job.label, job.line, job.count], [DISTRICT_WORDS.gradebookName, summary.line, 1]);
  // It reads, class by class, after Home has drawn; a failed read is a failed read.
  const home = read('src/components/teacher/next/NewTeacherHome.jsx');
  assert.match(read('src/components/teacher/next/useTeamsSyncStates.js'), /read\(\{ classId \}\)\.then\(\(state\) => \(\{ ok: true, state, classId \}\), \(\) => \(\{ ok: false, classId \}\)\)/);
  assert.match(home, /classIdsForTeacher\(classes\.filter\(\(entry\) => entry\?\.status !== 'archived' && !isTestClass\(entry\)\), teacherEmail\)/, 'the teacher\'s own real classes');
  assert.doesNotMatch(home, /setTeamsSync|publishTeamsSync/, 'Home only reads the sync');
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// 14. "In sync" at any age, and with grades published since the last sync.
test('finding 14: a class with grades published after its last sync needs Sync, and "in sync" is said with its age', () => {
  const synced = '2026-12-08T09:00:00.000Z';
  const stale = linked({ at: synced, status: 'done', exceptionCount: 0 }, { targetsPublishedAt: '2026-12-08T13:30:00.000Z' });
  const fresh = linked({ at: synced, status: 'done', exceptionCount: 0 }, { targetsPublishedAt: '2026-12-08T08:30:00.000Z' });
  const old = linked({ at: '2026-12-05T15:00:00.000Z', status: 'done', exceptionCount: 0 }, { targetsPublishedAt: '2026-12-05T14:00:00.000Z' });
  assert.equal(teamsStanding(stale, { now: NOW }), TEAMS_STANDING.NEEDS_SYNC, 'MathMaster published grades after that sync');
  assert.equal(teamsStanding(fresh, { now: NOW }), TEAMS_STANDING.IN_SYNC);
  assert.equal(teamsStanding(linked({ at: synced, status: 'done', exceptionCount: 0 }), { now: NOW }), TEAMS_STANDING.IN_SYNC, 'no publish time: as before');
  assert.equal(teamsStanding(linked({ at: synced, status: 'done', exceptionCount: 2 }, { targetsPublishedAt: '2026-12-08T13:30:00.000Z' }), { now: NOW }), TEAMS_STANDING.NEEDS_YOU, 'a decision comes first');
  const summary = teamsHomeSummary({ status: 'ready', now: NOW, results: [stale, stale, fresh, old] });
  assert.equal(summary.line, '2 classes need Sync · 2 classes in sync (oldest sync 3 days ago)');
  assert.equal(summary.count, 2, 'the badge counts them');
  assert.deepEqual([summary.counts.needsSync, summary.counts.inSync], [2, 2]);
  assert.equal(teamsHomeSummary({ status: 'ready', now: NOW, results: [fresh] }).line, '1 class in sync (last sync 7 hours ago)');
  // No class to ask about (the classes have not arrived, or there are none): the card claims nothing.
  assert.equal(teamsHomeSummary({ status: 'none' }), null);
  assert.equal(teamsHomeSummary({ status: 'ready', results: [] }), null);
  const day = { inSession: [], next: null };
  const job = buildHomeJobs({ day, needsYou: [], teams: teamsHomeSummary({ status: 'none' }) }).find((entry) => entry.id === 'teams');
  assert.equal(job.line, 'Sync and Grade Export');
  assert.doesNotMatch(job.line, /No classes/);
});

// 14 and 15. Read once per Home mount, for every class at once, and never again.
test('findings 14 and 15: Home\'s TEAMS status is the visit\'s kept answer, shared with the TEAMS place, and asked again when the teacher comes back', async () => {
  let clock = 0;
  const asked = [];
  const reads = createVisitReads({ now: () => clock });
  const readState = ({ classId }) => reads.read(`state|${classId}`, async () => { asked.push(classId); if (classId === 'bad') throw new Error('denied'); return { classId }; }, { maxAgeMs: 60_000 });
  const first = await readTeamsSyncStates(['c3', 'c5', 'bad'], readState);
  assert.deepEqual(first, [{ ok: true, state: { classId: 'c3' }, classId: 'c3' }, { ok: true, state: { classId: 'c5' }, classId: 'c5' }, { ok: false, classId: 'bad' }], 'a class that could not be read is unread, not in sync');
  await readTeamsSyncStates(['c3', 'c5'], readState);
  assert.deepEqual(asked, ['c3', 'c5', 'bad'], 'a second mount of Home inside the minute asks nothing');
  clock = 61_000;
  await readTeamsSyncStates(['c3'], readState);
  assert.deepEqual(asked, ['c3', 'c5', 'bad', 'c3'], 'older than a minute: asked again');
  assert.ok(TEAMS_HOME_REFRESH_MS >= 60_000 && TEAMS_HOME_REFRESH_MS <= 10 * 60_000);
  const hook = read('src/components/teacher/next/useTeamsSyncStates.js');
  assert.match(hook, /window\.addEventListener\('focus', ask\);\s*document\.addEventListener\('visibilitychange', ask\);/);
  assert.match(hook, /const timer = setInterval\(ask, TEAMS_HOME_REFRESH_MS\);/);
  assert.match(hook, /if \(typeof document !== 'undefined' && document\.visibilityState === 'hidden'\) return;/, 'nothing is asked while the page is hidden');
  assert.match(hook, /clearInterval\(timer\);\s*window\.removeEventListener\('focus', ask\);\s*document\.removeEventListener\('visibilitychange', ask\);/);
  assert.match(hook, /if \(!key\) return \{ status: 'none', results: \[\] \};/);
  assert.match(hook, /answer\.key === key \? \{ status: 'ready', results: answer\.results \} : \{ status: 'loading', results: \[\] \}/, 'a refresh keeps what the card said');
  const home = read('src/components/teacher/next/NewTeacherHome.jsx');
  // Home's read is the hook's, for the teacher's own real classes. (That a district with no gradebook
  // sync is asked nothing: newTeacherViewDistrict.test.mjs.)
  assert.match(home, /const teamsRead = useTeamsSyncStates\([^;\n]*\bsyncClassIds\b[^;\n]*\);/);
  assert.doesNotMatch(home, /getTeamsSyncState\b/, 'Home does not ask the server itself');
  // The TEAMS place's cards read the same kept answer in the new view; Grade Export itself asks the server, as always.
  assert.match(card, /const next = await \(focus \? getTeamsSyncStateForVisit : getTeamsSyncState\)\(\{ classId \}\);/);
});

// 16. The card's key held the tab, so every card was built and read again on each tab.
test('finding 16: a class\'s card is kept across the TEAMS tabs, and opens the new tab\'s tool itself', () => {
  assert.match(panel, /<TeamsSyncClassCard\s+key=\{entry\.classId\}/);
  assert.doesNotMatch(panel, /key=\{focus \?/);
  const effect = region(card, 'const drawnFocus = useRef(focusKey);', '}, [focusKey]);', 'the card\'s tab change');
  assert.match(effect, /if \(drawnFocus\.current === focusKey\) return;/, 'nothing on a draw with the same tab (Grade Export itself: always)');
  assert.match(effect, /const open = teamsToolsOpen\(focus, focusOpen\);/, 'what is open on the new tab is the model\'s (re-review 12, below)');
  // What starts open on each tab is the model's, as on a first draw.
  assert.equal(teamsCardParts('differences', true).startsOpen('audit'), true);
  assert.equal(teamsCardParts('differences', false).startsOpen('audit'), false, 'several classes: each opens on a press');
  // The state is read once, when the card is first opened: a tab change is not a new card.
  assert.match(card, /if \(!opened \|\| requested\.current\) return;\s*requested\.current = true;\s*load\(\);/);
});

// 17. Grade Export opened on a class and assignment landed on Sync, and "Files (CSV)" then dropped the assignment.
test('finding 17: a hand-off to Grade Export opens the file list with its class and assignment', () => {
  assert.deepEqual(HAND_OFF_VIEWS.openGradeExport, ['gradeTransfer', 'files']);
  const calls = [];
  const handOff = handOffsInto((tab, view) => calls.push([tab, view]), { openGradeExport: (scope) => calls.push(scope) });
  handOff.openGradeExport({ classIds: ['c3'], assignmentId: 'a1' });
  assert.deepEqual(calls, [['gradeTransfer', 'files'], { classIds: ['c3'], assignmentId: 'a1' }]);
  assert.match(workspace, /const handOff = handOffsInto\(newView\.setView, \{[^}]*\bopenGradeExport\b[^}]*\}\);/);
  const body = workspace.slice(workspace.indexOf('const handOff = handOffsInto('));
  const bare = [...body.matchAll(/(?<![.\w])openGradeExport\b(?!:)/g)].filter((match) => !body.slice(Math.max(0, match.index - 60), match.index).includes('handOffsInto(newView.setView, {'));
  assert.deepEqual(bare.map((match) => body.slice(match.index - 30, match.index + 30)), [], 'no bare call or bare pass of App\'s openGradeExport');
  assert.match(workspace, /if \(item\.sourceType === 'gradeTransfer'\) \{\s*handOff\.openGradeExport\(/, 'an Action Center row');
  // And a change of TEAMS tab keeps the scope it was handed.
  assert.equal(keepsScope({ fromTab: 'gradeTransfer', fromView: 'sync', toTab: 'gradeTransfer', toView: 'files' }), true);
  assert.equal(keepsScope({ fromTab: 'gradeTransfer', fromView: null, toTab: 'gradeTransfer', toView: 'files' }), true);
});

// 18. The Sync tab's "match first" message pointed at a tool "below" that is on another tab.
test('finding 18: on the Sync tab the matching message names the Routes & make-ups tab and links to it', () => {
  const state = { sections: [{ sectionRef: '15001/05' }], targetCount: 4, lastStep: { at: '2026-12-08T15:00:00.000Z', status: 'needsMatching', unknownColumns: 3 } };
  const classic = describeTeamsSyncState(state, { now: NOW }).details.join(' ');
  assert.match(classic, /Open "Match lessons to assignments already in TEAMS" below and save it once/, 'Grade Export itself: the tool is below, as always');
  const onSync = describeTeamsSyncState(state, { now: NOW, matchPlace: 'on the Routes & make-ups tab' }).details.join(' ');
  assert.match(onSync, /Open "Match lessons to assignments already in TEAMS" on the Routes & make-ups tab and save it once/);
  assert.doesNotMatch(onSync, /below/);
  assert.match(card, /focus \? teamsSyncStanding\(state, focus === 'sync' \? \{ matchPlace: 'on the Routes & make-ups tab' \} : \{\}\) : describeTeamsSyncState\(state\)/);
  assert.match(card, /\{focus === 'sync' && onOpenFocus && state\?\.lastStep\?\.status === 'needsMatching' && \(\s*<div><button type="button"[^>]*onClick=\{\(\) => onOpenFocus\('routes'\)\}>/);
  assert.equal(TEACHER_PLACES.find((place) => place.id === 'teams').tabs.find((entry) => entry.view === 'routes').label, 'Routes & make-ups');
  assert.match(panel, /onOpenFocus=\{onOpenFocus\}/);
  assert.match(center, /focus=\{syncPanel\.focus\} onOpenFocus=\{onOpenView\} \/>/);
  assert.match(region(workspace, '<GradeTransferCenter', '/>', 'Grade Export in the workspace'), /onOpenView=\{\(view\) => selectTeacherTab\('gradeTransfer', view\)\}/);
});

// ---------------------------------------------------------------- the re-review with the switch on (2026-12-08)
// 8. Home said "1 class needs Sync" beside the Sync tab's green "TEAMS matches MathMaster" for the same class
// (and a test here asserted both). One status model: whatever the state, the two say the same thing.
test('re-review 8: Home\'s card and the Sync tab read one status model, so they never disagree about a class', async () => {
  const { teamsSyncStanding } = await import('../../src/platform/gradeTransfer/teamsSyncPanelModel.js');
  const synced = '2026-12-08T09:00:00.000Z';
  const later = { targetsPublishedAt: '2026-12-08T13:30:00.000Z' };
  const earlier = { targetsPublishedAt: '2026-12-08T08:30:00.000Z' };
  const STATES = {
    stale: linked({ at: synced, status: 'done', exceptionCount: 0 }, later),
    fresh: linked({ at: synced, status: 'done', exceptionCount: 0 }, earlier),
    noPublishTime: linked({ at: synced, status: 'done', exceptionCount: 0 }),
    decisions: linked({ at: synced, status: 'done', exceptionCount: 2 }, later),
    unfinished: linked({ at: synced, status: 'work' }, later),
    needsMatching: linked({ at: synced, status: 'needsMatching', unknownColumns: 3 }, earlier),
    chosenSent: linked({ at: synced, status: 'done', exceptionCount: 0, chosen: 2, notChosen: 1 }, earlier),
    chosenStale: linked({ at: synced, status: 'done', exceptionCount: 0, chosen: 2, notChosen: 0 }, later),
    noneChosen: linked({ at: synced, status: 'done', exceptionCount: 0, chosen: 0, notChosen: 4 }, later),
    unread: linked({ at: synced, status: 'done', unreadSections: ['15001/05'] }, earlier),
    neverSynced: WAITING,
    notLinked: NOT_LINKED,
  };
  // What the Sync tab's row draws for a class is this (TeamsSyncClassCard: `focus ? teamsSyncStanding(...)`).
  const onSyncTab = (result) => teamsSyncStanding(result.state, { now: NOW, matchPlace: 'on the Routes & make-ups tab' });
  const green = (row) => row.tone === 'success';
  for (const [name, result] of Object.entries(STATES)) {
    const home = teamsStanding(result, { now: NOW });
    const row = onSyncTab(result);
    assert.equal(home, row.standing, `${name}: Home counts the class as the Sync tab shows it`);
    assert.equal(home === TEAMS_STANDING.IN_SYNC, green(row), `${name}: "in sync" on Home exactly when the row is green`);
    if (/TEAMS matches MathMaster/.test(row.headline)) assert.equal(home, TEAMS_STANDING.IN_SYNC, `${name}: never "matches" beside "needs Sync"`);
  }
  // The case the re-review found: grades published after the last clean sync.
  const stale = onSyncTab(STATES.stale);
  assert.deepEqual([stale.standing, stale.tone], ['needsSync', 'warning']);
  assert.doesNotMatch(stale.headline, /TEAMS matches MathMaster/);
  assert.match(stale.headline, /newer grades have not reached TEAMS yet/);
  assert.equal(onSyncTab(STATES.chosenStale).standing, 'needsSync');
  assert.equal(onSyncTab(STATES.decisions).standing, 'needsYou', 'a decision comes first');
  assert.equal(teamsHomeSummary({ status: 'ready', now: NOW, results: [STATES.stale, STATES.fresh] }).line, '1 class needs Sync · 1 class in sync (last sync 7 hours ago)');
  // The classic card is not given the option and reads exactly as on main.
  assert.deepEqual(
    [describeTeamsSyncState(STATES.stale.state, { now: NOW }).tone, describeTeamsSyncState(STATES.stale.state, { now: NOW }).headline],
    ['success', 'Last sync 7 hours ago: TEAMS matches MathMaster'],
  );
  assert.equal('needsSync' in describeTeamsSyncState(STATES.stale.state, { now: NOW }), false);
});

// 12. Send now, then Files (CSV): the card that was sending was unmounted.
test('re-review 12: the sync cards stay mounted on Files (CSV), hidden, and a kept card opens only the tools its tab starts open', async () => {
  const { teamsPanelMount, teamsToolsOpen } = await import('../../src/platform/gradeTransfer/teamsSyncPanelModel.js');
  // The journey: Sync (Send now pressed) → Files (CSV) → Sync. One mounted panel throughout, on one focus.
  let lastFocus = null;
  const at = (view) => { if (view && view !== 'files') lastFocus = view; return teamsPanelMount({ view, lastFocus }); };
  const journey = ['sync', 'files', 'sync'].map(at);
  assert.deepEqual(journey.map((mount) => [mount.mounted, mount.wrapped, mount.hidden, mount.focus]), [[true, true, false, 'sync'], [true, true, true, 'sync'], [true, true, false, 'sync']]);
  assert.deepEqual(new Set(journey.map((mount) => `${mount.mounted}:${mount.wrapped}`)).size, 1, 'the same element in the same place: React keeps the cards and what they hold');
  // Opened straight on Files: nothing to keep, nothing drawn, nothing read.
  assert.equal(teamsPanelMount({ view: 'files', lastFocus: null }).mounted, false);
  // The classic screen: the panel itself, with no wrapper and no focus, as on main.
  assert.deepEqual(teamsPanelMount({ view: null }), { mounted: true, wrapped: false, hidden: false, focus: null });
  const screen = executableSource(readFileSync(new URL('../../src/components/teacher/GradeTransferCenter.jsx', import.meta.url), 'utf8'));
  // The mount also asks the district's gradebook-sync switch (district plug-ins).
  assert.match(screen, /\{syncClasses\.length > 0 && districtScreenOn\('teacher\.gradeTransfer\.sync'\) && syncPanel\.mounted && \(syncPanel\.wrapped\s*\? <div hidden=\{syncPanel\.hidden\} data-teams-sync-kept>\{syncPanelElement\}<\/div>\s*: syncPanelElement\)\}/);
  assert.doesNotMatch(screen, /view !== 'files' && syncClasses\.length > 0/, 'the cards are no longer dropped on Files');

  // A kept card, tab by tab. One class chosen: the tab's own tool starts open, and no other.
  assert.deepEqual(teamsToolsOpen('differences', true), { outlook: false, audit: true, routing: false, mirror: false, matches: false, removals: false });
  assert.deepEqual(teamsToolsOpen('outlook', true), { outlook: true, audit: false, routing: false, mirror: false, matches: false, removals: false });
  // All classes: every fold is drawn closed, so nothing is open, whatever the teacher opened on another tab.
  for (const focus of ['sync', 'differences', 'routes', 'outlook', 'gradebook']) {
    assert.deepEqual(Object.values(teamsToolsOpen(focus, false)), [false, false, false, false, false, false], `${focus}, all classes: no tool is mounted inside a closed fold`);
  }
  const card = executableSource(readFileSync(new URL('../../src/components/teacher/TeamsSyncClassCard.jsx', import.meta.url), 'utf8'));
  assert.match(card, /const open = teamsToolsOpen\(focus, focusOpen\);\s*setAsked\(open\);\s*setOutlookOpen\(open\.outlook\);\s*setAuditOpen\(open\.audit\);\s*setRoutingOpen\(open\.routing\);\s*setMirrorOpen\(open\.mirror\);/);
});

// 14. Home's TEAMS card opened on the top bar's class, not on the class it counted.
test('re-review 14: Home\'s TEAMS card opens on the class it counts, or on all classes when it counts several', async () => {
  const { buildHomeJobs, teamsCardTarget } = await import('../../src/platform/teacher/nextView/homeModel.js');
  const { readTeamsSyncStates } = await import('../../src/components/teacher/next/useTeamsSyncStates.js');
  const synced = '2026-12-08T09:00:00.000Z';
  const states = {
    c3: linked({ at: synced, status: 'done', exceptionCount: 0 }).state,
    c5: linked({ at: synced, status: 'done', exceptionCount: 2 }).state,
    c8: linked({ at: synced, status: 'done', exceptionCount: 0 }, { targetsPublishedAt: '2026-12-08T13:30:00.000Z' }).state,
  };
  const read = async ({ classId }) => { if (!states[classId]) throw new Error('unreadable'); return states[classId]; };
  const cardFor = async (classIds) => {
    const results = await readTeamsSyncStates(classIds, read);
    const teams = teamsHomeSummary({ status: 'ready', results, now: NOW });
    return buildHomeJobs({ day: { inSession: [], next: null }, needsYou: [], questions: { status: 'ready', count: 0 }, teams }).find((job) => job.id === 'teams');
  };
  // One class needs the teacher: TEAMS opens on that class, whatever the top bar holds.
  const one = await cardFor(['c3', 'c5']);
  assert.equal(one.count, 1);
  assert.deepEqual(one.target, { tab: 'gradeTransfer', classId: 'c5' });
  // Several: all classes, so every one of them is on the screen.
  const several = await cardFor(['c3', 'c5', 'c8', 'c9']);
  assert.equal(several.count, 2);
  assert.deepEqual(several.target, { tab: 'gradeTransfer', allClasses: true });
  // None: the tab, as before.
  assert.deepEqual((await cardFor(['c3'])).target, { tab: 'gradeTransfer' });
  assert.deepEqual(teamsCardTarget(undefined), { tab: 'gradeTransfer' });
  // The screen opens the tab ON that class: the workspace is told the class, not left to read the one of its last draw.
  const home = executableSource(readFileSync(new URL('../../src/components/teacher/next/NewTeacherHome.jsx', import.meta.url), 'utf8'));
  assert.match(home, /target\.allClasses \? \{ classId: null, classPeriod: null \} : null;\s*onOpenTab\(target\.tab, onClass, target\.view \|\| null\);/);
});
