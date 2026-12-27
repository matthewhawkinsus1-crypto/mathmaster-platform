// WHOSE DATA IS IT? (tests/platform/tenancy/tenancyInventory.mjs)
//
// Step 0 of the tenancy design (docs/plans/2026-12-07-district-tenancy-design.md,
// sections 6 and 7.3): every collection and every deployed function is
// classified as a district's or the platform's, and that list cannot fall
// behind the code. These cases fail CLOSED: a collection added to
// firestore.rules, a collection the server starts to use, or a new Cloud
// Function fails here until someone says whose it is.
//
// The checks are pure functions (helpers/tenancyCoverage.mjs), run twice: on
// made-up inventories, to show each gap is reported, and on the real one
// against the real code, expecting none.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  DISTRICT_COLLECTIONS,
  DISTRICT_SETTINGS_DOCS,
  PLATFORM_COLLECTION_REASONS,
  PLATFORM_SETTINGS_DOCS,
  TENANCY_COLLECTIONS,
  TENANCY_FUNCTIONS,
  TENANCY_SCOPES,
  UNDECIDED_COLLECTION_QUESTIONS,
  isDistrictCollection,
  tenancyFunctionScope,
  tenancyScopeOf,
} from './tenancy/tenancyInventory.mjs';
import { SHARED_SETTINGS_DOCS } from '../../functions/shared/sharedSettingsDocs.mjs';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { rulesCollections } from './firestoreRulesCollectionCoverage.test.mjs';
import { withoutComments } from './helpers/districtNameScan.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { collectionCalls, serverCollectionNames, serverSources, stringConstants } from './helpers/serverCollections.mjs';
import { stripComments } from './helpers/stripComments.mjs';
import { collectionInventoryProblems, functionInventoryProblems } from './helpers/tenancyCoverage.mjs';

const RULES_TEXT = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const rulesPaths = () => [...rulesCollections(RULES_TEXT).keys()];
const deployedNames = () => listDeployableFunctions().functions.map(({ name }) => name);

const SCOPES = TENANCY_SCOPES;
const tiny = (overrides = {}) => ({
  scopes: SCOPES,
  collections: { grades: 'district', 'grades/notes': 'district', bank: 'platform', library: 'undecided' },
  platformReasons: { bank: 'Shared content.' },
  undecided: { library: 'Q3' },
  rulesPaths: ['grades', 'grades/notes', 'bank', 'library'],
  serverNames: ['grades', 'notes'],
  ...overrides,
});

test('a complete inventory has nothing wrong with it', () => {
  assert.deepEqual(collectionInventoryProblems(tiny()), []);
});

test('a collection in the rules, or one the server uses, fails until the inventory lists it', () => {
  const fromRules = collectionInventoryProblems(tiny({ rulesPaths: ['grades', 'grades/notes', 'bank', 'library', 'newThing'] }));
  assert.equal(fromRules.length, 1);
  assert.match(fromRules[0], /firestore\.rules has a match for newThing/);

  const nested = collectionInventoryProblems(tiny({ rulesPaths: ['grades', 'grades/notes', 'grades/extra', 'bank', 'library'] }));
  assert.match(nested.join('\n'), /match for grades\/extra/);

  const fromServer = collectionInventoryProblems(tiny({ serverNames: ['grades', 'notes', 'serverOnlyThing'] }));
  assert.equal(fromServer.length, 1);
  assert.match(fromServer[0], /the server uses the collection serverOnlyThing/);
});

test('an entry nothing names any more, an unknown scope, and a subcollection at odds with its parent are each reported', () => {
  const stale = collectionInventoryProblems(tiny({ rulesPaths: ['grades', 'grades/notes', 'bank'] }));
  assert.deepEqual(stale.map((line) => line.split(' ')[0]), ['library']);
  assert.match(stale[0], /remove it/);

  const badScope = collectionInventoryProblems(tiny({ collections: { ...tiny().collections, grades: 'everyone', 'grades/notes': 'everyone' } }));
  assert.equal(badScope.filter((line) => /has the scope "everyone"/.test(line)).length, 2);

  const atOdds = collectionInventoryProblems(tiny({ collections: { ...tiny().collections, 'grades/notes': 'platform' } }));
  assert.match(atOdds.join('\n'), /grades\/notes is platform but its parent grades is district/);

  const orphan = collectionInventoryProblems(tiny({ collections: { 'grades/notes': 'district', bank: 'platform', library: 'undecided' }, rulesPaths: ['grades/notes', 'bank', 'library'] }));
  assert.match(orphan.join('\n'), /grades\/notes is listed but its parent grades is not/);
});

test('a platform collection must say why, and an undecided one must name its open question', () => {
  assert.match(collectionInventoryProblems(tiny({ platformReasons: {} })).join('\n'), /bank is a platform collection with no reason/);
  assert.match(collectionInventoryProblems(tiny({ platformReasons: { bank: '  ' } })).join('\n'), /bank is a platform collection with no reason/);
  assert.match(collectionInventoryProblems(tiny({ platformReasons: { bank: 'Shared.', grades: 'No.' } })).join('\n'), /explains grades, which is not a platform collection/);
  assert.match(collectionInventoryProblems(tiny({ undecided: {} })).join('\n'), /library is undecided but names no open question/);
  assert.match(collectionInventoryProblems(tiny({ undecided: { library: 'later' } })).join('\n'), /library is undecided but names no open question/);
  assert.match(collectionInventoryProblems(tiny({ undecided: { library: 'Q3', grades: 'Q3' } })).join('\n'), /lists grades, which is not an undecided collection/);
});

test('a function that is deployed but not listed, listed but not deployed, listed twice, or excused without a reason is reported', () => {
  const functions = { platform: { buildInfo: 'Which build.' }, beforeDistrict: { signIn: 'Before sign-in.' }, district: ['saveGrade'] };
  assert.deepEqual(functionInventoryProblems({ functions, deployed: ['buildInfo', 'signIn', 'saveGrade'] }), []);
  assert.match(functionInventoryProblems({ functions, deployed: ['buildInfo', 'signIn', 'saveGrade', 'brandNew'] }).join('\n'), /Cloud Function brandNew is not in the tenancy inventory/);
  assert.match(functionInventoryProblems({ functions, deployed: ['buildInfo', 'signIn'] }).join('\n'), /saveGrade is in the tenancy inventory but is no longer deployed/);
  assert.match(functionInventoryProblems({ functions: { ...functions, district: ['saveGrade', 'signIn'] }, deployed: ['buildInfo', 'signIn', 'saveGrade'] }).join('\n'), /signIn is listed twice \(beforeDistrict and district\)/);
  assert.match(functionInventoryProblems({ functions: { ...functions, platform: { buildInfo: '' } }, deployed: ['buildInfo', 'signIn', 'saveGrade'] }).join('\n'), /buildInfo is listed as platform with no reason/);
});

test('the server scan reads literals, constants, constants of another module and keys of a constants object; comments are not code', () => {
  const sources = [
    { path: 'a.js', code: withoutComments('const THINGS_COLLECTION = "things";\nconst COLLECTIONS = Object.freeze({ LEDGER: \'ledger\', ALIAS: THINGS_COLLECTION, });\n// db.collection("commentedOut")\n') },
    { path: 'b.js', code: 'db.collection("grades").doc(id).collection(\'notes\'); db.collectionGroup(`items`); db.collection(THINGS_COLLECTION); db.collection(lib.auth.THINGS_COLLECTION).doc(x); db.collection(COLLECTIONS.LEDGER); db.collection(COLLECTIONS.ALIAS); db.collection(UNKNOWN_ONE); db.collection(a.commentedOut);' },
  ];
  const { names, unresolved } = serverCollectionNames(sources);
  assert.deepEqual([...names.keys()].sort(), ['grades', 'items', 'ledger', 'notes', 'things']);
  assert.deepEqual([...unresolved.keys()], ['UNKNOWN_ONE']);
  assert.deepEqual(collectionCalls('x.collection("grades")', stringConstants(sources)), [{ name: 'grades', literal: true, spelling: 'grades' }]);
  // A document addressed by its whole path names its collections: a literal, a template with ids in it, and a path constant (its own file's, or reached through a module).
  const byPath = serverCollectionNames([
    { path: 'p.js', code: 'const LEASE_DOCUMENT = "queueState/drain"; db.doc(LEASE_DOCUMENT); db.doc(`grades/${id}/notes/${n}`); db.doc("adminThing/one").get(); db.doc(ref); ref.doc(id); db.doc(lib.LEASE_DOCUMENT);' },
  ]);
  assert.deepEqual([...byPath.names.keys()].sort(), ['adminThing', 'grades', 'notes', 'queueState']);
  assert.deepEqual([...byPath.unresolved.keys()], []);
  // Two files may use one constant name for different collections: each file's own wins inside it.
  const clash = serverCollectionNames([
    { path: 'one.js', code: 'const SETTINGS = "firstSettings"; db.collection(SETTINGS);' },
    { path: 'two.js', code: 'const SETTINGS = "secondSettings"; db.collection(SETTINGS); db.collection(other.SETTINGS);' },
    { path: 'three.js', code: 'db.collection(lib.SETTINGS);' },
  ]);
  assert.deepEqual(clash.names.get('firstSettings'), ['one.js', 'three.js']);
  assert.deepEqual(clash.names.get('secondSettings'), ['two.js']);
});

test('every collection in firestore.rules and every collection the server names is classified, and nothing listed is stale', () => {
  const { names, unresolved } = serverCollectionNames();
  assert.deepEqual([...unresolved.keys()], [], 'a collection named through a constant this scan cannot resolve would escape the inventory: declare it as a string constant');
  assert.ok(names.size > 100 && rulesPaths().length > 100, 'the scan found the code base');
  assert.deepEqual(collectionInventoryProblems({
    collections: TENANCY_COLLECTIONS,
    scopes: TENANCY_SCOPES,
    platformReasons: PLATFORM_COLLECTION_REASONS,
    undecided: UNDECIDED_COLLECTION_QUESTIONS,
    rulesPaths: rulesPaths(),
    serverNames: [...names.keys()],
  }), []);
});

test('the classification says what the tenancy design says', () => {
  ['grades', 'classes', 'assignments', 'studentDirectory', 'teacherDirectory', 'teamsSyncClasses', 'disciplineIncidents', 'familyMessages'].forEach((name) => {
    assert.equal(tenancyScopeOf(name), SCOPES.DISTRICT, name);
    assert.equal(isDistrictCollection(name), true, name);
  });
  ['pathQuestionBank', 'pathCoverage', 'pathReleaseState', 'pathReleaseJobs', 'platformFlags', 'platformHealthDaily', 'platformMigrations'].forEach((name) => {
    assert.equal(tenancyScopeOf(name), SCOPES.PLATFORM, name);
    assert.equal(isDistrictCollection(name), false, name);
  });
  // Q3, decided 2026-12-09: the teacher-written banks (they hold answer keys) are a district's own.
  ['examQuestionBank', 'modelingLabDefinitions'].forEach((name) => {
    assert.equal(tenancyScopeOf(name), SCOPES.DISTRICT, name);
    assert.equal(isDistrictCollection(name), true, name);
  });
  // Nothing is undecided today; a collection that is must still name its question (the test above).
  assert.deepEqual(Object.values(TENANCY_COLLECTIONS).filter((scope) => scope === SCOPES.UNDECIDED), []);
  assert.deepEqual(UNDECIDED_COLLECTION_QUESTIONS, {});
  assert.equal(tenancyScopeOf('settings'), SCOPES.DISTRICT_SETTINGS);
  assert.equal(isDistrictCollection('settings'), false, 'settings move by path, not by a field');
  assert.equal(tenancyScopeOf('grades/responseDetail'), SCOPES.DISTRICT);
  assert.equal(isDistrictCollection('grades/responseDetail'), true, 'a path is judged by its top-level collection');
  // A district's own record is reached by its id, not by a field: it is nobody's "district collection" to filter or stamp.
  assert.equal(tenancyScopeOf('districts'), SCOPES.DISTRICT_RECORD);
  assert.equal(tenancyScopeOf('districts/settings'), SCOPES.DISTRICT_RECORD);
  // A district's own copies of the platform's status documents (functions/shared/sharedSettingsDocs.mjs): beneath its record, like its settings.
  assert.equal(tenancyScopeOf('districts/status'), SCOPES.DISTRICT_RECORD);
  assert.equal(isDistrictCollection('districts'), false);
  assert.ok(!DISTRICT_COLLECTIONS.includes('districts'));
  assert.deepEqual(Object.keys(TENANCY_COLLECTIONS).filter((path) => TENANCY_COLLECTIONS[path] === SCOPES.DISTRICT_RECORD), ['districts', 'districts/settings', 'districts/status']);
  assert.equal(tenancyScopeOf('neverHeardOfIt'), null);
  assert.equal(isDistrictCollection('neverHeardOfIt'), false);
  assert.ok(DISTRICT_COLLECTIONS.includes('grades') && !DISTRICT_COLLECTIONS.includes('pathQuestionBank') && !DISTRICT_COLLECTIONS.includes('settings'));
  assert.ok(DISTRICT_COLLECTIONS.every((name) => !name.includes('/')), 'top-level names only');
});

test('the settings documents are split the way the rules and the server use them', () => {
  const managed = /function teacherManagedSettingsDoc\(docId\)\s*\{\s*return docId in \[([^\]]*)\]/.exec(stripComments(RULES_TEXT));
  assert.ok(managed, 'firestore.rules lists the settings documents a teacher manages');
  const inRules = [...managed[1].matchAll(/'([A-Za-z]+)'/g)].map((match) => match[1]).sort();
  // A class's own choices are the district's too, and the server alone saves them (Q587).
  const savedByServer = ['classPacing', 'skillOverrides', 'weeklyPathGoals'];
  assert.deepEqual(inRules.filter((name) => savedByServer.includes(name)), [], 'no browser writes a class\'s own choices');
  assert.deepEqual([...DISTRICT_SETTINGS_DOCS].sort(), [...inRules, ...savedByServer].sort(), 'the settings a teacher manages are the district\'s own');
  assert.deepEqual(DISTRICT_SETTINGS_DOCS.filter((name) => PLATFORM_SETTINGS_DOCS.includes(name)), []);

  // Every settings document the server reads by a literal id is one or the other. Since the settings design's step 1
  // the server reaches them only through the shared settings accessor, by name; the accessor's map says which
  // name is a document of `settings`. A literal `.collection("settings").doc("…")` is still read too.
  const known = new Set([...DISTRICT_SETTINGS_DOCS, ...PLATFORM_SETTINGS_DOCS]);
  const used = new Set();
  const settingsIdOf = (name) => (SHARED_SETTINGS_DOCS[name]?.[0] === 'settings' ? SHARED_SETTINGS_DOCS[name][1] : null);
  serverSources().forEach(({ code }) => {
    for (const [, , id] of code.matchAll(/\.collection\(\s*["']settings["']\s*\)\s*\.doc\(\s*(["'])([A-Za-z]+)\1\s*\)/g)) used.add(id);
    for (const match of code.matchAll(/(?:(?:get|set)SharedSetting|sharedSettingRef)\(\s*db\s*,\s*["']([A-Za-z]+)["']|txGetSharedSetting\(\s*db\s*,\s*\w+\s*,\s*["']([A-Za-z]+)["']|sharedSettingsDocs\(db\)\.(?:get|set|ref)\(\s*["']([A-Za-z]+)["']|sharedSettingsDocs\(db\)\.txGet\(\s*\w+\s*,\s*["']([A-Za-z]+)["']/g)) {
      const id = settingsIdOf(match[1] || match[2] || match[3] || match[4]);
      if (id) used.add(id);
    }
  });
  // And every document the accessor can reach under `settings` is classified, whether or not a reader names it yet.
  Object.keys(SHARED_SETTINGS_DOCS).map(settingsIdOf).filter(Boolean).forEach((id) => assert.ok(known.has(id), `settings/${id} is in DISTRICT_SETTINGS_DOCS or PLATFORM_SETTINGS_DOCS`));
  assert.ok(used.has('serverGrading') && used.has('classSchedule'), 'the scan found the settings the server reads');
  assert.deepEqual([...used].filter((id) => !known.has(id)), [], 'a settings document the server reads is in neither list: add it to DISTRICT_SETTINGS_DOCS or PLATFORM_SETTINGS_DOCS');
});

test('every deployed Cloud Function is classified, and nothing listed has gone', () => {
  const deployed = deployedNames();
  assert.ok(deployed.length > 200, 'the inventory of deployed functions was read');
  assert.deepEqual(functionInventoryProblems({ functions: TENANCY_FUNCTIONS, deployed }), []);
  assert.equal(tenancyFunctionScope('saveClass'), 'district');
  assert.equal(tenancyFunctionScope('platformBuildInfo'), 'platform');
  assert.equal(tenancyFunctionScope('studentSignIn'), 'beforeDistrict');
  assert.equal(tenancyFunctionScope('noSuchFunction'), null);
  assert.equal(tenancyFunctionScope('toString'), null, 'an inherited property is not a function of ours');
});

test('a function listed as the platform\'s names no district collection where it is declared', () => {
  const constants = stringConstants();
  const offenders = [];
  Object.keys(TENANCY_FUNCTIONS.platform).forEach((name) => {
    const declaration = withoutComments(functionsDeclaration(name));
    assert.ok(declaration.length > 40, `${name} was read`);
    const touched = collectionCalls(declaration, constants).map(({ name: collection, spelling }) => collection || spelling).filter((collection) => isDistrictCollection(collection));
    if (touched.length) offenders.push(`${name}: ${[...new Set(touched)].join(', ')}`);
  });
  assert.deepEqual(offenders, [], 'a function that reads or writes a district\'s collection is not a platform function: list it under district');
  // The check can see a district collection: a district function's declaration has one.
  assert.ok(collectionCalls(withoutComments(functionsDeclaration('saveClass')), constants).some(({ name }) => isDistrictCollection(name)));
});
