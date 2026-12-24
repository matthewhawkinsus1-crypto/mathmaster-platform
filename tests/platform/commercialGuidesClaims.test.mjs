// THE COMMERCIAL GUIDES SAY ONLY WHAT THE PRODUCT SHOWS
// (docs/commercial/state-rubric-map.md, leader-guide.md, family-guide.md and
// its Spanish draft; docs/handoffs/lanes/commercial-guides.md).
//
// The guides are drafts for the owner. A principal, a coordinator or a family
// would read them as true, so every sentence in them that states a fact about
// the product is listed in docs/commercial/guides-claims.json with:
//
// - the sentence, letter for letter as the guide has it;
// - its mark: on main, built with its switch off, or not built;
// - the words in the product that show it, and the file they are in;
// - the screen or the test that proves it. A claim that only an earlier
//   document supports says so (documentOnly) and is named on the owner's page.
//
// What fails here:
//
// - a listed sentence is no longer in its guide, or a row of a guide's proof
//   table is not in the list (a claim added without its proof);
// - the product no longer holds the words (a screen was reworded: the guide
//   must be read again);
// - a fact the guides state has changed: the number of tries, the kinds of
//   account, a switch the guides call off being turned on, a campus screen
//   appearing in the teacher's menu;
// - a guide loses its draft notice, gains a contact detail, or uses a phrase
//   the state wording rules forbid;
// - the Spanish family page stops matching the English one in its questions,
//   its numbers or its "who do I ask" rows. The Spanish itself is for a
//   fluent reader: no test can check it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ROLE, ADMIN_ONLY_OPERATIONS } from '../../functions/shared/rolePolicy.mjs';
import { ACTIVITY_POLICIES, ACTIVITY_ROLES } from '../../functions/shared/activityPolicies.mjs';
import { MAX_ATTEMPTS_PER_QUESTION } from '../../functions/shared/attemptPolicy.mjs';
import { DISTRICT_FEATURES, featureOnIn } from '../../functions/shared/districtFeatures.mjs';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { ROLE_SWITCHES } from '../../functions/shared/platformRoles.mjs';
import { COURSE_CALCULATOR_RULE } from '../../src/platform/policies/courseCalculatorSwitch.js';

const root = new URL('../../', import.meta.url);
const DIR = 'docs/commercial/';
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const here = (path) => existsSync(new URL(path, root));
const THIS_TEST = 'tests/platform/commercialGuidesClaims.test.mjs';
const OWNER_PAGE = `${DIR}guides-sentences-for-the-owner.md`;
const SPANISH = `${DIR}family-guide.es.md`;
const OWNER_BLANK = '[TO BE DECIDED BY THE OWNER]';
// The one published company address (the owner's choice of 16 December, and his yes of 24 December to
// its use in the leader guide). No person's own address is ever on a page.
const COMPANY_ADDRESS = 'contact@mathmasterlearning.org';
const MARKS = ['on main', 'built, switch off', 'not built'];

const { guides } = JSON.parse(read(`${DIR}guides-claims.json`));
const guideNames = Object.keys(guides);
const allClaims = guideNames.flatMap((guide) => guides[guide].map((claim) => ({ guide, ...claim })));

// A guide as a reader meets it: bold marks, proof marks like [L3] and line
// breaks do not change what a sentence says.
const plain = (text) => text.replace(/\*\*/g, '').replace(/\s*\[[MLF]\d+\]/g, '').replace(/\s+/g, ' ');
// The part a visitor reads: everything above the proof.
const visitorPart = (text) => text.split(/\n## (?:Proof|Notes for the reviewer)\n/)[0];

// THE FACTS. Each is asked of the code itself, not of a sentence about it.
// The names in the teacher's menu, wherever the list lives: in the sidebar today, in a file of its own
// once the polish patch that moves it is in.
const teacherMenu = () => {
  const moved = 'src/platform/teacher/teacherTabLabels.js';
  const source = read(here(moved) ? moved : 'src/TeacherSidebar.jsx');
  const start = source.indexOf('TAB_LABELS = ');
  assert.ok(start >= 0, 'the teacher menu\'s names were not found: say where they moved to');
  return source.slice(start, source.indexOf('};', start));
};
const FACTS = {
  twoKindsOfAccount: () => assert.deepEqual(Object.values(ROLE).sort(), ['student', 'teacher'],
    'the guides say there are two kinds of account, and that families and leaders have none'),
  lessonParts: () => {
    const names = Object.values(ACTIVITY_POLICIES).map((policy) => policy.name);
    for (const part of ['Warm-Up', 'Classwork', 'Independent Practice', 'Exit Ticket / DOL']) {
      assert.ok(names.includes(part), `a lesson part the guides name is gone: ${part}`);
    }
  },
  threeTries: () => {
    assert.equal(MAX_ATTEMPTS_PER_QUESTION, 3, 'the guides say most questions allow up to 3 tries');
    for (const part of [ACTIVITY_ROLES.WARMUP, ACTIVITY_ROLES.CLASSWORK, ACTIVITY_ROLES.PRACTICE]) {
      assert.equal(ACTIVITY_POLICIES[part].attempts, 3, `${ACTIVITY_POLICIES[part].name} no longer allows 3 tries`);
    }
  },
  exitTicketOneTry: () => assert.equal(ACTIVITY_POLICIES[ACTIVITY_ROLES.DOL].attempts, 1,
    'the guides say an exit ticket question allows 1 try'),
  studentGoalsOff: () => {
    assert.ok(DISTRICT_FEATURES.studentGoals, 'the student goals switch exists');
    for (const [district, profile] of Object.entries(DISTRICT_PROFILE_DATA)) {
      assert.equal(featureOnIn('studentGoals', profile?.features || {}), false,
        `student goal setting is on for ${district}: the guides say it is switched off for everyone, and must be rewritten before it is`);
    }
  },
  districtAdminRoleOff: () => assert.equal(ROLE_SWITCHES.issueRoleClaims, false,
    'the district administrator role is on: the leader guide says it is switched off, and its administrator section must be rewritten'),
  calculatorRuleOn: () => assert.equal(COURSE_CALCULATOR_RULE, true,
    'the rubric map says Grade 6 and Grade 7 classes get no calculator'),
  noCampusOrComparisonScreen: () => assert.doesNotMatch(teacherMenu(), /campus|principal|compar|leader|all teachers|every teacher|school-?wide/i,
    'the teacher menu has a campus, leader or comparison screen: the leader guide says there is none'),
  adminOnlyOperations: () => {
    for (const operation of ['createStudentAccount', 'setStudentClass', 'permanentlyDeleteStudent']) {
      assert.ok(ADMIN_ONLY_OPERATIONS.includes(operation), `no longer administrator-only: ${operation}`);
    }
  },
};

test('every guide is a draft and says so at the top', () => {
  for (const guide of guideNames) {
    assert.match(read(DIR + guide).split('\n').slice(0, 6).join('\n'), /\*\*DRAFT, [^*]*Not published/, guide);
  }
  const spanishTop = read(SPANISH).split('\n').slice(0, 6).join('\n');
  assert.match(spanishTop, /BORRADOR \(Draft\)/);
  assert.match(spanishTop, /Draft for a fluent reader's check/);
});

test('the owner\'s rulings on who gets each guide are at the top of it', () => {
  assert.match(read(`${DIR}state-rubric-map.md`), /only a teacher who asks for it, and only after a certified appraiser has read it/);
  assert.match(read(`${DIR}state-rubric-map.md`), /It is not sales material/);
  assert.match(read(`${DIR}family-guide.md`), /the school district hands this page to families\. MathMaster does not send it/);
  assert.match(read(`${DIR}leader-guide.md`), /\n## The administrator account, plainly\n/);
});

test('every listed sentence is in its guide, and names its mark and its proof', () => {
  assert.ok(allClaims.length >= 56, 'the list has lost claims');
  const ids = new Set();
  for (const claim of allClaims) {
    assert.ok(!ids.has(claim.id), `${claim.id} is listed twice`);
    ids.add(claim.id);
    assert.ok(MARKS.includes(claim.mark), `${claim.id}: mark "${claim.mark}"`);
    assert.ok(plain(visitorPart(read(DIR + claim.guide))).includes(plain(claim.says)),
      `${claim.id}: the guide no longer says "${claim.says}". Change the list with the guide.`);
    assert.ok(claim.text?.length || claim.fact, `${claim.id} names nothing in the product`);
    assert.ok(claim.text?.length || claim.where, `${claim.id} does not say where to look`);
    assert.ok(claim.screen || claim.test || claim.documentOnly,
      `${claim.id} names no screen and no test, and does not admit it`);
    if (claim.fact) assert.ok(FACTS[claim.fact], `${claim.id}: no such fact as ${claim.fact}`);
    if (claim.test) assert.ok(here(claim.test), `${claim.id}: no such test as ${claim.test}`);
    if (claim.picture) assert.ok(here(DIR + claim.picture), `${claim.id}: no such picture as ${claim.picture}`);
    if (claim.mark !== 'on main') assert.ok(claim.fact, `${claim.id} is "${claim.mark}", and only a fact asked of the code can hold that`);
  }
});

test('the product still holds the words each claim rests on', () => {
  for (const claim of allClaims) {
    for (const { file, has } of claim.text || []) {
      assert.ok(here(file), `${claim.id}: ${file} is gone`);
      assert.ok(read(file).includes(has),
        `${claim.id}: ${file} no longer says "${has}". Read the guide sentence again: "${claim.says}"`);
    }
  }
});

test('the facts the guides state are still the product\'s', () => {
  const used = new Set(allClaims.map((claim) => claim.fact).filter(Boolean));
  for (const fact of Object.keys(FACTS)) assert.ok(used.has(fact), `no claim uses the fact ${fact}`);
  for (const fact of used) FACTS[fact]();
});

test('each guide\'s proof table and the list hold the same claims', () => {
  for (const guide of guideNames) {
    const text = read(DIR + guide);
    const proof = text.split('\n## Proof\n')[1] || '';
    const inTable = [...proof.matchAll(/^\| ([MLF]\d+) \| (.*?) \| /gm)].map((row) => [row[1], row[2]]);
    assert.deepEqual(inTable.map(([id]) => id), guides[guide].map((claim) => claim.id), `${guide}: the proof table's rows`);
    for (const [id, says] of inTable) {
      assert.equal(says, guides[guide].find((claim) => claim.id === id).says, `${guide} ${id}: the table and the list differ`);
    }
    // A mark in the words a visitor reads points at a row that exists.
    for (const [, id] of visitorPart(text).matchAll(/\[([MLF]\d+)\]/g)) {
      assert.ok(guides[guide].some((claim) => claim.id === id), `${guide}: [${id}] has no row`);
    }
  }
});

test('a claim that only a document supports is named on the owner\'s page', () => {
  const ownerPage = read(OWNER_PAGE);
  for (const claim of allClaims.filter((entry) => entry.documentOnly)) {
    assert.match(ownerPage, new RegExp(`\\b${claim.id}\\b`), `${claim.id} rests on a document only, and the owner's page does not say so`);
  }
});

test('the rubric map marks every row of what the product does', () => {
  const map = read(`${DIR}state-rubric-map.md`);
  const rows = map.split('\n').filter((line) => line.startsWith('| '));
  const marked = rows.filter((line) => /\| (On main|Built, switch off|Not built) \|/.test(line));
  assert.ok(marked.length >= 40, `only ${marked.length} rows carry a mark`);
  const partOne = map.slice(map.indexOf('## Part 1.'), map.indexOf('### Coverage'));
  for (const line of partOne.split('\n').filter((entry) => /^\| \d/.test(entry) || entry.startsWith('| | |'))) {
    assert.match(line, /\| (On main|Built, switch off|Not built) \|/, `no mark: ${line.slice(0, 80)}`);
  }
});

test('the only contact detail in any guide is the company address, once, in the leader guide', () => {
  for (const path of [...guideNames.map((guide) => DIR + guide), SPANISH, OWNER_PAGE]) {
    const text = read(path).split(COMPANY_ADDRESS).join('');
    assert.doesNotMatch(text, /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/, `${path}: an email address that is not the company's`);
    assert.doesNotMatch(text, /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, `${path}: a phone number`);
    assert.doesNotMatch(text, /https?:\/\/|www\./, `${path}: a web address`);
  }
  assert.equal(read(`${DIR}leader-guide.md`).split(COMPANY_ADDRESS).length - 1, 1, 'the leader guide gives the company address once');
  assert.match(read(`${DIR}leader-guide.md`), new RegExp(`\\nTo reach MathMaster: ${COMPANY_ADDRESS.replace('.', '\\.')}\\n`));
  for (const path of [`${DIR}family-guide.md`, SPANISH, `${DIR}state-rubric-map.md`]) {
    assert.ok(!read(path).includes(COMPANY_ADDRESS), `${path}: the owner allowed the address in the leader guide only`);
  }
  for (const path of [...guideNames.map((guide) => DIR + guide), SPANISH]) {
    assert.ok(!read(path).includes(OWNER_BLANK), `${path}: a blank nobody listed`);
  }
});

test('no guide uses a phrase the state wording rules forbid', () => {
  const FORBIDDEN = [/TEA[- ]approved/i, /state[- ]approved/i, /high-quality instructional materials/i, /meets T-TESS/i,
    /raises? your rating/i, /predicts? (STAAR|SST|the state test)/i, /fully accessible/i, /WCAG compliant/i];
  for (const path of [...guideNames.map((guide) => DIR + guide), SPANISH]) {
    // The rubric map lists these phrases once, under a heading that says not to use them,
    // and answers a coordinator's own question, "Is it state approved?", with "No".
    const text = visitorPart(read(path))
      .replace(/### Words not to use\n\n[^\n]*\n/, '')
      .replace('| Is it state approved? | No. It has not been reviewed', '');
    for (const phrase of FORBIDDEN) assert.doesNotMatch(text, phrase, `${path}: ${phrase}`);
  }
});

test('the Spanish family page matches the English one, question for question', () => {
  const shape = (path) => {
    // Below the title and the draft notice, which differ in length between the two.
    const text = visitorPart(read(path)).replace(/^# .*\n\n(?:> .*\n)+/, '');
    return {
      questions: (text.match(/^\*\*[^*\n]*\?\*\*/gm) || []).length,
      bullets: (text.match(/^- /gm) || []).length,
      tableRows: (text.match(/^\| /gm) || []).length,
      numbers: (text.match(/\b\d+\b/g) || []).sort(),
    };
  };
  const english = shape(`${DIR}family-guide.md`);
  assert.ok(english.questions >= 9, 'the English page has lost questions');
  assert.deepEqual(shape(SPANISH), english);
  // The words on the student's screen stay as the screen has them.
  for (const word of ['Warm-Up', 'Classwork', 'Practice', 'exit ticket', 'My Math Path', 'Grades', 'Current MathMaster grade', 'Recovery', 'PIN']) {
    assert.ok(read(SPANISH).includes(word), `the Spanish page lost the screen's word: ${word}`);
  }
});

test('the family pages promise nothing that is switched off, and nothing the owner has not chosen', () => {
  for (const path of [`${DIR}family-guide.md`, SPANISH]) {
    // The owner allows "does not sell student information" and no more: nothing about renting or the future.
    assert.doesNotMatch(visitorPart(read(path)), /\brent|never sell|will not sell|will never|alquil|nunca vender/i, path);
    // The list of what is kept never claims to be complete.
    assert.doesNotMatch(visitorPart(read(path)), /nothing else|no other (data|information|records)|only these|nada más|ninguna otra/i, path);
    // None about former teachers until that rule is built.
    assert.doesNotMatch(visitorPart(read(path)), /former teacher|maestros? anterior/i, path);
    assert.doesNotMatch(visitorPart(read(path)), /\bgoal|\bmeta\b|\bmetas\b|parent (account|login|portal)|new student view/i, path);
  }
  for (const claim of guides['family-guide.md']) assert.equal(claim.mark, 'on main', `${claim.id} is not on main`);
  // The sentence about classmates is the longer one the owner chose: never the short half alone.
  assert.ok(plain(visitorPart(read(`${DIR}family-guide.md`))).includes('Other students cannot open your child\'s grades. In a class game, classmates may see a score on the shared screen; the teacher chooses whether game names or real names are shown.'));
  assert.ok(plain(visitorPart(read(SPANISH))).includes('Otros estudiantes no pueden abrir las calificaciones de su hijo o hija. En un juego de clase, los compañeros pueden ver un puntaje en la pantalla compartida; el maestro elige si se muestran nombres de juego o nombres reales.'),
    'the Spanish page holds the whole classmates sentence, as the English one does');
});

test('every picture a guide shows is in the repository', () => {
  for (const guide of guideNames) {
    for (const [, picture] of read(DIR + guide).matchAll(/\]\(([^)]+\.png)\)/g)) {
      assert.ok(here(DIR + picture), `${guide}: ${picture}`);
    }
  }
});

test('this check is the test a fact-only claim names', () => {
  assert.ok(allClaims.some((claim) => claim.test === THIS_TEST));
});
