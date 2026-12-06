// REVIEW ROUND 2 OF #728. The class's TEAMS capabilities (extra credit writes
// above all) are the class's own, set by the owner after a live check in
// TEAMS. A teacher's request never changes them, and an extra credit route is
// refused while the class's writes are off.
//
// The callables run AS WRITTEN (cut from functions/gradingFunctions.js) with
// a small in-memory class document; the pure parts are the real modules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import * as serverModule from '../../functions/shared/teamsSyncServer.mjs';

const SOURCE = readFileSync(new URL('../../functions/gradingFunctions.js', import.meta.url), 'utf8');
const CLASS = 'alg1p1';
const SECTION = '15001/05';

class HttpsError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

// One class document, read and written inside a transaction as Firestore does
// with set(..., { merge: true }) and update().
const fakeDb = (stored) => {
  const doc = { data: stored === undefined ? undefined : structuredClone(stored) };
  const ref = {
    collection: () => ({ doc: () => ({}) }),
  };
  const merge = (target, value) => {
    Object.entries(value).forEach(([key, entry]) => {
      if (entry && typeof entry === 'object' && !Array.isArray(entry) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) merge(target[key], entry);
      else target[key] = structuredClone(entry);
    });
    return target;
  };
  const transaction = {
    get: async () => ({ data: () => (doc.data === undefined ? undefined : structuredClone(doc.data)) }),
    set: (target, value, options) => {
      if (target !== ref) return;
      doc.data = options?.merge ? merge(doc.data || {}, value) : structuredClone(value);
    },
    update: (target, value) => { if (target === ref) Object.assign(doc.data, structuredClone(value)); },
    delete: () => {},
  };
  return {
    doc,
    collection: (name) => { assert.equal(name, 'teamsSyncClasses'); return { doc: () => ref }; },
    runTransaction: async (fn) => fn(transaction),
  };
};

const callable = (name, db) => {
  const helpers = ['teamsSyncInput', 'teamsSyncPlain'].map((helper) => topLevelDeclaration(SOURCE, helper)).join('\n');
  const factory = new Function(
    'onCall', 'HttpsError', 'getFirestore', 'FieldValue', 'logger', 'requireTeacher', 'teamsSyncServer', 'gradeTransferClassAuthority', 'teamsSyncMirrorDoc', 'teamsGradebookCopyDoc', 'teamsReportCardDoc',
    `"use strict";\n${helpers}\nconst exports = {};\n${topLevelDeclaration(SOURCE, `exports.${name}`)}\nreturn exports.${name};`,
  );
  return factory(
    (handler) => handler, HttpsError, () => db, { serverTimestamp: () => 'now' }, { info() {} }, async () => {},
    async () => serverModule, async () => ({ classId: CLASS, email: 'teacher@example.org' }), () => ({}), () => ({}), () => ({}),
  );
};
const request = (data) => ({ auth: { uid: 'uid-teacher' }, data: { classId: CLASS, ...data } });

test('editing the linked sections keeps the class\'s stored capabilities: writes on stay on', async () => {
  const on = { provisional: 'assignment-weight-zero', canClearCells: true, extraCreditWrites: true };
  const db = fakeDb({ classId: CLASS, sections: [{ sectionRef: SECTION, label: '' }], capabilities: on });
  // Grade Export sends no capabilities at all.
  const answer = await callable('setTeamsSyncSections', db)(request({ sections: [{ sectionRef: SECTION }, { sectionRef: '15001/55' }] }));
  assert.equal(db.doc.data.capabilities.extraCreditWrites, true, 'the owner\'s switch is not turned off');
  assert.equal(answer.capabilities.extraCreditWrites, true);
  // Nor by a request that says off.
  await callable('setTeamsSyncSections', db)(request({ sections: [{ sectionRef: SECTION }], capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: false } }));
  assert.deepEqual(db.doc.data.capabilities, on);
});

test('editing the linked sections never turns extra credit writes on from the request', async () => {
  for (const stored of [undefined, { classId: CLASS, sections: [] }, { classId: CLASS, sections: [], capabilities: { provisional: 'assignment-weight-zero', canClearCells: true, extraCreditWrites: false } }]) {
    const db = fakeDb(stored);
    const answer = await callable('setTeamsSyncSections', db)(request({ sections: [{ sectionRef: SECTION }], capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: true } }));
    assert.equal(db.doc.data.capabilities.extraCreditWrites, false, JSON.stringify(stored));
    assert.equal(answer.capabilities.extraCreditWrites, false);
  }
});

const BONUS = `${CLASS}__bonus__classwork`;
test('an extra credit route is refused while the class\'s writes are off, whatever the request says', async () => {
  for (const capabilities of [undefined, { provisional: 'assignment-weight-zero' }, { provisional: 'assignment-weight-zero', extraCreditWrites: false }]) {
    const db = fakeDb({ classId: CLASS, sections: [{ sectionRef: SECTION, label: '' }], ...(capabilities ? { capabilities } : {}) });
    await assert.rejects(
      callable('setTeamsSyncRoute', db)(request({ targetKey: BONUS, post: 'extra', capabilities: { extraCreditWrites: true } })),
      (error) => error.code === 'invalid-argument' && /Extra credit turns on after a live check in TEAMS/.test(error.message),
    );
    assert.equal(db.doc.data.routes, undefined, 'nothing is saved');
    // Every other route saves as before.
    const saved = await callable('setTeamsSyncRoute', db)(request({ targetKey: BONUS, post: 'zero' }));
    assert.equal(saved.routes[BONUS].post, 'zero');
  }
  // On, for this class: saved.
  const db = fakeDb({ classId: CLASS, sections: [{ sectionRef: SECTION, label: '' }], capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: true } });
  const saved = await callable('setTeamsSyncRoute', db)(request({ targetKey: BONUS, post: 'extra' }));
  assert.equal([saved.routes[BONUS].post, db.doc.data.routes[BONUS].post].join(), 'extra,extra');
});

// The student's card while writes are off: teamsExtraCreditCard.test.mjs.

test('Grade Export: the route picker is told the class\'s stored switch, and asks before it saves', () => {
  const card = readFileSync(new URL('../../src/components/teacher/TeamsSyncClassCard.jsx', import.meta.url), 'utf8');
  assert.match(card, /<TeamsGradebookMirror [^>]*extraCreditWrites=\{server\?\.capabilities\?\.extraCreditWrites === true\}/, 'from getTeamsSyncState, never a guess');
  const screen = readFileSync(new URL('../../src/components/teacher/TeamsGradebookMirror.jsx', import.meta.url), 'utf8');
  const setRoute = screen.slice(screen.indexOf('const setRoute = (targetKey, post) => {'), screen.indexOf('routeQueue.current = routeQueue.current.then'));
  assert.ok(setRoute.indexOf("if (post === 'extra' && extraCreditWrites !== true)") > 0 && setRoute.indexOf("if (post === 'extra' && extraCreditWrites !== true)") < setRoute.indexOf('setPendingRoutes'), 'refused before it is shown or sent');
});
