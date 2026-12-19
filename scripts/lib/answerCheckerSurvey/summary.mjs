// FROM GRADED ANSWERS TO QUESTIONS.
//
// A question is one authored family (or one lesson item) on one surface: the
// draws of a generated family are the same question with other numbers, and
// count once. A question has a finding for a behaviour when ANY of its draws
// does; its class is the most serious one seen (probable fault > teacher >
// intended). One example answer is kept for each.

const RANK = { 'probable fault': 3, teacher: 2, intended: 1 };
export const BEHAVIOURS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9'];

const questionKey = (row) => `${row.surface}|${row.source}|${row.family}`;

export const summarize = (rows) => {
  const questions = new Map();
  for (const row of rows) {
    const key = questionKey(row);
    if (!questions.has(key)) {
      questions.set(key, { surface: row.surface, course: row.course, source: row.source, family: row.family, kinds: new Set(), fields: new Set(), findings: {} });
    }
    const q = questions.get(key);
    q.kinds.add(row.kind);
    q.fields.add(row.field);
    const f = row.finding;
    if (!f) continue;
    const slot = q.findings[f.behaviour];
    const better = !slot || RANK[f.klass] > RANK[slot.klass];
    if (better) {
      q.findings[f.behaviour] = {
        klass: f.klass, because: f.because, probe: row.probe, key: row.key, value: row.value,
        verdict: row.verdict, prompt: row.prompt, label: row.label || null, field: row.field,
        lineFormReason: row.lineFormReason || null, lineFormRequest: row.lineFormRequest || null,
        screen: row.screen || null, tolerance: row.tolerance ?? null, snapStep: row.snapStep ?? null,
        draws: 0,
      };
    }
    if (q.findings[f.behaviour].klass === f.klass) q.findings[f.behaviour].draws += 1;
  }
  const list = [...questions.values()].map((q) => ({ ...q, kinds: [...q.kinds], fields: [...q.fields] }));
  const table = {};
  for (const q of list) {
    const group = `${q.surface}|${q.course}`;
    table[group] = table[group] || { questions: 0, byBehaviour: {} };
    table[group].questions += 1;
    for (const [behaviour, f] of Object.entries(q.findings)) {
      const cell = table[group].byBehaviour[behaviour] = table[group].byBehaviour[behaviour] || { 'probable fault': 0, teacher: 0, intended: 0 };
      cell[f.klass] += 1;
    }
  }
  const totals = {};
  for (const q of list) {
    for (const [behaviour, f] of Object.entries(q.findings)) {
      totals[behaviour] = totals[behaviour] || { 'probable fault': 0, teacher: 0, intended: 0 };
      totals[behaviour][f.klass] += 1;
    }
  }
  return { questions: list, table, totals, questionCount: list.length };
};
