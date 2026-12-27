// The step solver shakes only for a mistake. An empty box, an entry not yet
// readable, a tool not finished, a step the equation has overtaken: each keeps
// the plain message it has always had, and none shakes (a shake reads as "you
// were wrong", and inside Show the Step it is counted as a refusal). A wrong
// step still shakes: a wrong simplification, a wrong factorisation, wrong
// quotients. Node cannot render .jsx, so the rule is one pure list, tested
// directly, and the two screens that shake are read for being wired to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { REFUSALS_THAT_ARE_NOT_MISTAKES, refusalShakes } from '../../src/platform/algebra/refusalShake.js';
import { SIMPLIFY_MESSAGES } from '../../src/platform/algebra/simplify/simplifyEngine.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const core = executableSource(read('src/StepByStepAlgebraCore.jsx'));
const panel = executableSource(read('src/platform/algebra/simplify/SimplifyPanel.jsx'));

// Every reason a refusal can carry, read from the code that returns it.
const REFUSAL_SOURCES = [
  'src/platform/algebra/simplify/simplifyEngine.js',
  'src/algebraStructureTools.js',
  'src/algebraFactoringModel.js',
  'src/algebraFractionReductionModel.js',
  'src/algebraFractionSplitModel.js',
  'src/algebraArrangeTermsModel.js',
];
const reasonsReturned = new Set(REFUSAL_SOURCES.flatMap((path) => [...read(path).matchAll(/reason: '([A-Za-z]+)'/g)].map((match) => match[1])));

test('the reasons that are not mistakes do not shake', () => {
  for (const reason of ['empty', 'unreadable', 'unreadableSide', 'signsMissing', 'stale', 'closed', 'unknown', 'incomplete', 'noPairs', 'unchanged']) {
    assert.equal(refusalShakes(reason), false, `${reason} is not a mistake`);
  }
});

test('a wrong step still shakes: a wrong simplification, a wrong factorisation, wrong quotients', () => {
  for (const reason of ['notEqual', 'notEquivalent', 'quotients', 'sign', 'signsWrong', 'notEquivalentSide', 'wrong', 'notDivisible']) {
    assert.equal(refusalShakes(reason), true, `${reason} is a mistake and shakes`);
  }
  // A reason this list does not know (one added later) shakes: a real error is
  // never left without its shake by omission.
  assert.equal(refusalShakes('aReasonAddedLater'), true);
  assert.equal(refusalShakes(undefined), true);
  assert.equal(refusalShakes(null), true);
});

test('every reason on the list is one the code really returns (no typo hides a shake or keeps one)', () => {
  const known = new Set([...reasonsReturned, ...Object.keys(SIMPLIFY_MESSAGES)]);
  for (const reason of REFUSALS_THAT_ARE_NOT_MISTAKES) assert.ok(known.has(reason), `${reason} is returned somewhere`);
  // And the mistakes named above are real reasons, so the still-shakes cases test something.
  for (const reason of ['notEqual', 'notEquivalent', 'quotients', 'signsWrong', 'notEquivalentSide']) assert.ok(known.has(reason), reason);
});

test('Simplify tells the host whether a refusal shakes, by the one list', () => {
  const commitPart = region(panel, 'const commitPart = async () => {', 'const commitRegion', 'commitPart');
  assert.match(commitPart, /notify\?\.\([\s\S]*?\{ shake: refusalShakes\(result\.reason\) \}\)/);
  const commitRegion = region(panel, 'const commitRegion = async () => {', 'refocusAfterCommit.current = true;', 'commitRegion');
  assert.match(commitRegion, /notify\?\.\([\s\S]*?\{ shake: refusalShakes\(result\.reason\) \}\)/);
  // Every notify in the panel says whether it shakes.
  const calls = [...panel.matchAll(/notify\?\.\(/g)].length;
  const told = [...panel.matchAll(/\{ shake: refusalShakes\(/g)].length;
  assert.equal(told, calls, 'no notify without its shake verdict');
});

test('a refusal is two things: the note every refusal sends (onSlip) and the shake only a mistake gets', () => {
  const split = region(core, 'const noteRefusal = () => {', 'const saveStep = async', 'the refusal helpers');
  assert.match(region(split, 'const noteRefusal = () => {', 'const shakeBoard', 'noteRefusal'), /onSlip\?\.\(\);/);
  assert.doesNotMatch(region(split, 'const shakeBoard = () => {', 'const triggerShake', 'shakeBoard'), /onSlip/, 'the shake alone sends no note');
  assert.match(region(split, 'const triggerShake = () => {', 'const refuseStep', 'triggerShake'), /noteRefusal\(\);\s*shakeBoard\(\);/);
  // refuseStep notes unconditionally, then shakes by the list.
  const refuse = split.slice(split.indexOf('const refuseStep = (reason) => {'));
  assert.match(refuse, /const refuseStep = \(reason\) => \{\s*noteRefusal\(\);\s*if \(refusalShakes\(reason\)\) shakeBoard\(\);/);
  // onSlip is sent from one place only, so no path can shake without noting or note twice.
  assert.equal((core.match(/onSlip\?\.\(\)/g) || []).length, 1);
});

test('the solver shakes for Simplify only when told to, notes every refusal, and a host that says nothing still shakes', () => {
  const host = region(core, '<SimplifyPanel', 'onClose=', 'the SimplifyPanel host');
  assert.match(host, /notify=\{\(next, \{ shake = true \} = \{\}\) => \{ noteRefusal\(\); if \(shake\) shakeBoard\(\); setMessage\(next\); \}\}/);
});

test('Show the Step still counts a refusal that does not shake: two open "Answer without this step"', () => {
  const step = executableSource(read('src/platform/supports/showTheStep/ShowTheStep.jsx'));
  // Its Step Algebra step hands the workspace the refusal counter as onSlip.
  assert.match(step, /onSlip=\{refused\}/);
  assert.match(step, /const refused = useCallback\(\(\) => setRefusals\(\(count\) => count \+ 1\), \[\]\);/);
  assert.match(step, /const offerSkip = [^;]*refusals >= 2;/);
  // And every non-mistake refusal in the workspace reaches it: Simplify's host
  // notes before it decides to shake, a structure tool's refusal goes through
  // refuseStep, an unreadable pending side notes without shaking.
  assert.match(region(core, '<SimplifyPanel', 'onClose=', 'host'), /=> \{ noteRefusal\(\);/);
  assert.match(region(core, 'const commitStructureToolStep = async', 'const beforeEquation = equation;', 'structure'), /refuseStep\(result\.reason\);/);
  const check = region(core, 'const unreadable = targets.filter', 'simplificationSlipMessage(incorrect)', 'the simplification check');
  assert.match(region(check, 'if (unreadable.length) {', 'return;', 'the unreadable branch'), /noteRefusal\(\);/);
});

test('a structure tool shakes only for a wrong result; not finished, closed or stale keeps its message', () => {
  const commit = region(core, 'const commitStructureToolStep = async', 'const beforeEquation = equation;', 'commitStructureToolStep');
  assert.match(commit, /refuseStep\(result\.reason\);/);
  assert.doesNotMatch(commit, /triggerShake\(\)|shakeBoard\(\)/, 'the one shake is refuseStep\'s, gated by the list');
  // The student still reads the message each refusal had.
  assert.match(commit, /The equation changed, so that step was not applied\. Start it again\./);
  assert.match(commit, /That step is not finished yet\. Your equation has not been changed\./);
});

test('a pending move\'s side that cannot be read yet does not shake; a wrong one still does', () => {
  const check = region(core, 'const unreadable = targets.filter', 'simplificationSlipMessage(incorrect)', 'the simplification check');
  const unreadableBranch = region(check, 'if (unreadable.length) {', 'return;', 'the unreadable branch');
  assert.doesNotMatch(unreadableBranch, /triggerShake\(\)|shakeBoard\(\)/);
  assert.match(unreadableBranch, /noteRefusal\(\);/, 'still noted for Show the Step');
  assert.match(unreadableBranch, /unreadableSidesMessage\(/);
  const incorrectBranch = check.slice(check.indexOf('if (incorrect.length) {'));
  assert.match(incorrectBranch, /triggerShake\(\)/, 'a wrong simplification still shakes');
});
