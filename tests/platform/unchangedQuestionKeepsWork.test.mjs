/*
 * A QUESTION THAT HAS NOT CHANGED KEEPS WHAT THE STUDENT TYPED.
 *
 * QuestionEngine starts clean when its question is a new one. A question made
 * again with the same key and the same content is the same question, and a new
 * version or other numbers are a new one. The engine's own lines run here, for
 * every question family. In the real App:
 * tests/browser/teacherWorkflow/draftSaveNoticeReloadJourneys.mjs, case S.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQuestion } from '../../src/problemGenerator.js';
import { withShuffledSortCards } from '../../src/platform/workflow/sortCardOrder.js';
import { stableStringify } from '../../src/utils/idUtils.js';
import { allRegisteredQuestionFamilies } from '../../functions/shared/questionFamilyRegistry.mjs';
import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { buildStudentFamilyContext, writeLocalDeliveryPin } from '../../src/platform/generation/familyDelivery.js';
import { componentSource, region } from './helpers/sourceContract.mjs';

const engine = componentSource('src/QuestionEngine.jsx');

/** One mounted question: called once for each render with the props of that render. */
const mounted = () => {
  const lines = region(engine, 'const madeQuestionRef = useRef(null);', '\n  );', 'the question on the screen');
  const slots = [];
  let at = 0;
  const useRef = (initial) => { const slot = slots[at] ||= { current: initial }; at += 1; return slot; };
  const useMemo = (make, deps) => {
    const slot = slots[at] ||= {};
    at += 1;
    if (!slot.deps || !deps.every((dep, index) => Object.is(dep, slot.deps[index]))) Object.assign(slot, { deps, value: make() });
    return slot.value;
  };
  return ({ question, generationKey, familyContext }) => {
    at = 0;
    const names = {
      useRef, useMemo, withShuffledSortCards, normalizeContextualQuestion: (made) => made, generateQuestion, stableStringify,
      runtimeQuestion: question, generationKey, stableStudentProfile: null, stableAdaptation: null, stableFamilyContext: familyContext,
    };
    return new Function(...Object.keys(names), `${lines}\n  );\nreturn processedQuestion;`)(...Object.values(names));
  };
};

const memoryStore = () => {
  const map = new Map();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => { map.set(key, String(value)); }, removeItem: (key) => { map.delete(key); } };
};

test('every question family: made again from its own pin, it is the same question', () => {
  const families = allRegisteredQuestionFamilies();
  assert.ok(families.length > 50, `${families.length} families`);
  for (const family of families) {
    const question = { questionId: 'q1', type: 'stepAlgebra', prompt: 'Solve.', activityRole: 'classwork', questionFamily: { id: family.id } };
    const assignment = { id: 'a1', schemaVersion: 5, generationSeats: { version: 1, byClassId: {} } };
    assignment.generationSeats.byClassId.c1 = planSeatAdditions({ assignment, classId: 'c1', studentIds: ['s0', 's1'] });
    const store = memoryStore();
    const props = (variant = 0, recorded = {}) => ({
      question, generationKey: `a1|s1|0|variant:${variant}`,
      familyContext: buildStudentFamilyContext({ assignment, question, storageIndex: 0, studentId: 's1', classId: 'c1', store, record: { variantIndex: variant, ...recorded } }),
    });
    const render = mounted();
    const opened = render(props());
    assert.ok(opened.familyDelivery, `${family.id} opens`);
    writeLocalDeliveryPin({ studentId: 's1', delivery: opened.familyDelivery, store });
    const again = props();
    assert.ok(again.familyContext.pin, `${family.id} is pinned`);
    assert.equal(render(again), opened, `${family.id} is the same question`);
    const submitted = props(0, { familyDelivery: opened.familyDelivery, totalAttempts: 1, attemptCount: 1 });
    assert.equal(submitted.familyContext.pinSource, 'canonical', `${family.id} is on its record`);
    assert.equal(render(submitted), opened, `${family.id} is the same question once a Submit has recorded it`);
    assert.notEqual(render(props(1)), opened, `${family.id}: a new version is a new question`);
  }
});

test('a new version with the same words, and other words under the same key, are each a new question', () => {
  const question = { questionId: 'q1', type: 'literal', prompt: 'Solve 2x = 10.', acceptedAnswers: ['5'] };
  const render = mounted();
  const first = render({ question, generationKey: 'k|variant:0', familyContext: null });
  assert.equal(render({ question: { ...question }, generationKey: 'k|variant:0', familyContext: null }), first);
  const second = render({ question, generationKey: 'k|variant:1', familyContext: null });
  assert.notEqual(second, first);
  assert.notEqual(render({ question: { ...question, prompt: 'Solve 3x = 15.' }, generationKey: 'k|variant:1', familyContext: null }), second);
});
