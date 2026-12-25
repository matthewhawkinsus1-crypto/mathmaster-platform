// Grade Export's "Automatic TEAMS sync" panel (#612). The words and checks
// are the pure model (teamsSyncPanelModel.js), tested directly. The screen is
// .jsx, which node cannot render, so its wiring is pinned by region: it loads
// only when opened (and then each class once, including one added later),
// sends only after the export history loaded, and sends
// what an export of this marking period would.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  describeTeamsSyncState,
  formatTeamsSections,
  groupTeamsExceptions,
  parseTeamsSectionsDraft,
  publishResultMessage,
  relativeTime,
} from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { TEAMS_EXCEPTION } from '../../functions/shared/teamsSyncEngine.mjs';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

const NOW = Date.parse('2026-11-27T15:00:00Z');
const minutesAgo = (minutes) => new Date(NOW - minutes * 60000).toISOString();

test('a teacher types one TEAMS section, or both sections of an inclusion class', () => {
  assert.deepEqual(parseTeamsSectionsDraft('15001/05').sections, [{ sectionRef: '15001/05', label: '' }]);
  assert.deepEqual(parseTeamsSectionsDraft(' 15001/05 , 15001/55 ').sections.map((entry) => entry.sectionRef), ['15001/05', '15001/55']);
  assert.deepEqual(parseTeamsSectionsDraft('15001/05\n15001/55').sections.length, 2);
  assert.deepEqual(parseTeamsSectionsDraft('').sections, [], 'empty unlinks');
  assert.match(parseTeamsSectionsDraft('15001/05, 15001/05').error, /twice/);
  assert.match(parseTeamsSectionsDraft('15001/05; 1; 2; 3').error, /at most 3/);
  assert.match(parseTeamsSectionsDraft('period 5!').error, /TEAMS section/);
  assert.equal(formatTeamsSections([{ sectionRef: '15001/05' }, { sectionRef: '15001/55' }]), '15001/05, 15001/55');
});

test('each class says plainly where its sync stands', () => {
  const linked = { sections: [{ sectionRef: '15001/05' }, { sectionRef: '15001/55' }] };
  const said = (state) => describeTeamsSyncState(state, { now: NOW });
  assert.equal(said(null).headline, 'Checking…');
  assert.equal(said({ sections: [] }).headline, 'Not linked to TEAMS');
  assert.equal(said(linked).headline, 'Linked, nothing sent yet');
  assert.match(said(linked).details[0], /15001\/05 and 15001\/55: each student's grade goes to the section TEAMS lists them in/);
  const sent = { ...linked, targetCount: 12, targetsPublishedAt: minutesAgo(5) };
  assert.equal(said(sent).headline, 'Waiting for TEAMS');
  assert.match(said(sent).details[1], /12 lesson sections in the sync, last changed 5 min ago/);
  assert.match(said(sent).details[2], /automatically every 30 minutes from 6 am to 10 pm\.$/);
  assert.match(said({ ...sent, targetsCheckedBy: 'schedule', targetsCheckedAt: minutesAgo(12) }).details[2], /automatically every 30 minutes .*; last checked 12 min ago\./);
  assert.match(said(linked).details.at(-1), /No grades sent to the sync yet\. MathMaster sends current grades automatically .*, or press Send now\./);
  assert.equal(said({ ...sent, batchLeasedUntil: new Date(NOW + 60000).toISOString() }).headline, 'Syncing in a TEAMS tab now');
  const done = { ...sent, lastStep: { at: minutesAgo(90), status: 'done', exceptionCount: 0, unreadSections: [] } };
  assert.deepEqual([said(done).tone, said(done).headline], ['success', 'Last sync 2 hours ago: TEAMS matches MathMaster']);
  assert.equal(said({ ...done, lastStep: { ...done.lastStep, exceptionCount: 3 } }).headline, 'Last sync 2 hours ago: 3 need your decision');
  assert.equal(said({ ...done, lastStep: { ...done.lastStep, status: 'work' } }).headline, 'Last sync 2 hours ago: not finished');
  const unread = said({ ...done, lastStep: { ...done.lastStep, unreadSections: ['15001/55'] } });
  assert.equal(unread.tone, 'warning');
  assert.match(unread.details.at(-1), /15001\/55 could not be read .* nothing in this class was written/);
  assert.equal(relativeTime(minutesAgo(60 * 50), NOW), '2 days ago');
});

test('what needs a decision is grouped and names the student, lesson and TEAMS section', () => {
  const names = { 'u-ada': 'Ada Lovelace', 'u-ben': 'Ben Ortiz' };
  const groups = groupTeamsExceptions([
    { code: TEAMS_EXCEPTION.MANUAL_GRADE_DIFFERS, studentId: 'u-ben', sisStudentId: '1500102', lesson: 'Nth Roots - Warm-Up', sectionRef: '15001/05', teams: 75, mathmaster: 80 },
    { code: TEAMS_EXCEPTION.TEACHER_OVERRIDE, studentId: 'u-ada', sisStudentId: '1500101', lesson: 'Nth Roots - Classwork', sectionRef: '15001/05', teams: 95, mathmaster: 72 },
    { code: TEAMS_EXCEPTION.ENROLLED_IN_SEVERAL, studentId: 'u-ada', sisStudentId: '1500101', lesson: 'Nth Roots - DOL', sectionRef: null },
    { code: TEAMS_EXCEPTION.AMBIGUOUS_COLUMN, lesson: 'Review', sectionRef: '15001/55', message: 'More than one TEAMS assignment has this name.' },
    { code: 'SOMETHING_NEW', message: 'A future case.' },
  ], (row) => names[row.studentId] || row.sisStudentId);
  assert.deepEqual(groups.map((group) => group.title), [
    'Grades changed in TEAMS after MathMaster sent them',
    'Grades already in TEAMS that differ from MathMaster',
    'Students not on exactly one of this class\'s TEAMS sections',
    'TEAMS assignments to check',
    'Other',
  ]);
  assert.deepEqual(groups[0].items[0], { code: TEAMS_EXCEPTION.TEACHER_OVERRIDE, who: 'Ada Lovelace', where: 'Nth Roots - Classwork · TEAMS 15001/05', values: 'TEAMS 95 · MathMaster 72', message: '' });
  assert.equal(groups[3].items[0].who, '', 'a column problem names no student');
  assert.equal(groups[4].items[0].message, 'A future case.', 'an unknown code is still shown');
});

test('every exception the engine raises has its own heading, and the #Count hold is shown as waiting', () => {
  // A code renamed in the engine would otherwise fall to "Other" without a
  // failing test (#617 replaced PROVISIONAL_SCORE_WILL_COUNT with the hold).
  for (const code of Object.values(TEAMS_EXCEPTION)) {
    const [group] = groupTeamsExceptions([{ code }]);
    assert.notEqual(group.title, 'Other', `${code} has a heading`);
  }
  const [held] = groupTeamsExceptions([
    { code: TEAMS_EXCEPTION.COUNT_HELD_FOR_FINAL_GRADE, studentId: 'u-ada', sisStudentId: '1500101', lesson: 'Nth Roots - DOL', sectionRef: '15001/05', message: 'This student has no final grade yet.' },
  ], () => 'Ada Lovelace');
  assert.equal(held.title, '#Count waiting for a final grade');
  assert.deepEqual(held.items[0], { code: TEAMS_EXCEPTION.COUNT_HELD_FOR_FINAL_GRADE, who: 'Ada Lovelace', where: 'Nth Roots - DOL · TEAMS 15001/05', values: '', message: 'This student has no final grade yet.' });
});

test('sending grades reports what the server kept and what it left out', () => {
  assert.deepEqual(publishResultMessage({ published: 4, droppedRows: 0 }, 'Algebra I - 5'), {
    tone: 'success', text: 'Sent 4 lesson sections for Algebra I - 5 to the sync. The MathMaster extension in your TEAMS tab applies them on its next run.',
  });
  const partial = publishResultMessage({ published: 1, droppedRows: 2 }, 'Algebra I - 5');
  assert.equal(partial.tone, 'warning');
  assert.match(partial.text, /2 grades were left out because the student is not in this class under that district ID/);
  // Review of #690 (2), finding 8: passes not given 100 because the class's record is full.
  const full = publishResultMessage({ published: 3, droppedRows: 0, practicePasses: { recordFull: 2 } }, 'Algebra I - 5');
  assert.equal(full.tone, 'warning');
  assert.match(full.text, /2 Practice Passes were not given 100 in TEAMS: this class's record of Practice Pass grades is full/);
  assert.equal(publishResultMessage({ published: 3, practicePasses: { recordFull: 0 } }, 'A').tone, 'success');
  // The card shows the server's answer through it, the whole result passed on.
  assert.match(executableSource(componentSource('src/components/teacher/TeamsSyncClassCard.jsx')), /setNotice\(publishResultMessage\(result, /);
});

const center = () => componentSource('src/components/teacher/GradeTransferCenter.jsx');
const panel = () => componentSource('src/components/teacher/TeamsSyncPanel.jsx');
// One class of the panel: its own state, saves and lists.
const classCard = () => componentSource('src/components/teacher/TeamsSyncClassCard.jsx');

test('Grade Export shows the panel and builds targets exactly as an export of this marking period would', () => {
  const source = executableSource(center());
  const rendered = region(source, '<TeamsSyncPanel', '/>', 'the panel element');
  assert.match(rendered, /classes=\{syncClasses\}/);
  assert.match(rendered, /buildTargets=\{buildSyncTargets\}/);
  assert.match(rendered, /ready=\{stateLoaded && recordsRead\}/, 'nothing is sent before the export history loads, and the students\' grades are read');
  const build = region(source, 'const buildSyncTargets = useCallback((classId) => buildTeamsSyncTargets({', '});', 'buildSyncTargets');
  for (const input of ['students: projectedStudents', 'snapshots', 'practicePasses', 'resolveStudentFinalDeadline', 'teacherEmail', 'isRootAdmin']) {
    assert.ok(build.includes(input), `targets use the export's ${input}`);
  }
  assert.match(build, /includeAssignment: \(assignment\) => resolveAssignmentGradingPeriod\(assignment, gradingPeriodSettings \|\| \{\}\)\.isCurrent/);
  assert.match(region(source, 'const syncClasses =', ';', 'syncClasses'), /authorizedClasses\.filter/, 'only classes this teacher may export');
});

test('what the panel shows is built once for a class from the list Grade Export already made, with the same inputs as what is sent', () => {
  const source = executableSource(center());
  assert.match(region(source, '<TeamsSyncPanel', '/>', 'the panel element'), /targetsFor=\{shownTargetsFor\}/);
  const shown = region(source, 'const shownTargetsFor = useCallback((classId) => {', '}, [shownTargets]);', 'shownTargetsFor');
  // Kept for the class until the list is built again: not built on every draw.
  assert.match(shown, /if \(!shownTargets\.has\(classId\)\) \{/);
  assert.match(shown, /return shownTargets\.get\(classId\);/);
  assert.match(source, /const shownTargets = useMemo\(\(\) => new Map\(\), \[units, listBuilt, gradingPeriodSettings\]\);/, 'emptied when the list is built again, so a changed grade is counted without a Refresh');
  // The same builder and the same inputs as what "Send now" sends.
  const sent = region(source, 'const buildSyncTargets = useCallback((classId) => buildTeamsSyncTargets({', '}), [', 'buildSyncTargets');
  const inputs = (text) => [...text.matchAll(/^\s{4,8}([A-Za-z]+(?::[^\n]+)?),$/gm)].map((match) => match[1].trim()).filter((line) => !/^(now|currentUnits)\b/.test(line)).sort();
  const built = region(shown, 'buildTeamsSyncTargets({', '}) : buildSyncTargets(classId)', 'the shown targets');
  assert.deepEqual(inputs(built), inputs(sent), 'what is shown is built from exactly what is sent');
  assert.ok(inputs(sent).length >= 10 && inputs(sent).some((line) => line.startsWith('includeAssignment:')), 'and the comparison saw every input, the marking-period rule too');
  assert.match(built, /now: projectedAt,\s*currentUnits: units,/, 'from the list already built, judged at the moment it was');
  // Until a list has been built, it falls back to the exact builder.
  assert.match(shown, /listBuilt \? buildTeamsSyncTargets\(\{[\s\S]*\}\) : buildSyncTargets\(classId\)/);
  // A class whose targets come out the same keeps its array: its lists are not drawn again.
  assert.match(shown, /const kept = before && sameTransferValue\(before, built\) \? before : built;/);
});

test('the panel loads only when opened, validates sections first, and sends only when linked and ready', () => {
  const source = executableSource(panel());
  const toggle = region(source, 'const onToggle = (event) => {', '};', 'onToggle');
  assert.match(toggle, /if \(!event\.currentTarget\.open \|\| opened\) return;/);
  assert.match(toggle, /setOpened\(true\)/);
  // The panel's own disclosure (the new teacher view's "How this works" is another, above it in the file).
  assert.match(region(source, '<details className="tw-disclosure" data-teams-sync-panel', '>', 'the disclosure'), /onToggle=\{onToggle\}/);
  assert.doesNotMatch(source, /getTeamsSyncState|useEffect/, 'the panel itself reads nothing: each class reads its own');
  // Every class is its own card, told whether the panel has been opened.
  const cardElement = region(source, '<TeamsSyncClassCard', '/>', 'a class card');
  // One card a class, kept across the new teacher view's tabs.
  assert.match(cardElement, /key=\{entry\.classId\}/);
  // Told whether the panel has been opened; a tab of the new view has no fold to open, so it reads at once.
  assert.match(cardElement, /opened=\{opened \|\| Boolean\(focus\)\}/);
  assert.match(cardElement, /ready=\{ready\}/);

  const card = executableSource(classCard());
  // The one read: nothing until the panel is open, then once for this class.
  // A class that joins the list later is a new card, so it reads when it appears.
  const effect = region(card, 'const requested = useRef(false);', '}, [opened, load]);', 'the load effect');
  assert.match(effect, /if \(!opened \|\| requested\.current\) return;\s*requested\.current = true;\s*load\(\);/);
  // One place reads the class: the server's answer, or (the new teacher view's tabs only) the visit's kept one.
  assert.equal(card.match(/await \(focus \? getTeamsSyncStateForVisit : getTeamsSyncState\)\(\{ classId \}\)/g).length, 1, 'one place reads the class');
  assert.equal(card.match(/getTeamsSyncState(ForVisit)?\)?\(/g).length, 1);
  const save = region(card, 'const saveSections = async () => {', 'const sendGrades', 'saveSections');
  assert.ok(save.indexOf('parseTeamsSectionsDraft(') < save.indexOf('setTeamsSyncSections('), 'checked before it is sent');
  assert.match(save, /if \(!parsed\.ok\) \{[\s\S]*return;/);
  assert.match(region(card, 'const sendGrades = async () => {', 'const changeRemovals', 'sendGrades'), /publishTeamsSyncTargets\(\{ classId, targets: buildTargets\(classId\) \}\)/, '"Send now" sends targets projected at the click, not the ones on screen');
  const sendButton = region(card, 'disabled={!linked', '\n', 'the send button');
  assert.match(sendButton, /!ready/);
  assert.match(sendButton, /isWorking/);
});

test('one class\'s typing, choices and saves draw that class and no other', () => {
  const source = executableSource(panel());
  // Nothing about a single class is kept by the panel.
  assert.deepEqual([...source.matchAll(/useState\(/g)].length, 1, 'the panel keeps only whether it has been opened');
  assert.match(source, /export default memo\(TeamsSyncPanel\);/, 'and is drawn again only when one of its own props changes');
  const card = executableSource(classCard());
  assert.match(card, /export default memo\(TeamsSyncClassCard\);/);
  for (const own of ['const [server, setServer]', 'const [pending, setPending]', 'const [draft, setDraft]', 'const [notice, setNotice]', 'const [ticked, setTicked]']) {
    assert.ok(card.includes(own), `each class keeps its own ${own}`);
  }
  // The class's lessons are asked for only while one of its two lists is open.
  assert.match(card, /const targets = matchOpen \|\| removalOpen \? targetsFor\(classId\) \|\| \[\] : null;/);
  assert.equal(card.match(/buildTargets\(/g).length, 1, 'the exact builder runs only for "Send now"');
});

// ------------------------------------------------------------------ Remove from TEAMS (the owner, 2026-11-27)

test('Remove from TEAMS: each removed lesson says where it stands in each TEAMS section, and what to confirm', async () => {
  const { describeTeamsRemovals, removableTeamsTargets, removalConfirmationMatches } = await import('../../src/platform/gradeTransfer/teamsSyncPanelModel.js');
  const targets = [
    { key: 'c__nth__classwork', name: 'Nth Roots - Classwork' },
    { key: 'c__nth__dol', name: 'Nth Roots - DOL' },
    { key: 'c__radicals__warmup', name: 'Radicals - Warm-Up' },
  ];
  const state = {
    removals: {
      c__nth__classwork: { requestedAt: '2026-11-18T10:00:00Z' },
      c__nth__dol: { requestedAt: '2026-11-18T10:00:00Z', confirmedGradeCount: 2 },
      c__radicals__warmup: { requestedAt: '2026-11-18T13:00:00Z' },
    },
    lastStep: {
      at: '2026-11-18T12:00:00Z',
      removals: [
        { targetKey: 'c__nth__classwork', sectionRef: '15001/05', state: 'confirm', gradeCount: 20 },
        { targetKey: 'c__nth__classwork', sectionRef: '15001/55', state: 'confirm', gradeCount: 4 },
        { targetKey: 'c__nth__dol', sectionRef: '15001/05', state: 'removed', gradeCount: 2 },
        { targetKey: 'c__nth__dol', sectionRef: '15001/55', state: 'left' },
      ],
    },
  };
  const [classwork, dol, warmup] = describeTeamsRemovals(state, targets);
  assert.equal(classwork.lesson, 'Nth Roots - Classwork');
  assert.deepEqual(classwork.lines.map((line) => [line.sectionRef, line.state, line.tone]), [['15001/05', 'confirm', 'warning'], ['15001/55', 'confirm', 'warning']]);
  assert.equal(classwork.confirmCount, 20, 'the confirmation covers the largest section');
  assert.equal(classwork.totalGrades, 24);
  assert.equal(classwork.done, false);
  assert.equal(dol.done, true);
  assert.match(dol.lines[1].text, /left there/);
  assert.deepEqual(warmup.lines.map((line) => line.state), ['waiting'], 'asked after the last sync: not seen yet');
  const [timed] = describeTeamsRemovals({
    removals: { c__nth__dol: { requestedAt: '2026-11-18T10:00:00Z' } },
    lastStep: { at: '2026-11-18T12:00:00Z', removals: [{ targetKey: 'c__nth__dol', sectionRef: '15001/05', state: 'awaitingTeacher', gradeCount: 0 }] },
  }, targets);
  assert.equal(timed.lines[0].tone, 'warning');
  assert.match(timed.lines[0].text, /automatic sync does not remove[\s\S]*Run now in the MathMaster extension/);
  assert.deepEqual(removableTeamsTargets(state, [...targets, { key: 'c__x__practice', name: 'X - Practice' }]).map((item) => item.key), ['c__x__practice']);
  assert.equal(removalConfirmationMatches('20', 20), true);
  assert.equal(removalConfirmationMatches(' 20 ', 20), true);
  assert.equal(removalConfirmationMatches('2', 20), false);
  assert.equal(removalConfirmationMatches('', 0), false);
});

test('a removed lesson\'s grades are confirmed only with the typed count, and it can be sent again', () => {
  // Removing itself (tick, one question, one request) is teamsSyncRemovalBatch.test.mjs.
  const list = executableSource(componentSource('src/components/teacher/TeamsRemovalList.jsx'));
  assert.match(list, /disabled=\{item\.pending \|\| !removalConfirmationMatches\(typed, item\.confirmCount\)\}[\s\S]*?onClick=\{\(\) => onConfirm\(lesson, item\.confirmCount\)\}/);
  assert.match(list, /onClick=\{\(\) => onRestore\(lesson\)\}/);
  const card = executableSource(classCard());
  const change = region(card, 'const changeRemovals = useCallback((change) => {', '}, [classId, inTurn, read]);', 'changeRemovals');
  assert.match(change, /await setTeamsSyncRemoval\(\{ classId, targetKey: op\.targetKey, action: 'confirm', confirmGradeCount: op\.confirmGradeCount \}\)/);
  assert.match(card, /const confirmLesson = useCallback\(\(item, confirmGradeCount\) => changeRemovals\(\{ kind: 'confirm', items: \[item\], confirmGradeCount \}\), \[changeRemovals\]\);/);
  assert.match(card, /const restoreLesson = useCallback\(\(item\) => changeRemovals\(\{ kind: 'restore', items: \[item\] \}\), \[changeRemovals\]\);/);
});

test('a class waiting for its matches says so, and how to unblock it', () => {
  const state = {
    sections: [{ sectionRef: '15041/02' }], targetCount: 30, targetsPublishedAt: minutesAgo(5),
    lastStep: { at: minutesAgo(2), status: 'needsMatching', unknownColumns: 20, exceptionCount: 0, unreadSections: [] },
  };
  const status = describeTeamsSyncState(state, { now: NOW });
  assert.equal(status.headline, 'Match lessons to your TEAMS assignments first');
  assert.equal(status.tone, 'warning');
  assert.match(status.details.at(-1), /TEAMS already has 20 assignments the sync did not make/);
  assert.match(status.details.at(-1), /Match lessons to assignments already in TEAMS/);
});

test('the TEAMS gradebook opens in its own chunk, only when opened, and a choice reloads the class', () => {
  const card = executableSource(classCard());
  assert.match(card, /const TeamsGradebookMirror = lazy\(\(\) => import\('\.\/TeamsGradebookMirror\.jsx'\)\);/, 'not in the panel\'s own chunk');
  const mirror = region(card, 'data-teams-sync-mirror', 'data-teams-sync-matches', 'the gradebook section');
  assert.match(mirror, /\{mirrorOpen && \(\s*<Suspense/);
  assert.match(mirror, /onSaved=\{load\}/);
  // The mirror never writes to TEAMS or starts a sync: it reads, and saves a choice.
  const screen = executableSource(componentSource('src/components/teacher/TeamsGradebookMirror.jsx'));
  assert.match(screen, /setTeamsSyncSelection\(\{ classId, \.\.\.next \}\)/);
  assert.doesNotMatch(screen, /teamsSyncStep|previewTeamsSync|publishTeamsSyncTargets/);
});

test('the extension never says the class matches after a sync of chosen lessons', () => {
  const source = executableSource(readFileSync(new URL('../../extensions/teams-sync/panel.js', import.meta.url), 'utf8'));
  const headline = region(source, 'const doneHeadline = (response) => {', 'const showResult', 'the headline');
  assert.match(headline, /if \(response\.chosen === undefined \|\| response\.chosen === null\) return 'Sync finished: TEAMS matches MathMaster for this class\.';/);
  assert.match(source, /done: doneHeadline\(response\),/);
});

test('matching is built only when opened, saves every lesson section, and waits for every section to be read and each assignment to be used once', () => {
  const card = executableSource(classCard());
  const matching = region(card, 'data-teams-sync-matches', 'data-teams-sync-removals', 'the matching section');
  // Built from the class's own targets and what the server kept, only while open.
  assert.match(matching, /\{matchOpen && \(\s*<TeamsMatchList/);
  for (const given of ['targets={targets}', 'sections={state.sections}', 'teamsColumns={state.teamsColumns}', 'matches={state.matches}', 'columnMap={state.columnMap}', 'reviewed={Boolean(state.matchesReviewedAt)}', 'onSave={saveMatches}']) {
    assert.ok(matching.includes(given), `the list is given ${given}`);
  }
  const list = executableSource(componentSource('src/components/teacher/TeamsMatchList.jsx'));
  assert.match(list, /const table = useMemo\(\s*\(\) => teamsMatchTable\(\{ targets: targets \|\| \[\], sections, teamsColumns, matches, columnMap, reviewed \}\),\s*\[targets, sections, teamsColumns, matches, columnMap, reviewed\],\s*\);/, 'built once, and again only when one of these changes: not on every choice');
  // Save is not offered until every linked section was read and no assignment is chosen twice.
  assert.match(list, /disabled=\{saving \|\| unread\.length > 0 \|\| conflicts\.length > 0\}[\s\S]*?onClick=\{save\}/);
  // A lesson the sync already writes is shown, not offered.
  assert.match(list, /\{row\.synced \? \(/);
  // Every lesson section of every section is sent, and the choices are cleared only once the server kept them.
  assert.match(region(list, 'const save = async () => {', '};', 'save'), /const kept = await onSave\(teamsMatchPayload\(table, choices\)\);\s*if \(kept\) setChoices\(\{\}\);/);
  const save = region(card, 'const saveMatches = useCallback(async (matches) => {', '}, [classId, inTurn]);', 'saveMatches');
  assert.match(save, /const saved = await inTurn\(\(\) => setTeamsSyncMatches\(\{ classId, matches \}\)\);/);
  assert.match(save, /setServer\(\(current\) => \(current \? \{ \.\.\.current, matches: saved\.matches \|\| \{\}, matchesReviewedAt: saved\.matchesReviewedAt \|\| current\.matchesReviewedAt \} : current\)\);/, 'the server\'s own answer is what is shown: no second read to wait for');
  assert.match(save, /\} catch \(error\) \{[\s\S]*setNotice\(\{ tone: 'danger'[\s\S]*return false;/, 'a save that failed says so and keeps every choice');
});

test('a choice in one dropdown draws that line and no other', () => {
  const list = executableSource(componentSource('src/components/teacher/TeamsMatchList.jsx'));
  assert.match(list, /const MatchRow = memo\(function MatchRow\(/);
  // One function for every dropdown, for the list's whole life.
  assert.match(region(list, 'const choose = useCallback((event) => {', '}, []);', 'choose'), /setChoices\(\(current\) => \(\{ \.\.\.current, \[matchKey\]: value \}\)\);/);
  const row = region(list, '<MatchRow', '/>', 'a line');
  assert.match(row, /onChoose=\{choose\}/);
  assert.match(row, /columns=\{section\.columns\}/, 'the section\'s own list of TEAMS assignments, the same array for every line');
  assert.doesNotMatch(row, /=\{\(\) =>|=\{\{/, 'no prop is made new on each draw');
});

test('the open gradebook mirror counts a grade changed in MathMaster without a Refresh', () => {
  const mirror = executableSource(readFileSync(new URL('../../src/components/teacher/TeamsGradebookMirror.jsx', import.meta.url), 'utf8'));
  // Its targets are rebuilt when a new reading arrives, and when the builder it is given changes...
  assert.match(mirror, /const targets = useMemo\(\(\) => buildTargets\(classId\) \|\| \[\], \[sections, classId, buildTargets\]\)/);
  // ...and the builder it is given changes each time Grade Export builds its list again,
  const card = executableSource(classCard());
  assert.match(region(card, '<TeamsGradebookMirror', '/>', 'the mirror'), /buildTargets=\{targetsFor\}/);
  const center = executableSource(readFileSync(new URL('../../src/components/teacher/GradeTransferCenter.jsx', import.meta.url), 'utf8'));
  assert.match(center, /const shownTargets = useMemo\(\(\) => new Map\(\), \[units, listBuilt, gradingPeriodSettings\]\);/);
  assert.match(center, /\}, \[shownTargets\]\);/);
  // ...which happens whenever one of the records the targets read changes.
  const input = region(center, 'const projectionInput = useMemo(', 'const { units,', 'the list\'s records');
  for (const record of ['classes', 'assignments', 'projectedStudents', 'snapshots', 'practicePasses', 'resolveStudentFinalDeadline']) {
    assert.match(input.slice(input.lastIndexOf('[')), new RegExp(`\\b${record}\\b`), `${record} builds the list again`);
  }
  // What is sent still changes exactly when its inputs do.
  const build = region(center, 'const buildSyncTargets = useCallback(', ']);', 'the target builder');
  for (const input of ['classes', 'assignments', 'projectedStudents', 'snapshots', 'practicePasses', 'resolveStudentFinalDeadline', 'gradingPeriodSettings']) {
    assert.match(build.slice(build.lastIndexOf('[')), new RegExp(`\\b${input}\\b`), `${input} changes the targets`);
  }
});
