// A secure Test (the certification fixture's), a published My Math Path bank, and settled Review for `students`.
import { db } from './seed.mjs';
const fixture = await import('../../../../../tests/fixtures/testCycleCertificationFixture.mjs');
export const TEST_ID = 'lane-test';
export async function seedTest({ classId = 'c-alg2-p3', students = [], timeLimitSeconds = null } = {}) {
  const w = db.bulkWriter();
  fixture.certFamilies().forEach(({ id, ...f }) => { w.set(db.doc(`pathQuestionBank/${id}`), f); });
  const blueprint = fixture.certBlueprint(); delete blueprint.timeLimitSeconds;
  if (timeLimitSeconds) blueprint.timeLimitSeconds = timeLimitSeconds;
  const assignment = fixture.certAssignment({ classIds: [classId], assignmentId: TEST_ID });
  w.set(db.doc(`assignments/${TEST_ID}`), { ...assignment, id: TEST_ID, title: 'Unit 3 Test Cycle', testBlueprint: blueprint, sections: assignment.sections.filter((s) => s.role === 'review') });
  students.forEach((id) => { w.set(db.doc(`grades/${id}`), { gradesByAssignment: { [TEST_ID]: { 0: { status: 'correct', totalAttempts: 1 }, 1: { status: 'attempted', totalAttempts: 1 } } } }, { merge: true }); });
  await w.close();
}
export async function seedPath({ classId = 'c-alg1-p1', codes = ['A.5A', 'A.12A', 'A.2A', 'A.3A', 'A.5B', 'A.3C', 'A.2B', 'A.2C'] } = {}) {
  const w = db.bulkWriter();
  [...codes, '8.8C'].forEach((c) => Array.from({ length: 12 }, (_, i) => i).forEach((index) => {
    const a = 2 + index; const b = 3 + index; const x = 4 + index; const id = `lane-${c.replace('.', '-')}-${index}`;
    w.set(db.doc(`pathQuestionBank/${id}`), { id, active: true, alignmentKeys: [`texas:${c}`], courseId: c.startsWith('A.') ? 'algebra1' : 'grade8', familyId: `mathmaster:${c}:lane:${index}`, familyVersion: 1, questionType: 'response', activityRole: 'practice', difficultyBand: 3, dok: 2 + (index % 2), calculatorPolicy: 'inherit', prompt: `Solve $${a}x + ${b} = ${a * x + b}$.`, responseFields: [{ id: 'answer', label: 'x =', inputProfile: 'number', expected: String(x) }], solutionReview: { headline: 'Undo the operations in reverse order.', reasoning: [`Subtract ${b}.`, `Divide by ${a}.`] } });
  }));
  w.set(db.doc('settings/weeklyPathGoals'), { byClass: { [classId]: { sessions: 3, selectionMode: 'automatic', dueDayOfWeek: 0, weekStartsOn: 1 } } });
  w.set(db.doc('pathCoverage/algebra1'), { skills: Object.fromEntries(codes.map((c) => [c, { studentReady: true }])) }); w.set(db.doc('pathCoverage/grade8'), { skills: { '8.8C': { studentReady: true } } });
  await w.close();
}

// Up to 30 of the repository's own Algebra 1 bank seeds, for Live Challenge (product content; no student data).
export async function seedBank() {
  const { readFileSync } = await import('node:fs');
  const parsed = JSON.parse(readFileSync(new URL('../../../../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json', import.meta.url), 'utf8'));
  const items = (Array.isArray(parsed) ? parsed : parsed.documents || []).filter((x) => x.id && x.alignmentKeys?.length && !/\[\s*\[/.test(JSON.stringify(x)));
  const w = db.bulkWriter(); items.forEach((x) => { w.set(db.doc(`pathQuestionBank/${x.id}`), { ...x, courseId: 'algebra1', active: true }); }); await w.close(); return items.length;
}
