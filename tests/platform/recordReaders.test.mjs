// THE COUNT OF RECORDS THAT NAME SOMEONE OTHER THAN THE STUDENT'S CURRENT
// TEACHER (scripts/report-record-readers.mjs, scripts/lib/recordReaders.mjs).
//
// On a made-up database that throws on anything but the reads the count
// makes. The same count against a real Firestore, before and after the
// server's own rewrite: tests/integration/accessMoves.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { RECORDS_WITH_READERS, STATES, countRecordReaders, reportLines, sizesOf, stateOf } from '../../scripts/lib/recordReaders.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OLD = 'old.teacher@example.test';
const NEW = 'new.teacher@example.test';

/** A database of `path -> data` that can only be read, a page at a time. */
const readOnlyDb = (documents) => {
  const asked = [];
  const only = (name, members) => new Proxy(members, {
    get(target, member) {
      if (typeof member === 'symbol' || member === 'then') return undefined;
      if (Object.hasOwn(target, member)) return target[member];
      throw new Error(`The count reached for ${name}.${String(member)}: it may only read.`);
    },
    set() { throw new Error(`The count assigned to ${name}.`); },
  });
  const refOf = (where) => {
    const parts = where.split('/');
    const collection = parts.slice(0, -1);
    return only('reference', { parent: only('collection', { id: collection.at(-1), parent: collection.length > 1 ? refOf(collection.slice(0, -1).join('/')) : null }), id: parts.at(-1), path: where });
  };
  const query = (label, matches, state = {}) => only(label, {
    orderBy: (field) => { assert.equal(field, '__name__'); return query(label, matches, { ...state, ordered: true }); },
    select: (...fields) => query(label, matches, { ...state, fields }),
    limit: (limit) => query(label, matches, { ...state, limit }),
    startAfter: (entry) => query(label, matches, { ...state, after: entry.ref.path }),
    count: () => only('count', { get: async () => ({ data: () => ({ count: Object.keys(documents).filter(matches).length }) }) }),
    get: async () => {
      assert.ok(state.ordered && state.limit && state.fields, `${label} is read in order, a page at a time, and only the fields it needs`);
      const found = Object.keys(documents).filter(matches).sort().filter((where) => !state.after || where > state.after).slice(0, state.limit);
      asked.push({ label, fields: state.fields, count: found.length });
      return { docs: found.map((where) => {
        const data = Object.fromEntries(state.fields.filter((field) => field in documents[where]).map((field) => [field, documents[where][field]]));
        return only('snapshot', { id: where.split('/').at(-1), ref: refOf(where), data: () => data, get: (field) => { assert.ok(state.fields.includes(field), field); return data[field]; } });
      }) };
    },
  });
  return {
    asked,
    db: only('db', {
      collection: (name) => query(name, (where) => where.split('/').length === 2 && where.startsWith(`${name}/`)),
      collectionGroup: (name) => query(name, (where) => where.split('/').at(-2) === name),
    }),
  };
};

const WORLD = {
  'classes/c-new': { teacherOfRecord: NEW, name: 'Period 1' },
  'grades/s-moved': { classId: 'c-new', assignedTeacherEmail: OLD, firstName: 'Ada' },
  'grades/s-settled': { classId: 'c-new' },
  'grades/s-no-class': { assignedTeacherEmail: NEW },
  'grades/s-nobody': {},
  'grades/s-combined': { classId: 'c-new', mergedInto: 's-moved' },
  // Under the roster row.
  'grades/s-moved/evidenceEvents/e1': { authorizedTeacherEmails: [OLD], answer: 'x' },
  'grades/s-moved/evidenceEvents/e2': { authorizedTeacherEmails: [OLD, NEW] },
  'grades/s-moved/evidenceEvents/e3': { authorizedTeacherEmails: [NEW] },
  'grades/s-settled/evidenceEvents/e1': { authorizedTeacherEmails: [NEW] },
  'grades/s-combined/evidenceEvents/e1': { authorizedTeacherEmails: [NEW] },
  'grades/s-gone/evidenceEvents/e1': { authorizedTeacherEmails: [OLD] },
  'elsewhere/s-moved/evidenceEvents/e9': { authorizedTeacherEmails: [OLD] },
  // By a field.
  'latePassUses/u1': { studentId: 's-no-class', authorizedTeacherEmails: [NEW] },
  'latePassUses/u2': { studentId: 's-nobody', authorizedTeacherEmails: [OLD] },
  'latePassUses/u3': { studentId: 's-nobody', authorizedTeacherEmails: [] },
  'latePassUses/u4': { studentId: 's-settled' },
  'latePassUses/u5': { authorizedTeacherEmails: [OLD] },
  // Addressed to one teacher.
  'askTeacherQuestions/q1': { studentId: 's-moved', teacherEmail: OLD, status: 'answered', text: 'x' },
  'askTeacherQuestions/q2': { studentId: 's-settled', teacherEmail: NEW },
  'askTeacherQuestions/q3': { studentId: 's-nobody', teacherEmail: null },
  'askTeacherQuestions/q4': { studentId: 's-gone', teacherEmail: OLD },
  // One a student.
  'studentCcmrPlans/s-moved': { authorizedTeacherEmails: [NEW] },
  'studentCcmrPlans/s-settled': { authorizedTeacherEmails: [] },
};

test('every record is counted once, by what its list should be from the roster now', async () => {
  for (const pageSize of [1, 2, 500]) {
    const { db } = readOnlyDb(WORLD);
    // eslint-disable-next-line no-await-in-loop
    const report = await countRecordReaders(db, { pageSize });
    assert.deepEqual(report.collections.evidenceEvents, { scanned: 7, right: 2, toChange: 2, toEmpty: 1, noList: 0, noRosterRow: 1, unreadable: 1 }, `pages of ${pageSize}`);
    assert.deepEqual(report.collections.latePassUses, { scanned: 5, right: 2, toChange: 0, toEmpty: 1, noList: 1, noRosterRow: 0, unreadable: 1 });
    assert.deepEqual(report.collections.studentCcmrPlans, { scanned: 2, right: 1, toChange: 1, toEmpty: 0, noList: 0, noRosterRow: 0, unreadable: 0 });
    assert.deepEqual(report.collections.askTeacherQuestions, { scanned: 4, right: 2, toChange: 1, toEmpty: 0, noList: 0, noRosterRow: 1, unreadable: 0 });
    Object.values(report.collections).forEach((counts) => assert.equal(Object.keys(STATES).reduce((sum, state) => sum + counts[state], 0), counts.scanned));
    assert.equal(report.students, 5);
    // Moved, nobody's, and the combined account (its list names its old class's teacher). The settled one's lists are short or missing, not another's.
    assert.equal(report.readByAnother, 3);
    assert.equal(report.toRewrite, 4);
  }
});

test('one address out of place is enough: a wider list, another order, a different letter case', () => {
  const state = (stored, right = [NEW]) => stateOf({ studentId: 's', stored, right });
  assert.equal(state([NEW]), 'right');
  assert.equal(state([NEW, OLD]), 'toChange');
  // The rules compare exactly, so an address in capitals lets nobody read.
  assert.equal(state([NEW.toUpperCase()]), 'toChange');
  assert.equal(state([OLD], []), 'toEmpty');
  assert.equal(state([], []), 'right');
  assert.equal(state(undefined), 'noList');
  assert.equal(stateOf({ studentId: 's', stored: [OLD], right: undefined }), 'noRosterRow');
  assert.equal(stateOf({ studentId: '', stored: [OLD], right: [NEW] }), 'unreadable');
});

test('it reads only whose a record is and its list, and prints numbers: no student, teacher, class or record', async () => {
  const { db, asked } = readOnlyDb(WORLD);
  const text = reportLines(await countRecordReaders(db)).join('\n');
  assert.deepEqual([...new Set(asked.flatMap((read) => read.fields))].sort(), ['assignedTeacherEmail', 'authorizedTeacherEmails', 'classId', 'mergedInto', 'studentId', 'teacherEmail', 'teacherOfRecord']);
  // Of each kind of record, only that: never a balance, a reward's name or a word of a note.
  RECORDS_WITH_READERS.forEach((spec) => {
    const wanted = [...(spec.student === 'in a field' ? ['studentId'] : []), spec.reader || 'authorizedTeacherEmails'].sort();
    const reads = asked.filter((read) => read.label === spec.name);
    assert.ok(reads.length, spec.name);
    reads.forEach((read) => assert.deepEqual([...read.fields].sort(), wanted, spec.name));
  });
  assert.doesNotMatch(text, /@|s-moved|s-gone|c-new|Ada|Period/);
  assert.match(text, /Students with a record that names someone who does not teach them now: 3\./);
  const sizes = await sizesOf(readOnlyDb(WORLD).db);
  assert.equal(sizes.evidenceEvents, 7);
  assert.equal(sizes.grades, 5);
});

test('it looks at every collection the database rules open by the list, and no other, and the one they open by an address', () => {
  for (const file of ['firestore.rules', 'firestore.rules.district-draft']) {
    const opened = new Set();
    let block = null;
    readFileSync(path.join(repoRoot, file), 'utf8').split('\n').forEach((line) => {
      const code = line.replace(/\/\/.*$/, '');
      const match = code.match(/match \/(\w+)\/\{/);
      if (match) block = match[1];
      if (/authorizedTeacher\(\)/.test(code) && !/function authorizedTeacher/.test(code)) opened.add(block);
    });
    assert.deepEqual([...opened].sort(), RECORDS_WITH_READERS.filter((spec) => !spec.reader).map((spec) => spec.name).sort(), file);
    // teacherQuestionTeacher(): the teacher a question is addressed to.
    const rules = readFileSync(path.join(repoRoot, file), 'utf8');
    RECORDS_WITH_READERS.filter((spec) => spec.reader).forEach((spec) => {
      const block = rules.slice(rules.indexOf(`match /${spec.name}/{`));
      assert.match(block.slice(0, block.indexOf('allow create')), /allow read:[^;]*teacherQuestionTeacher\(\)/, file);
      assert.match(rules, new RegExp(`function teacherQuestionTeacher\\(\\) \\{\\s*return \\(+teacher\\(\\)[^;]*resource\\.data\\.${spec.reader} == verifiedEmail\\(\\)`), file);
    });
  }
});

const run = (args) => spawnSync(process.execPath, ['scripts/report-record-readers.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME } });

test('the command: the project typed twice, no --execute, and nothing opened for a demo project without an emulator', () => {
  const typed = ['--project', 'demo-readers', '--confirm-project', 'demo-readers'];
  const refused = [[], ['--project', 'demo-readers'], ['--project', 'demo-readers', '--confirm-project', 'demo-other'], [...typed, '--execute'], [...typed, '--page-size', '0'], [...typed, '--page-size', '5000']];
  refused.forEach((args) => {
    const result = run(args);
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, /Nothing was read or written/);
  });
  assert.match(run(['--help']).stdout, /It only reads\./);
  const closed = run(typed);
  assert.notEqual(closed.status, 0);
  assert.match(`${closed.stdout}${closed.stderr}`, /nothing was opened/i);
});
