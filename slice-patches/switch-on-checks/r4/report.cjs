// Summarises runs-<mode>.json: per run, the seven role-wide lists as the app sent them, what came back.
const path = require('node:path');
const mode = process.argv[2] || 'full';
const { runs, offsite } = require(path.join(__dirname, `runs-${mode}.json`));
const last = (e) => (e.error ? `ERROR ${e.error}` : e.ids ? e.ids : (e.snapshots.length ? e.snapshots.at(-1).ids : 'no snapshot'));
const fmt = (v) => (Array.isArray(v) ? `[${v.join(', ')}]` : v);
const rows = (r) => {
  const out = [];
  const L = r.log.filter((e) => !/builders/.test(e.from));
  const assignmentsWhole = L.filter((e) => /^list assignments( where district == .*)?$/.test(e.what));
  const g = assignmentsWhole.find((e) => e.kind === 'getDocs');
  const listens = assignmentsWhole.filter((e) => e.kind === 'listen');
  if (listens[0]) out.push(['row2 sign-in hold (assignments)', listens[0]]);
  if (g) out.push(['row1 fetchAssignments', g]);
  if (listens[1]) out.push(['row3 live list (useAssignmentListeners)', listens[1]]);
  L.filter((e) => /^list classes( where district == .*)?$/.test(e.what)).forEach((e) => out.push(['row4 fetchClasses', e]));
  L.filter((e) => /^list grades( where district == .*)?$/.test(e.what) || /^list grades where assignedTeacherEmail/.test(e.what)).forEach((e) => out.push([/assignedTeacherEmail/.test(e.what) ? 'row5 roster (teacher: owner-tied branch)' : 'row5 roster, whole (root)', e]));
  L.filter((e) => /^list studentAssignmentOverrides where classId/.test(e.what) || /^list studentAssignmentOverrides where authorizedTeacherEmails/.test(e.what)).forEach((e) => out.push([/authorizedTeacherEmails/.test(e.what) ? 'row7 controls (teacher: owner-tied branch)' : 'row7 controls (root branch)', e]));
  L.filter((e) => /^list assignments where assignedClassIds/.test(e.what)).forEach((e) => out.push([`row8 student class list (${e.kind})`, e]));
  return out;
};
for (const r of runs) {
  const t = r.t || {};
  const ready = (t.readyCalls || [])[0];
  console.log(`\n### phase ${r.phase} | ${r.build.toUpperCase()} (queries ${r.switches.queries ? 'ON' : 'off'}) | ${r.who}`);
  console.log(`  sign-in resolved +${t.signedInAt - t.signInAt}ms; hydration's token wait: ${!r.switches.queries ? 'none (queries switch off: hydrateSession does not wait)' : ready ? `called at +${ready.start - t.signInAt}ms after sign-in began, waited ${ready.end - ready.start}ms, district field ${JSON.stringify(ready.field)}` : 'not called (switch off)'}`);
  console.log(`  nav: ${r.gradesTab}; callables: ${[...new Set(r.callables)].join(', ')}; console errors: ${r.errors.length}`);
  for (const [label, e] of rows(r)) console.log(`  ${label.padEnd(44)} ${e.what}\n  ${' '.repeat(44)} => ${fmt(last(e))}`);
  for (const b of r.builders) console.log(`  [builder] ${b.label.padEnd(34)} ${b.what}\n  ${' '.repeat(44)} => ${fmt(b.error ? `ERROR ${b.error}` : b.ids)}`);
  const errs = r.log.filter((e) => e.error && !/builders/.test(e.from));
  if (errs.length) console.log(`  other refused reads: ${errs.map((e) => `${e.what}: ${e.error}`).join('; ')}`);
  if (r.errors.length) console.log(`  console: ${r.errors.slice(0, 4).join(' || ')}`);
}
console.log('\noffsite requests (all blocked):', JSON.stringify(offsite));
