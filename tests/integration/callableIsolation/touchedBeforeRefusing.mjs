// WHAT A REFUSED CALL TOUCHED BEFORE IT REFUSED: the pinned table, how it is
// compared ("no row gets worse") and what it finds. Pure: the emulator test,
// the regeneration script and the platform test share it.
//
// The rule it measures (the audit lane's proposal, 2026-12-11,
// docs/plans/2026-12-11-refused-before-reading-proposal.md on
// claude/lane-rostering-designs): a caller refused for who they are (signed
// out, or the wrong role) is refused before the callable reads or writes
// anything. Refusals by relationship (a teacher who is not this student's)
// must read something to decide, and are out of the rule's scope; they are
// listed apart.

export const TOUCH_FILE = 'tests/integration/callableIsolation/touchedBeforeRefusing.expected.json';
export const TOUCH_DOC = 'docs/plans/2026-12-11-touched-before-refusing.md';
export const CALLERS = Object.freeze(['signedOut', 'teacher', 'student', 'administrator', 'ownerTeacher', 'ownerStudent']);
const WHO = Object.freeze({
  signedOut: 'signed out',
  teacher: 'district B\'s teacher',
  student: 'district B\'s student',
  administrator: 'the administrator (district B)',
  ownerTeacher: 'district A\'s teacher',
  ownerStudent: 'district A\'s student',
});
const ROLE_OF = Object.freeze({ teacher: 'teacher', ownerTeacher: 'teacher', student: 'student', ownerStudent: 'student', administrator: 'administrator' });

export const TOUCH_ABOUT = 'Every driven callable of the callable isolation baseline, and every caller it refused: how many database reads, writes and Auth calls the functions made during the refused call (so before the refusal), and what they were, with ids replaced ({caller}: the caller\'s own uid, email or student id; {id}, {value}, {other}: anyone else\'s). Counted at the database client\'s funnel to the emulator (Firestore.prototype.request and requestStream) and at the admin Auth methods: tests/integration/callableIsolation/touchCounter.mjs. audience: who the callable is for, from its control (the administrator\'s tools; else district A\'s teacher and/or student reaching success). kind: signedOut; role (a student on a callable for teachers, a teacher on one for the administrator or for students only); relationship (a caller of the right role refused for whose records they are: out of the proposal\'s scope). Generated: node scripts/generate-callable-isolation.mjs --write (inside the emulators). Do not edit by hand. The test fails when any refused call touches more than this, or something this does not list.';

const accepted = (cell) => cell?.outcome === 'accepted';

/** Who a callable is for, read from its control (district A's own people, or the administrator for its tools). */
export const audienceOf = (row) => {
  if (row.control === 'administrator') return 'administrator';
  const teacher = accepted(row.ownerTeacher);
  const student = accepted(row.ownerStudent);
  if (teacher && student) return 'teacher or student';
  if (teacher) return 'teacher';
  if (student) return 'student';
  return 'no one reached';
};

/** Why a caller was refused, as far as who they are says: signedOut, role or relationship. */
export const kindOf = (caller, audience) => {
  if (caller === 'signedOut') return 'signedOut';
  const role = ROLE_OF[caller];
  if (audience === 'administrator' && role !== 'administrator') return 'role';
  if (audience === 'teacher' && role === 'student') return 'role';
  if (audience === 'student' && role !== 'student') return 'role';
  return 'relationship';
};

/** The table as it is checked in, from the run's touches and the isolation rows (for each callable's audience). */
export const touchTableOf = ({ touches, callables }) => ({
  about: TOUCH_ABOUT,
  callables: Object.fromEntries(Object.entries(touches).sort(([a], [b]) => a.localeCompare(b)).map(([name, refused]) => {
    const audience = audienceOf(callables[name]);
    const cells = Object.fromEntries(CALLERS.filter((caller) => refused[caller]).map((caller) => {
      const { outcome, reads, writes, auth, touched, uncounted } = refused[caller];
      return [caller, { outcome, kind: kindOf(caller, audience), reads, writes, auth, touched, ...(uncounted ? { uncounted } : {}) }];
    }));
    return [name, { module: refused.module, audience, refused: cells }];
  })),
});

/** Every way the measured table is worse than the pinned one, as sentences. Better is not a difference. */
export const touchRegressions = (pinned, measured) => {
  const lines = [];
  for (const [name, row] of Object.entries(measured.callables ?? {})) {
    const want = pinned.callables?.[name];
    for (const [caller, cell] of Object.entries(row.refused)) {
      const was = want?.refused?.[caller];
      const who = `${name}, refused to ${WHO[caller]}`;
      if (!was) {
        if (cell.reads || cell.writes || cell.auth) lines.push(`${who}: a refusal the table does not have, and it touched ${cell.touched.join(', ')}`);
        continue;
      }
      for (const field of ['writes', 'reads', 'auth']) {
        if (cell[field] > was[field]) lines.push(`${who}: ${cell[field]} ${field} before refusing, the table says ${was[field]}`);
      }
      const added = cell.touched.filter((entry) => !was.touched.includes(entry));
      if (added.length) lines.push(`${who}: touched ${added.join(', ')}, which the table does not list`);
      if (cell.uncounted) lines.push(`${who}: ${cell.uncounted} request(s) the counter could not read`);
    }
  }
  return lines;
};

/** Every way the measured table is better, so a deliberate fix is regenerated into the pin. */
export const touchImprovements = (pinned, measured) => {
  const lines = [];
  for (const [name, row] of Object.entries(pinned.callables ?? {})) {
    for (const [caller, was] of Object.entries(row.refused)) {
      const cell = measured.callables?.[name]?.refused?.[caller];
      if (!cell) continue;
      if (cell.reads + cell.writes + cell.auth < was.reads + was.writes + was.auth) lines.push(`${name}, refused to ${WHO[caller]}: ${cell.reads}/${cell.writes}/${cell.auth}, the table says ${was.reads}/${was.writes}/${was.auth}`);
    }
  }
  return lines;
};

const ownEntry = (entry) => entry.includes('{caller}') && !/^(write|delete|transform) /.test(entry);
const inScope = (cell) => cell.kind === 'signedOut' || cell.kind === 'role';

/**
 * What the table finds:
 *   ownRecord   refused for who they are, having read only the caller's own record to decide;
 *   other       refused for who they are, having read or written something else first (the findings);
 *   relationship refused for whose records they are (out of scope): what was read to decide;
 *   worst       the five worst callables among `other`: writes first, then other touches, then all.
 */
export const touchFindings = (table) => {
  const ownRecord = [];
  const other = [];
  const relationship = [];
  for (const [name, row] of Object.entries(table.callables)) {
    for (const [caller, cell] of Object.entries(row.refused)) {
      if (!cell.touched.length) continue;
      const entry = { name, module: row.module, audience: row.audience, caller, ...cell, others: cell.touched.filter((t) => !ownEntry(t)) };
      if (!inScope(cell)) relationship.push(entry);
      else if (entry.others.length) other.push(entry);
      else ownRecord.push(entry);
    }
  }
  // Worse first: more writes, then more things touched that are not the caller's own, then more calls in all.
  const worse = (a, b) => (b.writes - a.writes) || (b.others.length - a.others.length) || ((b.reads + b.auth) - (a.reads + a.auth));
  const byCallable = new Map();
  other.forEach((entry) => {
    const was = byCallable.get(entry.name);
    if (!was || worse(entry, was) < 0) byCallable.set(entry.name, entry);
  });
  const worst = [...byCallable.values()].sort((a, b) => worse(a, b) || a.name.localeCompare(b.name)).slice(0, 5);
  return { ownRecord, other, relationship, worst };
};

const cellText = (cell) => `${cell.reads}/${cell.writes}/${cell.auth}`;

/** The generated part of the doc: the table by module, and the three lists. */
export const touchDocSection = (table) => {
  const { ownRecord, other, relationship, worst } = touchFindings(table);
  const modules = {};
  Object.entries(table.callables).forEach(([name, row]) => { (modules[row.module] ??= []).push([name, row]); });
  const lines = [];
  const refusedCells = Object.values(table.callables).flatMap((row) => Object.values(row.refused));
  const scoped = refusedCells.filter(inScope);
  lines.push(`${Object.keys(table.callables).length} driven callables; ${refusedCells.length} refused calls, ${scoped.length} of them refused for who the caller is (signed out, or the wrong role), ${refusedCells.length - scoped.length} by relationship.`);
  lines.push(`Of the ${scoped.length} refused for who the caller is: ${scoped.filter((c) => !c.touched.length).length} touched nothing; ${ownRecord.length} read only the caller's own record to decide; ${other.length} read or wrote something else first. Writes before a refusal, anywhere: ${refusedCells.filter((c) => c.writes).length}.`);
  lines.push('');
  lines.push('### The five worst (refused for who the caller is, touching something else first)');
  lines.push('');
  worst.forEach((e, i) => lines.push(`${i + 1}. **${e.name}** (${e.module}, for ${e.audience}), refused to ${WHO[e.caller]} (${e.outcome.replace('refused: ', '')}): ${e.reads} reads, ${e.writes} writes, ${e.auth} Auth calls; ${e.others.join(', ')}.`));
  if (!worst.length) lines.push('None.');
  lines.push('');
  lines.push(`### Reads or writes something else first (${other.length} refused calls): the findings`);
  lines.push('');
  lines.push('| callable | module | refused to | kind | reads/writes/Auth | what it touched that is not the caller\'s own |');
  lines.push('|---|---|---|---|---|---|');
  other.forEach((e) => lines.push(`| ${e.name} | ${e.module} | ${WHO[e.caller]} | ${e.kind} | ${cellText(e)} | ${e.others.join(', ')} |`));
  lines.push('');
  lines.push(`### Reads only its own caller's record to decide (${ownRecord.length} refused calls)`);
  lines.push('');
  const ownGroups = {};
  ownRecord.forEach((e) => { (ownGroups[e.touched.join(', ')] ??= []).push(`${e.name} (${WHO[e.caller]})`); });
  Object.entries(ownGroups).sort(([a], [b]) => a.localeCompare(b)).forEach(([touched, calls]) => lines.push(`- ${touched}: ${calls.length} — ${calls.join(', ')}`));
  if (!ownRecord.length) lines.push('None.');
  lines.push('');
  lines.push(`### Refused by relationship (out of the proposal's scope): what was read to decide (${relationship.length} refused calls)`);
  lines.push('');
  lines.push('| callable | refused to | reads/writes/Auth | touched |');
  lines.push('|---|---|---|---|');
  relationship.forEach((e) => lines.push(`| ${e.name} | ${WHO[e.caller]} | ${cellText(e)} | ${e.touched.join(', ')} |`));
  lines.push('');
  lines.push('### The table by module');
  lines.push('');
  lines.push('Each cell: reads/writes/Auth calls before the refusal; blank where the caller was accepted. `*` marks a refusal for who the caller is (signed out or the wrong role).');
  Object.keys(modules).sort().forEach((module) => {
    lines.push('');
    lines.push(`#### ${module}`);
    lines.push('');
    lines.push(`| callable | for | ${CALLERS.map((c) => WHO[c]).join(' | ')} |`);
    lines.push(`|---|---|${CALLERS.map(() => '---').join('|')}|`);
    modules[module].forEach(([name, row]) => lines.push(`| ${name} | ${row.audience} | ${CALLERS.map((c) => (row.refused[c] ? `${cellText(row.refused[c])}${inScope(row.refused[c]) ? '*' : ''}` : '')).join(' | ')} |`));
  });
  return lines.join('\n');
};

export const DOC_START = '<!-- generated:touched-before-refusing:start -->';
export const DOC_END = '<!-- generated:touched-before-refusing:end -->';
/** The doc with its generated part replaced by `section`. */
export const spliceDoc = (doc, section) => {
  const start = doc.indexOf(DOC_START);
  const end = doc.indexOf(DOC_END);
  if (start < 0 || end < start) throw new Error(`${TOUCH_DOC} has no generated part (${DOC_START} ... ${DOC_END}).`);
  return `${doc.slice(0, start + DOC_START.length)}\n${section}\n${doc.slice(end)}`;
};
