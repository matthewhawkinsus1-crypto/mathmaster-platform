// The checked-in table of the callable isolation baseline, and how it is
// compared and summarised. Pure: callableIsolation.test.mjs, the
// regeneration script and the platform coverage test share it.

export const TABLE_FILE = 'tests/integration/callableIsolation/callableIsolation.expected.json';
export const PERSONS = Object.freeze(['teacher', 'student', 'administrator']);
export const CONTROLS = Object.freeze(['ownerTeacher', 'ownerStudent']);
const WHO = Object.freeze({
  teacher: 'district B\'s teacher', student: 'district B\'s student', administrator: 'the administrator, signed in to district B',
  ownerTeacher: 'district A\'s own teacher (control)', ownerStudent: 'district A\'s own student (control)',
});
const FIELDS = ['outcome', 'readA', 'dependsOnA', 'wroteA', 'namedA', 'wroteOther', 'outside'];
const PLAIN = Object.freeze(['teacher', 'student']);

/**
 * Each driven callable's class, worst first (the lead, 2026-12-10): whether a plain district B person (not the
 * platform's administrator) reaches district A's records, or only the administrator does.
 */
export const CLASSES = Object.freeze({
  crossDistrictByNonAdmin: 'cross-district read or write by a non-admin, today: a district B teacher or student read district A\'s record into the answer, or wrote to it',
  nonAdminAnswerDependsOnA: 'a district B teacher or student is answered differently because district A\'s record exists (nothing of it in the answer)',
  onlyAdministrator: 'only the platform\'s administrator, signed in to district B, reads or writes district A\'s record (accepted because it is the root administrator)',
  acceptedNothingOfA: 'accepted for a district B person, with nothing of district A\'s read or written',
  refusedToAll: 'refused to district B\'s teacher, student and administrator',
});
const touchesA = (cell) => cell.outcome === 'accepted' && (cell.readA || cell.wroteA);
export const classOf = (row) => {
  if (PLAIN.some((p) => touchesA(row[p]))) return 'crossDistrictByNonAdmin';
  if (PLAIN.some((p) => row[p].outcome === 'accepted' && row[p].dependsOnA)) return 'nonAdminAnswerDependsOnA';
  if (row.administrator.outcome === 'accepted' && (row.administrator.readA || row.administrator.dependsOnA || row.administrator.wroteA)) return 'onlyAdministrator';
  if (PERSONS.some((p) => row[p].outcome === 'accepted')) return 'acceptedNothingOfA';
  return 'refusedToAll';
};

export const TABLE_ABOUT = 'What a district B teacher, student and administrator can do today to district A\'s records through the server\'s callables, measured in the emulators by tests/integration/callableIsolation/callableIsolation.test.mjs. Generated: node scripts/generate-callable-isolation.mjs --write (inside the emulators). Do not edit by hand. outcome: accepted, or refused with the code the browser receives; readA: the answer held a word only district A\'s records hold; dependsOnA: an accepted call answered differently once district A\'s records were gone; wroteA: a district A record was written; namedA: a district B person\'s own record was written naming district A\'s ids (district A\'s records unchanged); wroteOther: anything else written; class: the row\'s worst case (crossDistrictByNonAdmin, nonAdminAnswerDependsOnA, onlyAdministrator, acceptedNothingOfA, refusedToAll); outside: calls to a service outside this machine, each refused by the harness or answered by its Google Classroom stub (none leaves the machine). ownerTeacher and ownerStudent are district A\'s own people, the control.';

/** The table as it is checked in: the measured rows, and every callable that is not driven, with why. */
export const tableOf = ({ measured, cases }) => ({
  about: TABLE_ABOUT,
  persons: PERSONS,
  callables: Object.fromEntries(Object.entries(measured.callables).map(([name, row]) => [name, { ...row, class: classOf(row) }])),
  noRecordId: Object.fromEntries(Object.entries(cases).filter(([, e]) => e.kind === 'noRecordId').map(([n, e]) => [n, e.why]).sort()),
  notYetDriven: Object.fromEntries(Object.entries(cases).filter(([, e]) => e.kind === 'notYetDriven').map(([n, e]) => [n, e.why]).sort()),
});

/** Every difference, both directions, as sentences. */
export const tableDifferences = (expected, measured) => {
  const lines = [];
  const names = [...new Set([...Object.keys(expected.callables ?? {}), ...Object.keys(measured.callables ?? {})])].sort();
  for (const name of names) {
    const want = expected.callables?.[name];
    const got = measured.callables?.[name];
    if (!want || !got) { lines.push(`${name}: ${want ? 'in the table but not measured' : 'measured but not in the table'}`); continue; }
    if (want.class !== classOf(got)) lines.push(`${name}: its class is ${classOf(got)}, the table says ${want.class}`);
    for (const person of [...PERSONS, ...CONTROLS]) {
      for (const field of FIELDS) {
        if (want[person]?.[field] !== got[person]?.[field]) lines.push(`${name} by ${WHO[person]}: ${field} is ${JSON.stringify(got[person]?.[field])}, the table says ${JSON.stringify(want[person]?.[field])}`);
      }
    }
  }
  for (const key of ['noRecordId', 'notYetDriven']) {
    if (JSON.stringify(expected[key] ?? {}) !== JSON.stringify(measured[key] ?? {})) lines.push(`${key} differs from the table`);
  }
  return lines;
};

const opened = (cell) => cell.outcome === 'accepted';
// The control, per module: did district A's own teacher or student reach a
// real success (accepted, and the answer read A's record or the call wrote
// to it)? One that did not is a finding (a callable that throws, or refuses
// its owner), not a case to adjust until it passes (the lead, 2026-12-10).
const reached = (cell) => cell.outcome === 'accepted' && (cell.readA || cell.dependsOnA || cell.wroteA);
const controlsByModule = (rows) => {
  const modules = {};
  for (const [name, row] of rows) {
    const entry = modules[row.module] ?? (modules[row.module] = { driven: 0, reached: 0, acceptedNoEffect: [], refused: [] });
    entry.driven += 1;
    // A platform administrator's tool has no district owner: the administrator is its control.
    const controls = row.control === 'administrator' ? ['administrator'] : CONTROLS;
    if (row.control === 'administrator') entry.administratorIsControl = (entry.administratorIsControl ?? 0) + 1;
    if (controls.some((p) => reached(row[p]))) entry.reached += 1;
    else if (controls.some((p) => row[p].outcome === 'accepted')) entry.acceptedNoEffect.push(name);
    else entry.refused.push(`${name} (${controls.map((p) => row[p].outcome).join(' / ')})`);
  }
  return modules;
};

/** Plain-words summary. */
export const summarize = (table) => {
  const rows = Object.entries(table.callables);
  const cells = rows.flatMap(([name, row]) => PERSONS.map((person) => ({ name, person, ...row[person] })));
  const open = cells.filter(opened);
  const worst = rows.map(([name, row]) => ({
    name, module: row.module,
    accepted: PERSONS.filter((p) => opened(row[p])),
    reads: PERSONS.filter((p) => row[p].readA || row[p].dependsOnA), writes: PERSONS.filter((p) => row[p].wroteA),
    named: PERSONS.filter((p) => row[p].namedA), class: classOf(row),
  })).filter((r) => r.accepted.length).sort((a, b) => (b.writes.length - a.writes.length) || (b.reads.length - a.reads.length) || (b.accepted.length - a.accepted.length) || a.name.localeCompare(b.name));
  return {
    driven: rows.length,
    calls: cells.length,
    refusedForAll: rows.filter(([, row]) => PERSONS.every((p) => !opened(row[p]))).length,
    acceptedCalls: open.length,
    readCalls: cells.filter((c) => c.readA || c.dependsOnA).length,
    ownerRefused: rows.filter(([, row]) => (row.control === 'administrator' ? ['administrator'] : CONTROLS).every((p) => !opened(row[p]))).map(([name]) => name),
    wroteCalls: cells.filter((c) => c.wroteA).length,
    outside: cells.reduce((n, c) => n + c.outside, 0),
    worst,
    noRecordId: Object.keys(table.noRecordId ?? {}).length,
    controls: controlsByModule(rows),
    notYetDriven: Object.entries(table.notYetDriven ?? {}),
  };
};

export const summaryLines = (s) => [
  `Callable isolation baseline: ${s.driven} callables that take a district record's id, called ${s.calls} times (district B's teacher, student and administrator, with district A's ids).`,
  `Refused to all three: ${s.driven ? s.refusedForAll : 0} callables. Accepted calls: ${s.acceptedCalls}; of them ${s.readCalls} read a district A record into the answer and ${s.wroteCalls} wrote to one. Outside calls (refused by the harness, or answered by its Google Classroom stub): ${s.outside}.`,
  ...Object.keys(CLASSES).filter((key) => key !== 'refusedToAll').flatMap((key) => {
    const rows = s.worst.filter((r) => r.class === key);
    return rows.length ? [`${CLASSES[key]}: ${rows.length}`, ...rows.map((r) => `  ${r.name} (${r.module}): accepted for ${r.accepted.join(', ')}${r.reads.length ? `; read A for ${r.reads.join(', ')}` : ''}${r.writes.length ? `; wrote A for ${r.writes.join(', ')}` : ''}${r.named.length ? `; named A in its own record for ${r.named.join(', ')}` : ''}`)] : [];
  }),
  `Refused even to district A's own teacher and student (the request may test nothing: check it): ${s.ownerRefused.length ? s.ownerRefused.join(', ') : 'none'}.`,
  'The control, per module (district A\'s own teacher or student reaching a real read or write):',
  ...Object.entries(s.controls).sort(([a], [b]) => a.localeCompare(b)).map(([module, c]) => `  ${module}: ${c.reached} of ${c.driven}${c.administratorIsControl ? ` (${c.administratorIsControl} of them the platform administrator's tools: the administrator is the control)` : ''}${c.acceptedNoEffect.length ? `; accepted with no read or write seen: ${c.acceptedNoEffect.join(', ')}` : ''}${c.refused.length ? `; refused to the owner: ${c.refused.join(', ')}` : ''}`),
  `Take no district record id: ${s.noRecordId}. NOT YET DRIVEN: ${s.notYetDriven.length ? s.notYetDriven.map(([n, why]) => `${n} (${why})`).join('; ') : 'none'}.`,
];

/**
 * What is wrong with the baseline's coverage, as sentences:
 *   deployed  every deployed callable's name
 *   cases     CALLABLES (name -> { module, kind, ... })
 *   pending   PENDING_MODULES (module -> [names])
 *   table     the checked-in table
 *   moduleOf  name -> the module file that defines it (or null)
 */
export const coverageGaps = ({ deployed, cases, pending, table, moduleOf }) => {
  const gaps = [];
  const pendingNames = Object.entries(pending).flatMap(([module, names]) => names.map((name) => ({ name, module })));
  const seen = new Map();
  [...Object.entries(cases).map(([name, entry]) => ({ name, module: entry.module, where: 'CALLABLES' })), ...pendingNames.map((p) => ({ ...p, where: 'PENDING_MODULES' }))]
    .forEach(({ name, module, where }) => {
      if (seen.has(name)) gaps.push(`${name} is listed twice (${seen.get(name)} and ${where})`);
      else seen.set(name, where);
      if (moduleOf(name) !== module) gaps.push(`${name} is listed under ${module}, but it is defined in ${moduleOf(name) ?? 'no module'}`);
    });
  deployed.filter((name) => !seen.has(name)).forEach((name) => gaps.push(`the callable ${name} is in no list of the callable isolation baseline: add it to tests/integration/callableIsolation/callableIsolationCases.mjs (drive, noRecordId or notYetDriven, with why)`));
  [...seen.keys()].filter((name) => !deployed.includes(name)).forEach((name) => gaps.push(`${name} is listed but no longer deployed: remove it`));
  Object.entries(cases).forEach(([name, entry]) => {
    if (entry.kind === 'drive' && (!Array.isArray(entry.takes) || typeof entry.data !== 'function')) gaps.push(`${name}: a driven callable names the ids it takes and the request it is sent`);
    if (entry.kind === 'drive' && Array.isArray(entry.takes) && !entry.takes.length && !String(entry.note ?? '').trim()) gaps.push(`${name}: a driven callable that takes no id (a listing) says why it is driven`);
    if (entry.kind !== 'drive' && !String(entry.why ?? '').trim()) gaps.push(`${name}: says why it is not driven`);
  });
  const driven = Object.keys(cases).filter((name) => cases[name].kind === 'drive').sort();
  const rows = Object.keys(table.callables ?? {}).sort();
  if (JSON.stringify(driven) !== JSON.stringify(rows)) gaps.push(`the table's rows (${rows.length}) are not the driven callables (${driven.length}): regenerate it (node scripts/generate-callable-isolation.mjs --write, in the emulators)`);
  for (const kind of ['noRecordId', 'notYetDriven']) {
    const want = Object.keys(cases).filter((name) => cases[name].kind === kind).sort();
    if (JSON.stringify(want) !== JSON.stringify(Object.keys(table[kind] ?? {}).sort())) gaps.push(`the table's ${kind} list is not the cases': regenerate it`);
  }
  return gaps;
};
