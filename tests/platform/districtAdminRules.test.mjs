// SLICE R OF THE DISTRICT-ADMINISTRATOR PLAN, READ FROM THE RULES TEXT
// (docs/plans/2026-12-17-district-admin-build-plan.md, slice R; the emulator
// cases are tests/rules/districtAdminRules.test.mjs).
//
// Held here, in firestore.rules and the district draft alike (while two files
// exist, a change goes into both):
//   - no condition asks for today's administrator alone any more: every
//     place that let in rootAdmin() lets in, beside it, a district
//     administrator of the record's own district (adminHere), of the parent
//     record's district beneath a record (adminOfParent), or, on the
//     platform's own collections, a platform administrator (platformAdminHere);
//   - each of those is put where it belongs: platformAdminHere only on the
//     platform's collections, adminOfParent only beneath a record and naming
//     that record;
//   - the addresses the rules accept as the platform's are exactly
//     PLATFORM_ADMIN_EMAILS, empty as shipped.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { PLATFORM_ADMIN_EMAILS } from '../../functions/shared/platformRoles.mjs';
import { COLLECTIONS_NOT_STAMPED } from '../../functions/shared/districtTenancy.mjs';

// Whichever rules files exist: two today, one once the draft is promoted into firestore.rules (the rules lane's
// promotion slice). A file is the district one by what it says (it reads the rules' district switch), not by its name,
// so these checks hold unchanged on either side of the promotion.
const FILES = ['firestore.rules', 'firestore.rules.district-draft'].filter((file) => existsSync(new URL(`../../${file}`, import.meta.url)));
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const readsDistrictSwitch = (text) => text.includes('/platformFlags/districtTenancy');
const HELPERS = ['districtAdmin', 'districtAdminOfThisRecord', 'adminHere', 'adminOfParent', 'platformAdmin', 'platformAdminHere'];
const PLATFORM = new Set(Object.entries(COLLECTIONS_NOT_STAMPED).filter(([, scope]) => scope === 'platform').map(([name]) => name));

// A helper's body: from `function NAME(` to the first line that is exactly four spaces and a brace.
const bodyOf = (text, name) => {
  const start = text.indexOf(`    function ${name}(`);
  assert.notEqual(start, -1, `${name}() is defined`);
  const end = text.indexOf('\n    }\n', start);
  return text.slice(start, end + 7);
};
const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');

// Every use of a name as a call outside the helpers' own definitions, with its enclosing top-level block.
const usesOf = (text, call) => {
  const code = withoutComments(text);
  const skip = ['rootAdmin', ...HELPERS].map((name) => {
    const start = code.indexOf(`    function ${name}(`);
    return [start, code.indexOf('\n    }\n', start) + 7];
  });
  const lines = code.split('\n');
  const found = [];
  let at = 0;
  let top = null;
  for (const line of lines) {
    const head = line.match(/^ {4}(?:match (\S+) \{|function (\w+)\()/);
    if (head) top = head[1] ? { match: head[1] } : { fn: head[2] };
    for (const hit of line.matchAll(new RegExp(`\\b${call}\\(`, 'g'))) {
      const pos = at + hit.index;
      if (!skip.some(([from, to]) => pos >= from && pos < to)) found.push({ top, line: line.trim(), after: line.slice(hit.index) });
    }
    at += line.length + 1;
  }
  return found;
};

// Where today's administrator stays alone, on purpose (the rules lane's owner-tied lists, 2026-12-13, held by
// tests/rules/districtListQueries.test.mjs): a browser create naming someone else in a collection listed by its owner
// tie, and a roster row's creator. A district administrator must not inherit them: such a record would show in another
// district's teacher's list, and the record's own district cannot tell.
const ROOT_ALONE_CREATES = ['assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'liveSpotlightRequests',
  'parentContactLogs', 'studentSupportEvents', 'walkthroughSessions'];

test('no condition asks for today\'s administrator alone, except the named creates that must not be inherited', () => {
  FILES.forEach((file) => {
    const text = read(file);
    const alone = usesOf(text, 'rootAdmin');
    const creates = alone.filter(({ top, line }) => top?.match && /^allow create\b/.test(line)).map(({ top }) => top.match.split('/')[1]).sort();
    assert.deepEqual(creates, ROOT_ALONE_CREATES, `${file}: the creates kept for today's administrator alone`);
    const others = alone.filter(({ top, line }) => !(top?.match && /^allow create\b/.test(line)));
    const draft = readsDistrictSwitch(text);
    assert.deepEqual(others.map(({ top }) => top?.fn), draft ? ['rosterCreateNamesOnlyItsCreator'] : [], `${file}: and, in the draft, a roster row's creator`);
    assert.match(bodyOf(text, 'adminHere'), /return rootAdmin\(\) \|\| districtAdminOfThisRecord\(\);/);
    assert.match(bodyOf(text, 'adminOfParent'), /return rootAdmin\(\) \|\| \(districtAdmin\(\) && get\(parentPath\)\.data\.get\('district', ''\) == callerDistrict\(\)\);/);
    assert.match(bodyOf(text, 'platformAdminHere'), /return rootAdmin\(\) \|\| platformAdmin\(\);/);
  });
});

test('every place today\'s administrator was let in now has one of the three, and the counts are pinned', () => {
  // The same in every rules file (while two exist, a change goes into both).
  // adminHere: 59 with an assignment's update, which a teacher makes only for a class they teach; the administrator still may.
  // adminOfParent: 27 with a waiting evidence record's read, which opens where a counted one's does.
  const expected = { adminHere: 59, adminOfParent: 27, platformAdminHere: 5 };
  assert.ok(FILES.includes('firestore.rules'));
  FILES.forEach((file) => {
    const text = read(file);
    const counts = Object.fromEntries(['adminHere', 'adminOfParent', 'platformAdminHere'].map((name) => [name, usesOf(text, name).length]));
    assert.deepEqual(counts, expected, file);
  });
});

test('each is where it belongs: the platform\'s on platform collections, a parent\'s beneath that very record', () => {
  FILES.forEach((file) => {
    const text = read(file);
    usesOf(text, 'platformAdminHere').forEach(({ top }) => {
      assert.ok(top?.match && PLATFORM.has(top.match.split('/')[1]), `${file}: platformAdminHere() only on the platform's collections (found under ${JSON.stringify(top)})`);
    });
    usesOf(text, 'adminHere').forEach(({ top }) => {
      assert.ok(!(top?.match && PLATFORM.has(top.match.split('/')[1])), `${file}: a district administrator is never let in to the platform's collections (${top?.match})`);
    });
    usesOf(text, 'adminOfParent').forEach(({ top, after }) => {
      const parent = after.match(/^adminOfParent\(\/databases\/\$\(database\)\/documents\/([^)]+\))\)/)?.[1];
      assert.ok(parent, `${file}: adminOfParent names a document: ${after}`);
      if (top?.fn) {
        assert.ok(['staffForStudent', 'classMatchesRoster'].includes(top.fn), `${file}: in ${top.fn}`);
        assert.equal(parent, 'grades/$(studentId)');
      } else {
        const [collection, variable] = top.match.split('/').slice(1, 3);
        assert.equal(parent, `${collection}/$(${variable.slice(1, -1)})`, `${file}: beneath ${top.match}, the parent is that record`);
      }
    });
  });
});

test('the rules\' platform addresses are exactly PLATFORM_ADMIN_EMAILS (empty as shipped)', () => {
  FILES.forEach((file) => {
    const body = bodyOf(read(file), 'platformAdmin');
    const list = body.match(/request\.auth\.token\.get\('email', ''\) in (\[[^\]]*\])/)?.[1];
    assert.match(body, /request\.auth\.token\.get\('email_verified', false\) == true/, `${file}: only a verified address`);
    assert.ok(list, `${file}: platformAdmin() reads a written list`);
    assert.deepEqual(JSON.parse(list.replace(/'/g, '"')), [...PLATFORM_ADMIN_EMAILS], file);
    assert.match(body, /get\('role', null\) == null/);
    assert.match(body, /get\('district', null\) == null/);
  });
});

test('a district administrator is refused with no district label, and a staff entry once its time has passed', () => {
  FILES.forEach((file) => {
    const body = bodyOf(read(file), 'districtAdmin');
    assert.match(body, /get\('districtAdmin', false\) == true/);
    assert.match(body, /callerDistrict\(\) != ''/);
    assert.match(body, /request\.time < timestamp\.value\(request\.auth\.token\.districtEntryUntil \* 1000\)/);
    const record = bodyOf(read(file), 'districtAdminOfThisRecord');
    assert.match(record, /resource == null \|\| resource\.data\.get\('district', ''\) == callerDistrict\(\)/);
    assert.match(record, /request\.resource\.data\.get\('district', ''\) == callerDistrict\(\)/);
  });
});
