// HOW MANY FUNCTIONS RUN UNDER THE REQUEST WRAPPER (functions/lib/districtRequest.js).
//
// A coverage report, not yet a gate: every deployed function
// (scripts/lib/functionsInventory.mjs), its kind, and whether its handler is
// wrapped, found by READING THE CODE (comments are not code) as the stamping
// test reads it. Today none is: the count is fixed at 0, so the change that
// starts wrapping functions has to move it on purpose.
//
// A function of a kind is wrapped only by the wrapper for that kind:
// callable → withCallerDistrict, document trigger → withRecordDistrict,
// scheduled → withEachDistrict. An http function (onRequest) has no wrapper
// yet: it is listed, never counted as wrapped.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { functionsDeclaration, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The wrapped count, fixed. Raising it is the deliberate act of wrapping functions. */
export const WRAPPED_TODAY = 0;
const KINDS = Object.freeze({ callable: 'withCallerDistrict', event: 'withRecordDistrict', schedule: 'withEachDistrict', https: null });

// Two files declare functions outside the domain modules the helper reads; read them the same way.
const OTHER_DECLARING_FILES = ['functions/entry.js', 'functions/classroomSectionEntry.js'];
const declarationOf = (name) => {
  try {
    return functionsDeclaration(name);
  } catch (error) {
    for (const file of OTHER_DECLARING_FILES) {
      const source = executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8'));
      for (const form of [`exports.${name}`, name]) {
        try {
          return topLevelDeclaration(source, form);
        } catch {
          // not this form, or not this file
        }
      }
    }
    throw error;
  }
};

/** Whether a declaration's handler runs under the wrapper for its kind; the wrapper's name, or null. */
export const wrapperIn = (declaration, kind) => {
  const code = executableSource(declaration);
  const used = Object.values(KINDS).filter(Boolean).filter((wrapper) => new RegExp(`\\b${wrapper}\\s*\\(`).test(code));
  if (!used.length) return null;
  if (used.length > 1 || used[0] !== KINDS[kind]) throw new Error(`a ${kind} function wrapped with ${used.join(', ')}: it takes ${KINDS[kind] ?? 'no wrapper'}`);
  return used[0];
};

const coverage = () => listDeployableFunctions().functions.map((entry) => ({ name: entry.name, kind: entry.trigger, wrapper: wrapperIn(declarationOf(entry.name), entry.trigger) }));

test('every deployed function, its kind, and whether it runs under the request wrapper: today 0 of 267', () => {
  const report = coverage();
  const byKind = {};
  report.forEach(({ kind, wrapper }) => {
    byKind[kind] = byKind[kind] || { functions: 0, wrapped: 0 };
    byKind[kind].functions += 1;
    if (wrapper) byKind[kind].wrapped += 1;
  });
  assert.deepEqual(byKind, {
    callable: { functions: 242, wrapped: 0 },
    event: { functions: 8, wrapped: 0 },
    schedule: { functions: 14, wrapped: 0 },
    https: { functions: 3, wrapped: 0 },
  });
  assert.equal(report.filter(({ wrapper }) => wrapper).length, WRAPPED_TODAY, 'the wrapped count moved: change WRAPPED_TODAY on purpose, in the change that wraps');
});

test('the report sees a wrapped function, of each kind, and is not fooled by a comment or the wrong wrapper', () => {
  const callable = 'exports.madeUp = onCall(withCallerDistrict("madeUp", async (request) => {\n  return { ok: true };\n}));';
  const trigger = 'exports.madeUpTrigger = onDocumentWritten("grades/{studentId}", withRecordDistrict("madeUpTrigger", async (event) => {}));';
  const scheduled = 'const madeUpJob = onSchedule({ schedule: "every 5 minutes" }, withEachDistrict("madeUpJob", undefined, async () => {}));';
  const commented = 'exports.madeUp = onCall(async (request) => {\n  // withCallerDistrict("madeUp", ...) later\n  return 1;\n});';
  assert.equal(wrapperIn(callable, 'callable'), 'withCallerDistrict');
  assert.equal(wrapperIn(trigger, 'event'), 'withRecordDistrict');
  assert.equal(wrapperIn(scheduled, 'schedule'), 'withEachDistrict');
  assert.equal(wrapperIn(commented, 'callable'), null, 'a wrapper named in a comment is not a wrapper');
  assert.throws(() => wrapperIn(callable, 'event'), /a event function wrapped with withCallerDistrict: it takes withRecordDistrict/);
  // And read through the same path as the real functions: a module declaring one wrapped function.
  const source = executableSource(`const x = 1;\n${callable}\nconst y = 2;\n`);
  assert.equal(wrapperIn(topLevelDeclaration(source, 'exports.madeUp'), 'callable'), 'withCallerDistrict');
});
