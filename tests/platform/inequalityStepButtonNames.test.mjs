/*
 * THE SYSTEMS WORKSPACE'S BUTTONS BACK TO A STEP NAME THE THING THEY CHANGE
 * (Thanksgiving packet check, 2026-11-21).
 *
 * A finished step's "Change" (or an open one's "Open") was named with the
 * step's title lower-cased: "Change check your region", "Change write the
 * inequality", "Change solid or dashed for constraint 1". A title is an
 * instruction; the button names the thing: "Change the region check", "Change
 * the inequality", "Change the line style for constraint 1" — in a system and
 * for one inequality, in English and in the Spanish pack.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP_LABELS, STEP_OBJECTS, stepObject } from '../../src/tools/systemsWorkspace/inequalityBuildFlow.js';
import { wordsFor } from '../../src/tools/systemsWorkspace/inequalitySystemWords.js';
import { SYSTEMS_STEP_OBJECTS_ES } from '../../src/platform/language/packs/esSupport.js';
import { loadLanguagePack, translateWithPack, TRANSLATION_COVERAGE } from '../../src/platform/language/translationProviders.js';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

const STEPS = Object.keys(STEP_LABELS);
const name = (verb, object, constraint = null) => `${verb} ${object}${constraint ? ` for constraint ${constraint}` : ''}`;
// What each step's button is called, for a system (two constraints) and for one inequality.
const objectsFor = (count) => STEPS.map((step) => wordsFor(count)(stepObject(step, { point: '(6, 4)' })));

test('every step has a thing to name, and it is not an instruction', () => {
  assert.deepEqual(Object.keys(STEP_OBJECTS).sort(), [...STEPS].sort(), 'one name per step');
  for (const count of [1, 2]) {
    objectsFor(count).forEach((object, index) => {
      assert.match(object, /^(the|your) /, `"${object}" is a thing`);
      assert.doesNotMatch(object, /^(check|write|combine|test|mark|classify|shade|rewrite|graph|find|build)\b/i, `"${object}" is not an instruction`);
      const title = wordsFor(count)(STEP_LABELS[STEPS[index]]).toLowerCase();
      assert.notEqual(object, title, `"${object}" is not the step's title`);
    });
  }
});

test('the two the packet check found, and the step it renamed in the browser driver', () => {
  const one = wordsFor(1);
  assert.equal(name('Change', one(stepObject('combine'))), 'Change the region check');
  assert.equal(name('Change', one(stepObject('model'))), 'Change the inequality');
  assert.equal(name('Change', stepObject('model')), 'Change the constraints', 'a system keeps its own words');
  assert.equal(name('Change', stepObject('combine')), 'Change the combined region');
  assert.equal(name('Change', stepObject('lineStyle'), 1), 'Change the line style for constraint 1');
  assert.equal(name('Open', stepObject('teacherPoint', { point: '(6, 4)' })), 'Open the test of the point (6, 4)');
  assert.equal(stepObject('teacherPoint'), 'the marked point test', 'without its coordinates');
});

test('the buttons say the thing: the screen passes it, the panels put it after the verb', () => {
  const panels = executableSource(componentSource('src/tools/systemsWorkspace/InequalityBuildPanels.jsx'));
  const stepRow = region(panels, 'export function StepRow(', '\n}\n', 'StepRow');
  assert.match(stepRow, /<span className="mm-ineq-visually-hidden"> \{object\} for constraint \{constraintNumber\}<\/span>/);
  assert.doesNotMatch(stepRow, /label\.toLowerCase\(\)/, 'never the title, lower-cased');
  const phaseCard = region(panels, 'export function PhaseCard(', '\n}\n', 'PhaseCard');
  assert.match(phaseCard, /<span className="mm-ineq-visually-hidden"> \{object\}<\/span>/);
  assert.doesNotMatch(phaseCard, /title\.toLowerCase\(\)/, 'never the title, lower-cased');
  const mode = executableSource(componentSource('src/tools/systemsWorkspace/StudentBuildInequalityMode.jsx'));
  assert.match(region(mode, 'const phaseCard = (', '</PhaseCard>', 'phaseCard'), /object=\{said\(stepObject\(phase, \{ point: teacherTestPoint \? formatPoint\(teacherTestPoint\.x, teacherTestPoint\.y\) : '' \}\)\)\}/, 'in one inequality\'s words where there is one');
  assert.match(mode, /object=\{stepObject\(step\)\}/);
});

test('Spanish: every button name has its pair, and reads in Spanish', async () => {
  const english = new Set([...objectsFor(1), ...objectsFor(2), stepObject('teacherPoint')]
    .map((object) => object.replace('(6, 4)', '{1}')));
  assert.deepEqual([...english].sort(), Object.keys(SYSTEMS_STEP_OBJECTS_ES).sort(), 'one Spanish name per English one');
  const pack = await loadLanguagePack('es');
  for (const count of [1, 2]) {
    for (const object of objectsFor(count)) {
      for (const [verb, verbo] of [['Change', 'Cambiar'], ['Open', 'Abrir']]) {
        for (const constraint of [null, 2]) {
          const said = name(verb, object, constraint);
          const result = translateWithPack(said, pack, { language: 'es' });
          assert.equal(result.coverage, TRANSLATION_COVERAGE.FULL, `${said} → ${result.text}`);
          assert.ok(result.text.startsWith(`${verbo} `) && (!constraint || result.text.endsWith(' de la restricción 2')), result.text);
        }
      }
    }
  }
});
