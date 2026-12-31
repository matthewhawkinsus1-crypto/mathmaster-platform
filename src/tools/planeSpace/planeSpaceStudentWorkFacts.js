/*
 * What "View Student Work" shows of a Plane Space answer, read from the
 * Response Inspector's model (PlaneSpaceStudentWork.jsx draws it). Pure, so a
 * node test can hold it: tests/tools/planeSpaceStudentWork.test.mjs.
 */
const TOOL = 'planeSpace';
const text = (value) => (typeof value === 'string' ? value : value === null || value === undefined ? '' : String(value));

/** The facts to show, or null when this is not a Plane Space answer with something to show. */
export const planeSpaceStudentWorkFacts = (model) => {
  const view = model?.view;
  if (!view || typeof view !== 'object') return null;
  if (model?.question?.type !== TOOL && view.surface !== TOOL) return null;
  const facts = (Array.isArray(view.facts) ? view.facts : []).filter((fact) => fact && typeof fact === 'object' && text(fact.label) && text(fact.value));
  return facts.length ? facts.map((fact) => ({ label: text(fact.label), value: text(fact.value) })) : null;
};
