// THE ISOLATION MATRIX, GENERATED (docs/plans/2026-12-10-district-rules-enforcement-design.md,
// "the matrix"; docs/plans/2026-12-10-rules-isolation-today.md).
//
// For every collection path the tenancy inventory lists and every one
// firestore.rules has a match for, a record seeded as district A's, and the
// cases: each kind of person, once belonging to district A and once to
// district B, trying get, list, create, update and delete on it.
//
// THREE COLUMNS PER PERSON. district A's own person; the same sign-in
// carrying district B; and, for a student, a teacher and an administrator, a
// DIFFERENT person of district B (another uid, email and student id, with a
// roster row and a class of their own in district B). The second column
// measures what only a district check can close; the third what the
// owner-tie already refuses today. The root administrator is one account and
// a signed-out visitor no account, so they have no third column.
//
// THE FIRST TWO COLUMNS DIFFER BY ONE THING. The district B person is the SAME
// sign-in (same uid, email, student id) with `district: district-b` on the
// token instead of `district: district-a`. So the matrix measures exactly
// whether a rule looks at the district, and nothing else: a district B
// "allowed" is a request the district check must refuse (design, point 4:
// even a student reaching their own record gets the check, "so the test in
// the matrix has no exceptions").
//
// Pure: no emulator, no Firebase SDK. The emulator runner
// (helpers/districtIsolationRunner.mjs) runs what this builds;
// tests/platform/districtIsolationMatrixCoverage.test.mjs checks it without one.

import { DISTRICT_FIELD, placeIsStamped } from '../../../functions/shared/districtTenancy.mjs';

export const DISTRICT_A = 'district-a';
export const DISTRICT_B = 'district-b';
export const DISTRICTS = Object.freeze({ districtA: DISTRICT_A, districtB: DISTRICT_B });
export const OPERATIONS = Object.freeze(['get', 'list', 'create', 'update', 'delete']);
/**
 * What the rules decided. A list the rules accept is `allowed` when district
 * A's record came back, and `allowedWithoutTheRecord` when the query (one that
 * names the person asking) is accepted but returns none of it: open to that
 * person, but not a way to district A's record.
 */
export const OUTCOMES = Object.freeze({ ALLOWED: 'allowed', ALLOWED_WITHOUT_THE_RECORD: 'allowedWithoutTheRecord', REFUSED: 'refused' });
/** Any outcome but a refusal: a cell the district check must close when it is district B's. */
export const isOpen = (outcome) => outcome === OUTCOMES.ALLOWED || outcome === OUTCOMES.ALLOWED_WITHOUT_THE_RECORD;

/** The kinds of person, as today's rules can tell them apart. `admin` without `rootAdmin` is a teacher to today's rules. */
export const PERSONS = Object.freeze([
  Object.freeze({
    kind: 'student', uid: 'uid-student', claims: { role: 'student', studentId: 'S_A' },
    other: { uid: 'uid-student-b', claims: { role: 'student', studentId: 'S_B' } },
  }),
  Object.freeze({
    kind: 'teacher', uid: 'uid-teacher', claims: { role: 'teacher', email: 'teacher.a@example.test' },
    other: { uid: 'uid-teacher-b', claims: { role: 'teacher', email: 'teacher.b@example.test' } },
  }),
  // An administrator claim without rootAdmin: a teacher to today's rules. It carried `districtAdmin: true` before the
  // label meant anything; the label is now the district administrator's own person, below, so that this person's
  // cells stay exactly what they were (the district-admin plan's slice R adds rows, and changes none).
  Object.freeze({
    kind: 'administrator', uid: 'uid-admin', claims: { role: 'teacher', admin: true, email: 'district.admin@example.test' },
    other: { uid: 'uid-admin-b', claims: { role: 'teacher', admin: true, email: 'district.admin.b@example.test' } },
  }),
  // A district's administrator (slice R of docs/plans/2026-12-17-district-admin-build-plan.md): the server's label from a
  // staff record's roles, with the district label each column gives. Let in where today's administrator is, on records
  // of their own district only.
  Object.freeze({
    kind: 'districtAdministrator', uid: 'uid-district-admin', claims: { role: 'teacher', districtAdmin: true, email: 'district.administrator@example.test' },
    other: { uid: 'uid-district-admin-b', claims: { role: 'teacher', districtAdmin: true, email: 'district.administrator.b@example.test' } },
  }),
  Object.freeze({ kind: 'rootAdministrator', uid: 'uid-root', claims: { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test' } }),
  Object.freeze({ kind: 'signedOut', uid: null, claims: null }),
]);
export const PERSON_KINDS = Object.freeze(PERSONS.map(({ kind }) => kind));

/** The columns of the table. */
export const COLUMNS = Object.freeze({ districtA: 'district A', districtB: 'district B, the same sign-in', districtBOther: 'district B, a different person' });
/** The columns a kind of person has: the third only where there can be a different person. */
export const columnsFor = (kind) => (PERSONS.find((person) => person.kind === kind)?.other
  ? ['districtA', 'districtB', 'districtBOther'] : ['districtA', 'districtB']);

/** Everyone who asks, one entry per column: { kind, column, district, person } with person = { kind, uid, claims }. */
export const ASKERS = Object.freeze(PERSONS.flatMap((person) => [
  { kind: person.kind, column: 'districtA', district: DISTRICT_A, person },
  { kind: person.kind, column: 'districtB', district: DISTRICT_B, person },
  ...(person.other ? [{ kind: person.kind, column: 'districtBOther', district: DISTRICT_B, person: { kind: person.kind, ...person.other } }] : []),
]));

/** What a seed's functions are told about the person asking. Signed out has no district: its two columns are the same request. */
export const whoIs = (person, district) => Object.freeze({
  kind: person.kind,
  uid: person.uid,
  email: person.claims?.email ?? null,
  studentId: person.claims?.studentId ?? null,
  district: person.claims ? district : null,
});

/** The token claims of a person in a district. */
export const claimsFor = (person, district) => (person.claims ? { ...person.claims, [DISTRICT_FIELD]: district } : null);

// ---------------------------------------------------------------------------
// firestore.rules, read for its collection paths and for which grant anything.

const withoutComments = (text) => String(text ?? '')
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, '$1');

/**
 * Every collection path the rules have a match for (`parent/child` down the
 * nesting, wildcards dropped), and for each, whether a match block naming it
 * as its last collection holds an `allow` whose condition is anything but
 * `false`. A `{document=**}` block under a path counts for that path.
 *
 *   Map(path -> { grants: boolean })
 */
export const rulesPathGrants = (rulesText) => {
  const header = String.raw`\bmatch\s+((?:\/(?:[A-Za-z_]\w*|\{[^}]+\}))+)\s*\{`;
  const allowRe = String.raw`\ballow\s+[a-z,\s]+?(?::\s*if\s+([^;]+?))?\s*;`;
  const found = new Map();
  const open = [];
  let depth = 0;
  const tokens = new RegExp(`${header}|${allowRe}|[{}]`, 'g');
  for (const match of withoutComments(rulesText).matchAll(tokens)) {
    const [token, path, condition] = match;
    if (token.startsWith('allow')) {
      const here = open[open.length - 1];
      if (here?.path && String(condition ?? 'true').replace(/\s+/g, ' ').trim() !== 'false') found.get(here.path).grants = true;
      continue;
    }
    if (token === '}') {
      if (open.length && open[open.length - 1].depth === depth) open.pop();
      depth -= 1;
      continue;
    }
    depth += 1;
    if (token === '{') continue;
    if (/^\/databases\/\{[^}]+\}\/documents$/.test(path)) {
      open.push({ depth, chain: [], path: null });
      continue;
    }
    const chain = open.length ? [...open[open.length - 1].chain] : [];
    for (const segment of path.split('/').filter((part) => part && !part.startsWith('{'))) {
      chain.push(segment);
      const key = chain.join('/');
      if (!found.has(key)) found.set(key, { grants: false });
    }
    open.push({ depth, chain, path: chain.length ? chain.join('/') : null });
  }
  return found;
};

// ---------------------------------------------------------------------------
// The generator.

const GENERIC_ID = 'record-a';
const valueOf = (value, ctx) => (typeof value === 'function' ? value(ctx) : value);

/**
 * The default query each kind of person makes to list a collection: the one
 * that names them by the record's own owner fields, as the app's queries do.
 * The root administrator and a signed-out visitor ask for everything.
 */
export const defaultListConstraints = (data, who) => {
  if (who.kind === 'student' && Object.hasOwn(data, 'studentId')) return [['studentId', '==', who.studentId]];
  if (who.kind === 'teacher' || who.kind === 'administrator' || who.kind === 'districtAdministrator') {
    if (Array.isArray(data.authorizedTeacherEmails)) return [['authorizedTeacherEmails', 'array-contains', who.email]];
    for (const field of ['teacherEmail', 'assignedTeacherEmail', 'teacherOfRecord']) {
      if (Object.hasOwn(data, field)) return [[field, '==', who.email]];
    }
    if (Object.hasOwn(data, 'ownerUid')) return [['ownerUid', '==', who.uid]];
  }
  return [];
};

const genericData = () => ({ studentId: 'S_A', classId: 'class-a', teacherEmail: 'teacher.a@example.test', authorizedTeacherEmails: ['teacher.a@example.test'], note: 'server-held' });

/**
 * The matrix: { collections: [entry], notSeeded: [{ path, why }], problems: [sentence] }.
 *
 *   collections  path -> scope (the tenancy inventory)
 *   rulesText    firestore.rules
 *   seeds        path -> generic / record / notSeeded (helpers/districtIsolationSeeds.mjs)
 *   world        ctx -> [[path, data]] the documents other rules read
 *
 * Each entry: { path, scope, stamped, grants, kind, docPath(ctx), collectionPath(ctx),
 * seed(ctx), create(ctx, who), update(ctx, who), list(ctx, who) }. `seed` and
 * `create` carry district A's stamp on a top-level district collection
 * (placeIsStamped, the same decision the server's stamp makes).
 *
 * A problem is any path with no entry, an entry for a path neither lists, or
 * a generic entry on a path whose rules grant something (that record would
 * prove nothing about the grant).
 */
export const buildIsolationMatrix = ({ collections, rulesText, seeds, world }) => {
  const rules = rulesPathGrants(rulesText);
  const paths = [...new Set([...Object.keys(collections), ...rules.keys()])].sort();
  const problems = [];
  const entries = [];
  const notSeeded = [];

  rules.forEach((_, path) => {
    if (!Object.hasOwn(collections, path)) problems.push(`firestore.rules has a match for ${path}, which the tenancy inventory does not list`);
  });
  Object.keys(seeds).filter((path) => !paths.includes(path)).forEach((path) => {
    problems.push(`the isolation seeds list ${path}, which neither the tenancy inventory nor firestore.rules has: remove it`);
  });

  for (const path of paths) {
    const seed = seeds[path];
    const grants = rules.get(path)?.grants ?? false;
    if (!seed) {
      problems.push(`${path} has no entry in the isolation seeds (tests/rules/helpers/districtIsolationSeeds.mjs): give it a valid district A record, or say generic / NOT YET SEEDED and why`);
      continue;
    }
    if (!['generic', 'record', 'notSeeded'].includes(seed.kind) || !String(seed.why ?? (seed.kind === 'record' ? 'x' : '')).trim()) {
      problems.push(`${path}: an isolation seed is generic(why), record({...}) or notSeeded(why), with its reason`);
      continue;
    }
    if (seed.kind === 'notSeeded') {
      notSeeded.push({ path, why: seed.why });
      continue;
    }
    if (seed.kind === 'generic' && grants) {
      // Still measured (the table then shows what opened), but reported: the record proves nothing about the grant.
      problems.push(`${path}: firestore.rules grants something on it, so a generic record proves nothing; give it a record({...}) a district A person can reach`);
    }
    if (seed.kind === 'record' && typeof seed.data !== 'function') {
      problems.push(`${path}: a record seed needs data(ctx)`);
      continue;
    }

    const segments = path.split('/');
    const name = segments[segments.length - 1];
    const parentSeed = segments.length > 1 ? seeds[segments.slice(0, -1).join('/')] : null;
    const parentDoc = (ctx) => {
      if (segments.length === 1) return null;
      if (seed.parent) return valueOf(seed.parent, ctx);
      const parentId = parentSeed?.kind === 'record' && parentSeed.id ? valueOf(parentSeed.id, ctx) : GENERIC_ID;
      return `${segments.slice(0, -1).join('/')}/${parentId}`;
    };
    const collectionPath = (ctx) => (segments.length === 1 ? name : `${parentDoc(ctx)}/${name}`);
    const docPath = (ctx) => `${collectionPath(ctx)}/${seed.id ? valueOf(seed.id, ctx) : GENERIC_ID}`;
    const stamped = placeIsStamped(path.split('/')[0]) && segments.length === 1;
    const stamp = (data) => (stamped ? { ...data, [DISTRICT_FIELD]: DISTRICT_A } : data);
    const raw = seed.kind === 'generic' ? genericData : seed.data;

    entries.push(Object.freeze({
      path,
      scope: collections[path] ?? null,
      stamped,
      grants,
      kind: seed.kind,
      docPath,
      collectionPath,
      /** The record as seeded (rules off). `unstamped` drops the district, for the stamp-only probe. */
      seed: (ctx, { unstamped = false } = {}) => (unstamped ? raw(ctx) : stamp(raw(ctx))),
      create: (ctx, who, { unstamped = false } = {}) => {
        const data = seed.create ? seed.create(ctx, who) : raw(ctx);
        return unstamped ? data : stamp(data);
      },
      update: (ctx, who) => (seed.update ? seed.update(ctx, who) : { matrixNote: 'changed by the isolation matrix' }),
      list: (ctx, who) => (seed.list ? (seed.list(who) ?? []) : defaultListConstraints(raw(ctx), who)),
    }));
  }
  return { collections: entries, notSeeded, problems, worldPaths: (ctx) => world(ctx).map(([at]) => at) };
};

/** The world documents, stamped where the server would stamp them. */
export const stampedWorld = (world, ctx) => world(ctx).map(([path, data]) => {
  const segments = path.split('/');
  const stamped = segments.length === 2 && placeIsStamped(segments[0]);
  // A world document of district B's says so itself.
  return [path, stamped ? { [DISTRICT_FIELD]: DISTRICT_A, ...data } : data];
});

// ---------------------------------------------------------------------------
// The expectation table: { collections: { path: { op: { kind: { districtA, districtB[, districtBOther] } } } }, ... }

/** Every (path, op, kind, district) cell the table must hold, for the paths given. */
export const tableCells = (paths) => paths.flatMap((path) => OPERATIONS.flatMap((op) => PERSON_KINDS.flatMap((kind) => columnsFor(kind).map((district) => ({ path, op, kind, district })))));

/** Differences between two tables, as sentences, both directions. */
export const tableDifferences = (expected, measured) => {
  const lines = [];
  const paths = [...new Set([...Object.keys(expected.collections ?? {}), ...Object.keys(measured.collections ?? {})])].sort();
  for (const { path, op, kind, district } of tableCells(paths)) {
    const want = expected.collections?.[path]?.[op]?.[kind]?.[district];
    const got = measured.collections?.[path]?.[op]?.[kind]?.[district];
    if (want !== got) lines.push(`${path} ${op} by a ${kind} (${COLUMNS[district]}): the table says ${want ?? 'nothing'}, the rules say ${got ?? 'nothing'}`);
  }
  for (const key of ['notYetSeeded', 'refusedOnlyForTheStamp']) {
    const want = JSON.stringify(sortedKeys(expected[key] ?? {}));
    const got = JSON.stringify(sortedKeys(measured[key] ?? {}));
    if (want !== got) lines.push(`${key}: the table says ${want}, the run says ${got}`);
  }
  return lines;
};

/** Which group a collection's district B cells fall in, by its scope. */
const GROUPS = Object.freeze({
  district: 'district', // a district's records: the district check must close every district B "allowed"
  districtSettings: 'settings', // one document per name, one district's: with the switch on refused to every other (sharedSettingIsCallers); a district's own copy has its own path (priorities item 21)
  platform: 'platform', // the same for every district: stays open to every district's people by design
});
const groupOf = (scope) => GROUPS[scope] ?? GROUPS.district;

/** Plain-words summary of a table. */
export const summarizeTable = (table) => {
  const paths = Object.keys(table.collections).sort();
  const cells = tableCells(paths);
  const outcome = ({ path, op, kind, district }) => table.collections[path][op][kind][district];
  const caseCount = paths.length * OPERATIONS.length * PERSON_KINDS.length;
  const refusedForEveryone = paths.filter((path) => cells.filter((cell) => cell.path === path).every((cell) => outcome(cell) === OUTCOMES.REFUSED));
  const districtBAllowed = cells.filter((cell) => cell.district === 'districtB' && isOpen(outcome(cell)));
  const otherAllowed = cells.filter((cell) => cell.district === 'districtBOther' && isOpen(outcome(cell)));
  const otherReaches = otherAllowed.filter((cell) => outcome(cell) === OUTCOMES.ALLOWED);
  const otherOnDistrict = otherReaches.filter(({ path }) => groupOf(table.scopes?.[path] ?? null) === GROUPS.district);
  // Side by side, for the kinds that have all three columns.
  const threeColumnKinds = PERSON_KINDS.filter((kind) => columnsFor(kind).length === 3);
  const onDistrict = (column, accept) => cells.filter((cell) => cell.district === column && threeColumnKinds.includes(cell.kind)
    && accept(outcome(cell)) && groupOf(table.scopes?.[cell.path] ?? null) === GROUPS.district).length;
  const sideBySide = Object.fromEntries(['districtA', 'districtB', 'districtBOther'].map((column) => [column, {
    open: onDistrict(column, isOpen),
    reachesTheRecord: onDistrict(column, (value) => value === OUTCOMES.ALLOWED),
  }]));
  const districtAAllowed = cells.filter((cell) => cell.district === 'districtA' && isOpen(outcome(cell)));
  const byCollection = new Map();
  districtBAllowed.forEach(({ path, op, kind }) => {
    if (!byCollection.has(path)) byCollection.set(path, []);
    byCollection.get(path).push(`${op}:${kind}`);
  });
  const ranked = [...byCollection.entries()]
    .map(([path, opens]) => ({ path, scope: table.scopes?.[path] ?? null, count: opens.length, opens }))
    .sort((a, b) => b.count - a.count || a.path.localeCompare(b.path));
  const inGroup = (group) => ranked.filter(({ scope }) => groupOf(scope) === group);
  const count = (rows) => rows.reduce((sum, { count: n }) => sum + n, 0);
  const worstFirst = inGroup(GROUPS.district);
  const settingsOpen = inGroup(GROUPS.districtSettings);
  const platformOpen = inGroup(GROUPS.platform);
  const districtPaths = paths.filter((path) => groupOf(table.scopes?.[path] ?? null) === GROUPS.district);
  return {
    collections: paths.length,
    districtCollections: districtPaths.length,
    cases: caseCount,
    requests: cells.length,
    refusedForEveryone: refusedForEveryone.length,
    refusedForEveryoneCases: refusedForEveryone.length * OPERATIONS.length * PERSON_KINDS.length,
    districtAAllowed: districtAAllowed.length,
    districtBAllowed: districtBAllowed.length,
    districtBAllowedToClose: count(worstFirst),
    districtBAllowedSettings: count(settingsOpen),
    districtBAllowedPlatform: count(platformOpen),
    differentPersonAllowed: otherAllowed.length,
    differentPersonReaches: otherReaches.length,
    differentPersonAllowedOnDistrict: otherOnDistrict.length,
    differentPersonOnDistrictByCollection: countBy(otherOnDistrict.map(({ path }) => path)),
    sideBySide,
    worstFirst,
    settingsOpen,
    platformOpen,
    notYetSeeded: Object.entries(table.notYetSeeded ?? {}).map(([path, why]) => ({ path, why })),
    refusedOnlyForTheStamp: table.refusedOnlyForTheStamp ?? {},
  };
};

function countBy(values) {
  const counts = {};
  values.forEach((value) => { counts[value] = (counts[value] ?? 0) + 1; });
  return counts;
}

const rowLines = (rows) => rows.map(({ path, count, opens }) => `  ${String(count).padStart(2)}  ${path}  (${opens.join(', ')})`);

/** The summary as the lines the test prints. */
export const summaryLines = (summary) => [
  `District isolation matrix: ${summary.collections} collection paths (${summary.districtCollections} of them a district's or a district's own record), ${summary.cases} collection-operation-person cases, ${summary.requests} requests (each case as district A's own person and as the same sign-in in district B; for a student, a teacher and an administrator also as a different person of district B).`,
  `Refused for everyone today (server only): ${summary.refusedForEveryone} collection paths, ${summary.refusedForEveryoneCases} cases.`,
  `District A people allowed today: ${summary.districtAAllowed}. The same people signed in to district B, on district A's records, allowed today: ${summary.districtBAllowed}:`,
  `  ${summary.districtBAllowedToClose} on a district's records (the rules change must close every one), ${summary.districtBAllowedSettings} on the shared settings documents (refused with the switch on; a district's own copy has its own path), ${summary.districtBAllowedPlatform} on the platform's own (open to every district by design).`,
  `A student, a teacher and an administrator, side by side, on a district's records (requests the rules accept / of them reaching district A's record): district A's own people ${summary.sideBySide.districtA.open} / ${summary.sideBySide.districtA.reachesTheRecord}; the same sign-in carrying district B ${summary.sideBySide.districtB.open} / ${summary.sideBySide.districtB.reachesTheRecord}; a different person of district B ${summary.sideBySide.districtBOther.open} / ${summary.sideBySide.districtBOther.reachesTheRecord}.`,
  `A different person of district B: ${summary.differentPersonAllowed} requests accepted, ${summary.differentPersonReaches} of them reaching district A's record, ${summary.differentPersonAllowedOnDistrict} on a district's records: ${Object.entries(summary.differentPersonOnDistrictByCollection).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([path, n]) => `${path} ${n}`).join(', ') || 'none'}.`,
  'What the same sign-in carrying district B can do to a district A record today, by collection, worst first:',
  ...rowLines(summary.worstFirst),
  'The shared settings documents:',
  ...rowLines(summary.settingsOpen),
  'The platform\'s own collections (stay open):',
  ...rowLines(summary.platformOpen),
  `Refused today only because the record carries its district (district A cells the rules change must OPEN): ${Object.entries(summary.refusedOnlyForTheStamp).map(([path, ops]) => `${path} (${Object.entries(ops).map(([op, kinds]) => `${op} by ${kinds.join(', ')}`).join('; ')})`).join('; ') || 'none'}.`,
  `NOT YET SEEDED: ${summary.notYetSeeded.length ? summary.notYetSeeded.map(({ path, why }) => `${path} (${why})`).join('; ') : 'none'}.`,
];

/** The table as the checked-in file: stable order, one line per person. */
export const renderTable = (table) => {
  const lines = ['{'];
  lines.push(`  "about": ${JSON.stringify(table.about)},`);
  lines.push(`  "persons": ${JSON.stringify(PERSON_KINDS)},`);
  lines.push(`  "operations": ${JSON.stringify(OPERATIONS)},`);
  lines.push(`  "districts": ${JSON.stringify(DISTRICTS)},`);
  lines.push(`  "columns": ${JSON.stringify(COLUMNS)},`);
  lines.push(`  "notYetSeeded": ${JSON.stringify(table.notYetSeeded ?? {}, null, 2).replace(/\n/g, '\n  ')},`);
  lines.push(`  "refusedOnlyForTheStamp": ${JSON.stringify(sortedKeys(table.refusedOnlyForTheStamp ?? {}))},`);
  lines.push('  "collections": {');
  const paths = Object.keys(table.collections).sort();
  paths.forEach((path, p) => {
    lines.push(`    ${JSON.stringify(path)}: {`);
    lines.push(`      "scope": ${JSON.stringify(table.scopes?.[path] ?? null)},`);
    OPERATIONS.forEach((op, o) => {
      lines.push(`      ${JSON.stringify(op)}: {`);
      PERSON_KINDS.forEach((kind, k) => {
        const cell = table.collections[path][op][kind];
        const columns = columnsFor(kind).map((column) => `${JSON.stringify(column)}: ${JSON.stringify(cell[column])}`).join(', ');
        lines.push(`        ${JSON.stringify(kind)}: { ${columns} }${k < PERSON_KINDS.length - 1 ? ',' : ''}`);
      });
      lines.push(`      }${o < OPERATIONS.length - 1 ? ',' : ''}`);
    });
    lines.push(`    }${p < paths.length - 1 ? ',' : ''}`);
  });
  lines.push('  }');
  lines.push('}');
  return `${lines.join('\n')}\n`;
};

/** Read a rendered table back: the scopes sit beside each collection's cells. */
export const parseTable = (text) => {
  const raw = JSON.parse(text);
  const scopes = {};
  const collections = {};
  Object.entries(raw.collections ?? {}).forEach(([path, { scope, ...ops }]) => {
    scopes[path] = scope;
    collections[path] = ops;
  });
  return { ...raw, scopes, collections };
};

function sortedKeys(value) {
  if (Array.isArray(value) || !value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortedKeys(value[key])]));
}

export const TABLE_ABOUT = 'What today\'s firestore.rules allow, measured in the Firestore emulator by tests/rules/districtIsolationMatrix.test.mjs. Generated: node scripts/generate-district-isolation-matrix.mjs --write (inside the emulator). Do not edit by hand. Columns: districtA, the own person of district A; districtB, the same sign-in with district-b on the token; districtBOther (a student, a teacher and an administrator only), a different person of district B. The day the rules check the district, every districtB "allowed" on a district collection must become "refused", districtBOther may only become stricter, and no districtA cell may change, except the creates and updates listed in refusedOnlyForTheStamp, which must become "allowed".';

export const ENFORCED_ABOUT = 'What the rules allow with their district switch ON (platformFlags/districtTenancy.enforced == true), measured in the Firestore emulator by tests/rules/districtIsolationMatrixEnforced.test.mjs; lists of a district\'s top-level records ask by district, as the browser must first (item 10). Generated: node scripts/generate-district-isolation-matrix.mjs --flag true --write (inside the emulator). Do not edit by hand. Every districtB and districtBOther cell on a district\'s records must be refused, and every districtA cell must equal tests/rules/districtIsolationMatrix.expected.json.';
