/*
 * A PHONE OR TABLET CAN TYPE THE LETTERS OF THE PROBLEM IN THE INEQUALITY SOLVER.
 *
 * On a touch device MathInput turns the device keyboard off for an
 * `algebra-operation` field (inputmode="none") and shows MathMaster's keypad.
 * That keypad's only letter keys are the `contextSymbols` its caller hands it
 * (MathInput.jsx, algebraOperationKeysForContext). A field rendered without
 * them can take 3 but never 3x.
 *
 * MultiRelationAlgebraCore (inequalities, absolute value, radicals, and the
 * "get y alone" rewrite of the inequality graphing builder) rendered every such
 * field without them. Students on phones and iPads could not subtract 2x from
 * both sides of 6x - 5 <= 2x + 11, could not rewrite 4x - y < 20 with y alone
 * (so the boundary, line style and shading steps never opened), and could not
 * write 2x + 1 after squaring sqrt(2x + 1). Reported on the Thanksgiving packet
 * and M3 T2 L4 practice, December 2026. StepByStepAlgebraCore always passed
 * them, which is why equations worked and inequalities did not.
 *
 * The behaviour held here: every algebra-operation field these solvers draw is
 * given the letters, and the letters are read from the problem itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

// Every <Tag ...> element in a source, as its opening tag's text.
const elements = (source, tag) => {
  const found = [];
  const opener = new RegExp(`<${tag}\\b`, 'g');
  let match;
  while ((match = opener.exec(source))) {
    let depth = 0;
    let end = match.index;
    for (; end < source.length; end += 1) {
      const ch = source[end];
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      else if (ch === '>' && depth === 0) break;
    }
    found.push(source.slice(match.index, end + 1));
  }
  return found;
};

const algebraOperationFields = (source) => elements(source, 'MathInput')
  .filter((element) => /toolProfile=["{']+algebra-operation/.test(element));

// One top-level function of a file: from its declaration to the next one.
const topLevelFunction = (source, name) => {
  const body = region(source, `export function ${name}(`, null, name);
  const next = body.slice(1).search(/\n(export )?function /);
  return next === -1 ? body : body.slice(0, next + 1);
};

const passesLetters = (element) => /\bcontextSymbols=\{[^}]+\}/.test(element);

test('every algebra-operation field of the inequality solver is given the problem\'s letters', () => {
  const source = executableSource(componentSource('src/MultiRelationAlgebraCore.jsx'));
  const fields = algebraOperationFields(source);
  assert.ok(fields.length >= 4, `expected the operation value and the absolute-value split fields, found ${fields.length}`);
  const bare = fields.filter((element) => !passesLetters(element));
  assert.deepEqual(bare, [], 'A touch keypad with no letter keys cannot enter 2x, so the step cannot be done on a phone or tablet.');
});

test('the inequality solver reads its letters from the problem, and hands them to Simplify and the radical panels', () => {
  const source = executableSource(componentSource('src/MultiRelationAlgebraCore.jsx'));
  const fieldLetters = [...new Set(algebraOperationFields(source)
    .map((element) => element.match(/\bcontextSymbols=\{\s*([A-Za-z_$][\w$]*)\s*\}/)?.[1])
    .filter(Boolean))];
  assert.equal(fieldLetters.length, 1, `the fields should share one list of letters, found: ${fieldLetters.join(', ')}`);
  const [name] = fieldLetters;
  const declaration = region(source, `const ${name} = useMemo(`, '), [', `the ${name} memo`);
  assert.match(declaration, /extractEquationSymbols\(/, 'the letters must come from the problem (extractEquationSymbols)');
  assert.match(declaration, /relationSourceFromQuestion\(\s*question\s*\)/, 'the letters must be read from the question\'s own relation');

  for (const panel of ['SimplifyPanel', 'RelationRaisePowerPanel', 'RelationFactorPanel', 'RelationZeroProductPanel']) {
    const rendered = elements(source, panel);
    assert.ok(rendered.length >= 1, `${panel} is no longer rendered here; move this assertion with it`);
    rendered.forEach((element) => assert.match(element, new RegExp(`\\bcontextSymbols=\\{\\s*${name}\\s*\\}`), `${panel} must be given the problem's letters`));
  }
});

test('the radical panels pass the letters they are given to the fields a student types an expression into', () => {
  const source = executableSource(componentSource('src/RelationRadicalTools.jsx'));
  for (const panel of ['RelationRaisePowerPanel', 'RelationFactorPanel', 'RelationZeroProductPanel']) {
    const body = topLevelFunction(source, panel);
    assert.match(body.slice(0, body.indexOf(')')), /\bcontextSymbols\b/, `${panel} must accept contextSymbols`);
    const fields = algebraOperationFields(body);
    assert.ok(fields.length >= 1, `${panel} has no algebra-operation field any more; move this assertion with it`);
    fields.forEach((element) => assert.match(element, /\bcontextSymbols=\{\s*contextSymbols\s*\}/, `a field of ${panel} drops the letters: "2x + 1" after squaring could not be typed on a phone`));
  }
});
