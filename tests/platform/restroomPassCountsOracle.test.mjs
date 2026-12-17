// THE DISTRICT COUNTS, HELD OVER GENERATED WORLDS (docs/plans/2026-12-16-restroom-pass-district-design.md, 7.4;
// functions/shared/restroomPass.mjs districtBlockFigures and districtYearFigures). The pilot report's oracle pattern
// (tests/platform/pilotReportPrintingRule.test.mjs):
//
//   1. Each world: two to five schools, each of one to five classes (a teacher may teach two of a school's classes),
//      one to twenty-five students a class, a school year of passes drawn at random over the fixed four-week blocks,
//      with emergencies, times out and periods; some schools quiet in some blocks (a holiday, a testing week).
//   2. Every figure is worked out AGAIN HERE, from the world, by the rules as 7.4 states them, in code that shares
//      nothing with the calculation: the three floors, each figure's own floor (emergency passes: the students who
//      took one), the usual time's 10 passes, rounding to 5, totals and period figures from shown schools only and
//      only from three shown schools, the year as the sum of the shown blocks. Every figure must equal the oracle's.
//   3. Differencing. Two worlds that differ only inside a cell that is not shown must give the same figures
//      everywhere: every block, every total, every period, the year. So no figure, and no difference of two figures
//      (two blocks, or a block and the year's sum), can reveal:
//        - one student in a small school;
//        - one class that is the only one with the pass on;
//        - one student's emergency passes;
//        - one week's passes in a cell that was hidden earlier.
//
// Several seeds. The floors are written here, not imported: a change to the rule must change this test.
import test from 'node:test';
import assert from 'node:assert/strict';

import { COUNT_NOT_SHOWN, districtBlockFigures, districtYearFigures, fourWeekBlocks } from '../../functions/shared/restroomPass.mjs';

const STUDENTS = 10;
const CLASSES = 3;
const TEACHERS = 2;
const PASSES_FOR_TIME = 10;
const SCHOOLS_FOR_TOTALS = 3;
const ROUND = 5;
const PERIODS = Array.from({ length: 8 }, (_, index) => `Period ${index + 1}`);
const BLOCKS = fourWeekBlocks({ deleteOn: '07-01', startYear: 2026 });

/** A small linear congruential generator: the same worlds every run of a seed. */
const generator = (seed) => {
  let state = seed;
  return () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
};
const pick = (random, list) => list[Math.floor(random() * list.length)];
const dayOf = (block, offset) => new Date(Date.parse(`${block.startKey}T00:00:00Z`) + offset * 86400000).toISOString().slice(0, 10);

const makeWorld = (random) => {
  const schoolCount = 2 + Math.floor(random() * 4);
  const passes = [];
  const schools = [];
  for (let s = 0; s < schoolCount; s += 1) {
    const school = `school-${s}`;
    schools.push(school);
    const classCount = 1 + Math.floor(random() * 5);
    for (let c = 0; c < classCount; c += 1) {
      const classId = `${school}-class-${c}`;
      // About one class in three shares its teacher with the class before it.
      const teacherEmail = c > 0 && random() < 0.35 ? `${school}-t${c - 1}@example.org` : `${school}-t${c}@example.org`;
      const period = pick(random, PERIODS);
      const size = 1 + Math.floor(random() * 25);
      for (let i = 0; i < size; i += 1) {
        const studentId = `${classId}-s${i}`;
        BLOCKS.forEach((block) => {
          // Some schools are quiet in some blocks.
          if (random() < 0.15) return;
          const count = Math.floor(random() * 3);
          for (let k = 0; k < count; k += 1) {
            passes.push({
              school, classId, teacherEmail, studentId, period, dateKey: dayOf(block, Math.floor(random() * 28)),
              emergency: random() < 0.12, outSeconds: random() < 0.9 ? 60 + Math.floor(random() * 900) : undefined,
            });
          }
        });
      }
    }
  }
  return { schools, passes };
};

const blockOf = (pass) => BLOCKS.find((block) => pass.dateKey >= block.startKey && pass.dateKey <= block.endKey);
const passesIn = (world, block) => world.passes.filter((pass) => blockOf(pass) === block);

/** What the module answers for a world: every block's figures, and the year's. */
const answer = (world) => {
  const blocks = BLOCKS.map((block) => districtBlockFigures({ passes: passesIn(world, block), schools: world.schools }));
  return { blocks, year: districtYearFigures(blocks) };
};

/* ------------------------------------------------------------------ the oracle */

const distinct = (list, field) => new Set(list.map((entry) => entry[field])).size;
const floorsMet = (list) => distinct(list, 'studentId') >= STUDENTS && distinct(list, 'classId') >= CLASSES && distinct(list, 'teacherEmail') >= TEACHERS;
const toFive = (count) => ROUND * Math.round(count / ROUND);
const middle = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return Number.isInteger(half) ? (sorted[half - 1] + sorted[half]) / 2 : sorted[Math.floor(half)];
};
const usual = (list) => {
  const timed = list.filter((pass) => typeof pass.outSeconds === 'number');
  return timed.length >= PASSES_FOR_TIME && floorsMet(timed) ? Math.round(middle(timed.map((pass) => pass.outSeconds)) / 60) : COUNT_NOT_SHOWN;
};
const cell = (list) => {
  const emergencies = list.filter((pass) => pass.emergency === true);
  return {
    passes: list.length > 0 && floorsMet(list) ? toFive(list.length) : COUNT_NOT_SHOWN,
    emergency: emergencies.length > 0 && floorsMet(emergencies) ? toFive(emergencies.length) : COUNT_NOT_SHOWN,
    usualMinutes: usual(list),
  };
};
const oracleBlock = (list, schools) => {
  const bySchool = Object.fromEntries(schools.map((school) => [school, cell(list.filter((pass) => pass.school === school))]));
  const shown = schools.filter((school) => bySchool[school].passes !== COUNT_NOT_SHOWN);
  if (shown.length < SCHOOLS_FOR_TOTALS) return { bySchool, shown: shown.length, total: null, periods: null };
  const add = (figure) => {
    const counted = shown.filter((school) => bySchool[school][figure] !== COUNT_NOT_SHOWN);
    return { value: counted.reduce((sum, school) => sum + bySchool[school][figure], 0), schools: counted.length };
  };
  const ofShown = list.filter((pass) => shown.includes(pass.school));
  const periods = Object.fromEntries(PERIODS.map((period) => {
    const inPeriod = ofShown.filter((pass) => pass.period === period);
    return [period, inPeriod.length > 0 && floorsMet(inPeriod) ? toFive(inPeriod.length) : COUNT_NOT_SHOWN];
  }));
  return { bySchool, shown: shown.length, total: { passes: add('passes'), emergency: add('emergency'), usualMinutes: usual(ofShown) }, periods };
};

const SEEDS = [11, 23, 37, 41, 59, 73, 89, 97];

test('every figure of every block and of the year equals the oracle\'s, over generated worlds', () => {
  let shownCells = 0;
  let hiddenCells = 0;
  let totalsShown = 0;
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    const { blocks, year } = answer(world);
    BLOCKS.forEach((block, index) => {
      const expected = oracleBlock(passesIn(world, block), world.schools);
      const got = blocks[index];
      assert.deepEqual(JSON.parse(JSON.stringify(got.schools)), expected.bySchool, `seed ${seed}, block ${block.index}`);
      assert.equal(got.schoolsShown, expected.shown);
      assert.equal(got.schoolsNotShown, world.schools.length - expected.shown);
      assert.deepEqual(got.total === null ? null : JSON.parse(JSON.stringify(got.total)), expected.total, `seed ${seed}, block ${block.index}, the total`);
      assert.deepEqual(got.periods === null ? null : { ...got.periods }, expected.periods, `seed ${seed}, block ${block.index}, the periods`);
      Object.values(expected.bySchool).forEach((entry) => { if (entry.passes === COUNT_NOT_SHOWN) hiddenCells += 1; else shownCells += 1; });
      if (expected.total) totalsShown += 1;
    });
    // The year: the sum of each school's shown blocks, and how many they are.
    world.schools.forEach((school) => {
      const shownBlocks = BLOCKS.map((block) => oracleBlock(passesIn(world, block), world.schools).bySchool[school]).filter((entry) => entry.passes !== COUNT_NOT_SHOWN);
      assert.deepEqual({ ...year[school] }, { passes: shownBlocks.reduce((sum, entry) => sum + entry.passes, 0), blocks: shownBlocks.length }, `seed ${seed}, ${school}'s year`);
    });
  }
  // The worlds reach every case: shown and hidden cells, and blocks with totals.
  assert.ok(shownCells > 20 && hiddenCells > 20 && totalsShown > 5, `${shownCells} shown, ${hiddenCells} hidden, ${totalsShown} totals`);
});

test('the blocks do not overlap, so no figure is a difference of two others', () => {
  BLOCKS.forEach((block, index) => {
    if (index) assert.ok(block.startKey > BLOCKS[index - 1].endKey, `block ${block.index} starts after the one before ends`);
  });
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    world.passes.forEach((pass) => assert.equal(BLOCKS.filter((block) => pass.dateKey >= block.startKey && pass.dateKey <= block.endKey).length, 1));
  }
});

/* ------------------------------------------------------------------ differencing */

/** The figures of two worlds are identical everywhere: blocks, totals, periods, the year. */
const sameEverywhere = (left, right, what) => {
  assert.deepEqual(JSON.parse(JSON.stringify(answer(left))), JSON.parse(JSON.stringify(answer(right))), what);
};
const hiddenCellsOf = (world) => BLOCKS.flatMap((block) => {
  const figures = districtBlockFigures({ passes: passesIn(world, block), schools: world.schools });
  return world.schools.filter((school) => figures.schools[school].passes === COUNT_NOT_SHOWN).map((school) => ({ block, school }));
});

test('one student in a small school: removing all of a hidden school\'s student\'s passes changes no figure anywhere', () => {
  let checked = 0;
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    for (const { block, school } of hiddenCellsOf(world)) {
      const students = [...new Set(passesIn(world, block).filter((pass) => pass.school === school).map((pass) => pass.studentId))];
      if (!students.length) continue;
      const student = students[0];
      const without = { ...world, passes: world.passes.filter((pass) => !(pass.studentId === student && blockOf(pass) === block)) };
      sameEverywhere(world, without, `seed ${seed}, ${student} in ${school}, block ${block.index}`);
      checked += 1;
    }
  }
  assert.ok(checked > 20, `${checked} hidden students checked`);
});

test('one class that is the only one with the pass on: whatever its passes, no figure anywhere changes', () => {
  const random = generator(5);
  const base = makeWorld(random);
  // A school whose only class has the pass on: twenty-five students, many passes, one class, one teacher.
  const lone = (count) => Array.from({ length: count }, (_, k) => ({
    school: 'lone-school', classId: 'lone-class', teacherEmail: 'lone@example.org', studentId: `lone-s${k % 25}`, period: 'Period 3',
    dateKey: dayOf(BLOCKS[k % BLOCKS.length], k % 28), emergency: k % 4 === 0, outSeconds: 120 + k,
  }));
  const withLone = (count) => ({ schools: [...base.schools, 'lone-school'], passes: [...base.passes, ...lone(count)] });
  const quiet = withLone(0);
  for (const count of [1, 30, 200, 900]) sameEverywhere(quiet, withLone(count), `${count} passes in the one class`);
  answer(withLone(900)).blocks.forEach((figures) => assert.equal(figures.schools['lone-school'].passes, COUNT_NOT_SHOWN));
});

test('one student\'s emergency passes: where a school\'s emergencies are not shown, marking or unmarking them changes no figure', () => {
  let checked = 0;
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    BLOCKS.forEach((block) => {
      const figures = districtBlockFigures({ passes: passesIn(world, block), schools: world.schools });
      world.schools.filter((school) => figures.schools[school].emergency === COUNT_NOT_SHOWN).forEach((school) => {
        const taker = passesIn(world, block).find((pass) => pass.school === school && pass.emergency === true);
        if (!taker) return;
        // The same passes, that student's no longer emergencies: fewer takers, so still not shown.
        const unmarked = { ...world, passes: world.passes.map((pass) => (pass.studentId === taker.studentId && blockOf(pass) === block ? { ...pass, emergency: false } : pass)) };
        sameEverywhere(world, unmarked, `seed ${seed}, ${taker.studentId}'s emergencies, block ${block.index}`);
        checked += 1;
      });
    });
  }
  assert.ok(checked > 10, `${checked} students' emergencies checked`);
});

test('one week\'s passes in a cell hidden earlier: removing them changes no block, no total and not the year', () => {
  let checked = 0;
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    for (const { block, school } of hiddenCellsOf(world)) {
      for (let week = 0; week < 4; week += 1) {
        const first = dayOf(block, week * 7);
        const last = dayOf(block, week * 7 + 6);
        const inWeek = (pass) => pass.school === school && pass.dateKey >= first && pass.dateKey <= last;
        if (!world.passes.some(inWeek)) continue;
        sameEverywhere(world, { ...world, passes: world.passes.filter((pass) => !inWeek(pass)) }, `seed ${seed}, ${school}, block ${block.index}, week ${week + 1}`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 20, `${checked} hidden weeks checked`);
});

test('the year and its blocks: the year less every shown block but one is that one shown block, never a hidden one', () => {
  for (const seed of SEEDS) {
    const world = makeWorld(generator(seed));
    const { blocks, year } = answer(world);
    world.schools.forEach((school) => {
      const shown = blocks.map((figures) => figures.schools[school]).filter((entry) => entry.passes !== COUNT_NOT_SHOWN);
      shown.forEach((entry, index) => {
        const rest = shown.filter((_, other) => other !== index).reduce((sum, other) => sum + other.passes, 0);
        assert.equal(year[school].passes - rest, entry.passes, `seed ${seed}, ${school}`);
      });
      assert.equal(year[school].blocks, shown.length);
    });
  }
});

test('the usual time rests on timed passes only: ten students whose ten passes include one with no time is not shown', () => {
  const pass = (k, outSeconds) => ({ school: 'A', classId: `c${k % 3}`, teacherEmail: `t${k % 2}@example.org`, studentId: `s${k}`, period: 'Period 1', dateKey: BLOCKS[0].startKey, emergency: false, outSeconds });
  const tenTimed = Array.from({ length: 10 }, (_, k) => pass(k, 300));
  assert.equal(districtBlockFigures({ passes: tenTimed, schools: ['A'] }).schools.A.usualMinutes, 5);
  // The same ten students, one pass untimed: nine timed passes from nine students. Not shown, though the passes are.
  const nineTimed = [...tenTimed.slice(0, 9), pass(9, undefined)];
  const figures = districtBlockFigures({ passes: nineTimed, schools: ['A'] }).schools.A;
  assert.equal(figures.passes, 10);
  assert.equal(figures.usualMinutes, COUNT_NOT_SHOWN);
  // Note (audit two's A25): the 10-pass floor never decides on its own here. The student floor is counted over the
  // same timed passes, and ten different students means at least ten passes, so lowering the pass floor to 9 gives
  // the same answer on every input: an equivalent mutant, recorded in the lane's notes.
});
