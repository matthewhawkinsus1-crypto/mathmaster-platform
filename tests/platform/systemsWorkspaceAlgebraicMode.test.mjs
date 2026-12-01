import test from 'node:test';
import assert from 'node:assert/strict';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';
import { TOOL_STATE_PERSISTENCE } from '../../src/tools/toolStatePersistence.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { solvedRecordExpression, solvedRecordFor, twoByTwoVerificationValid } from '../../src/tools/systemsWorkspace/algebraicSystemsEngine.js';

const workspaceSource = executableSource(componentSource('src/tools/systemsWorkspace/SystemsWorkspace.jsx'));
const modeSource = executableSource(componentSource('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx'));
const engineSource = executableSource(componentSource('src/tools/systemsWorkspace/algebraicSystemsEngine.js'));

// ---------------------------------------------------------------------------
// Opt-in mode wiring, backward compatibility (#23-27)
// ---------------------------------------------------------------------------

test('the algebraic mode is dispatched by mode id, alongside every existing mode, without replacing any of them', () => {
  const dispatch = region(workspaceSource, 'export default function SystemsWorkspace(', null, 'SystemsWorkspace dispatch');
  assert.match(dispatch, /mode === 'inequalities'[\s\S]*?<InequalityMode/);
  assert.match(dispatch, /mode === 'linearQuadratic'[\s\S]*?<LinearQuadraticMode/);
  assert.match(dispatch, /mode === 'matrix' \|\| mode === 'matrix3'[\s\S]*?<MatrixMode/);
  assert.match(dispatch, /mode === 'algebraic'[\s\S]*?<AlgebraicSystemMode/);
  // The pre-existing fallback (no mode, or 'linear') must still resolve to LinearMode.
  assert.match(dispatch, /<LinearMode questionData=\{questionData\} onAction=\{onAction\}\/>/);
});

test('AlgebraicSystemMode is imported once, as its own module, never inlined into the existing file', () => {
  assert.match(workspaceSource, /import AlgebraicSystemMode from '\.\/AlgebraicSystemMode\.jsx';/);
});

test('every pre-existing mode component is untouched: LinearMode, InequalityMode, LinearQuadraticMode and MatrixMode are all still defined', () => {
  assert.match(workspaceSource, /function LinearMode\(/);
  assert.match(workspaceSource, /function InequalityMode\(/);
  assert.match(workspaceSource, /function LinearQuadraticMode\(/);
  assert.match(workspaceSource, /function MatrixMode\(/);
});

// ---------------------------------------------------------------------------
// Step Algebra reuse — never a second mini solver (architectural rule)
// ---------------------------------------------------------------------------

test('every isolation and one-variable solve is handed to the existing StepByStepAlgebraCore engine', () => {
  assert.match(modeSource, /import StepByStepAlgebraCore from '\.\.\/\.\.\/StepByStepAlgebraCore\.jsx';/);
  const embed = region(modeSource, 'function EmbeddedStepAlgebra(', 'export default function AlgebraicSystemMode', 'EmbeddedStepAlgebra');
  assert.match(embed, /<StepByStepAlgebraCore/);
  // The embed only watches for Step Algebra's own solved signal; it must not
  // re-implement isolation, balancing, distribution or cancellation.
  assert.match(embed, /algebra-objective/);
  assert.doesNotMatch(embed, /applyBalancedOperation|commitDistribution|detectDistributableGroup|cancellation/i);
});

test('the workspace-level engine never reimplements balanced-operation solving, distribution, or cancellation', () => {
  assert.doesNotMatch(engineSource, /applyBalancedOperation|distribut|cancellation|isSolvedEquation/i);
});

test('there are exactly four Step Algebra embeds: isolate, reduce, and back-substitution solve — one per handoff the spec requires — and a separated row\'s solve (TL43)', () => {
  const embeds = [...modeSource.matchAll(/<EmbeddedStepAlgebra/g)];
  assert.equal(embeds.length, 4);
  // The fourth solves one row of a 2×2 whose rows each hold one variable.
  assert.match(region(modeSource, '{separatedPending ? (', '/>', 'separated row solve'), /<EmbeddedStepAlgebra[^]*solveFor=\{separatedPending\.variable\}/);
});


test('every embedded Step Algebra stage uses the same inline equation interaction model', () => {
  const embed = region(modeSource, 'function EmbeddedStepAlgebra(', 'export default function AlgebraicSystemMode', 'EmbeddedStepAlgebra');
  assert.match(embed, /inlineExpressionTools = true/);
  assert.match(embed, /inlineExpressionTools=\{inlineExpressionTools\}/);
  const reduceSolver = region(
    modeSource,
    '{reduceInputText && !isDegenerate && !firstSolvedDone ? (',
    '{statementSides && !firstSolvedDone ? (',
    'systems reduced equation',
  );
  assert.match(reduceSolver, /inlineExpressionTools/);
});

// ---------------------------------------------------------------------------
// Persistence — every meaningful piece of unfinished work is draft-backed
// ---------------------------------------------------------------------------

test('AlgebraicSystemMode is declared in the persistence contract alongside SystemsWorkspace.jsx', () => {
  const contract = TOOL_STATE_PERSISTENCE.systemsWorkspace;
  assert.ok(contract.sources.includes('systemsWorkspace/AlgebraicSystemMode.jsx'));
  assert.equal(contract.studentStatePersistence, 'draft-backed');
});

test('every stage of mathematical work required by the spec is stored through usePersistentToolState, not useState', () => {
  const persistentFields = [...modeSource.matchAll(/usePersistentToolState\(\s*'([^']+)'/g)].map((m) => m[1]);
  [
    'method', 'selection', 'isolation', 'substitution', 'multipliers', 'appliedMultipliers', 'multiplierWork',
    'combination', 'firstSolved', 'specialCase', 'backSub', 'secondSolved', 'verification',
    'methodEfficiencyReason',
  ].forEach((field) => {
    assert.ok(persistentFields.includes(field), `"${field}" must be draft-backed so unfinished work survives navigation`);
  });
});

test('the only local useState fields are transient interaction/Undo presentation state', () => {
  const useStateFields = [...modeSource.matchAll(/const\s*\[\s*([A-Za-z0-9_$]+)\s*,\s*set[A-Za-z0-9_$]*\s*\]\s*=\s*useState\(/g)].map((m) => m[1]);
  // unreadableIsolationDraft: the rewrite last refused as unreadable, kept only
  // so its words show while the box still holds it; the refusal records nothing
  // (isolationSimplification.js).
  assert.deepEqual(useStateFields.sort(), ['dragOverVariable', 'embeddedUndoController', 'scaleEditors', 'slotAttempt', 'unreadableIsolationDraft'].sort());
  assert.ok(TOOL_STATE_PERSISTENCE.systemsWorkspace.transientState.slotAttempt);
  assert.ok(TOOL_STATE_PERSISTENCE.systemsWorkspace.transientState.embeddedUndoController);
  assert.ok(TOOL_STATE_PERSISTENCE.systemsWorkspace.transientState.scaleEditors);
  assert.ok(TOOL_STATE_PERSISTENCE.systemsWorkspace.transientState.unreadableIsolationDraft);
});

test('each Step Algebra embed gets a draft key scoped to the exact mathematical identity being solved, so a different choice never rehydrates stale work', () => {
  const isolateBlock = region(modeSource, 'label={`Isolate ${selection.variable}`}', 'onSolved={handleIsolated}', 'isolate embed');
  assert.match(isolateBlock, /algebraic:isolate:\$\{selection\.equationIndex\}:\$\{selection\.variable\}/);

  const reduceBlock = region(modeSource, 'label={`Solve for ${survivingVariable}`}', 'onSolved={handleReduceSolved}', 'reduce embed');
  assert.match(reduceBlock, /algebraic:reduce:\$\{effectiveMethod\}:\$\{selection\.variable\}:\$\{substitution\.targetEquationIndex \?\? 'combined'\}:\$\{equationIdentity\(reduceInputText\)\}/);

  const backSolveBlock = region(modeSource, 'label="Solve the back-substitution equation"', 'onSolved={handleSecondSolved}', 'back-solve embed');
  assert.match(backSolveBlock, /algebraic:back-solve:\$\{backSub\.equationIndex\}:\$\{equationIdentity\(backSubEquationText\)\}/);
});

test('changing the equation/variable selection resets every downstream field so no stale answer can leak forward', () => {
  const reset = region(modeSource, 'const resetFromSelection = useCallback(', '}, []);', 'resetFromSelection');
  ['setSelection', 'setIsolation', 'setSubstitution', 'setMultipliers', 'setAppliedMultipliers', 'setMultiplierWork', 'setCombination', 'setFirstSolved', 'setSpecialCase', 'setBackSub', 'setSecondSolved', 'setVerification']
    .forEach((setter) => assert.match(reset, new RegExp(setter)));
});

// ---------------------------------------------------------------------------
// Substitution workflow (#1-7)
// ---------------------------------------------------------------------------

test('an already-isolated variable skips Step Algebra entirely', () => {
  assert.match(modeSource, /alreadyIsolated \? null : \(/);
});

test('substitution requires the student to choose both the other equation and the matching variable location', () => {
  const attempt = region(modeSource, 'const attemptSubstitution = ', 'const setMultiplierValue', 'attemptSubstitution');
  assert.match(attempt, /equationIndex === selection\.equationIndex/);
  assert.match(attempt, /clickedVariable !== selection\.variable/);
  assert.match(attempt, /targetEquationIndex: equationIndex/);
  assert.match(attempt, /reducedEquation = substituteIntoEquation\(/);
  assert.match(attempt, /equationText: reducedEquation/);
});


test('substitution token creation lets the student keep the valid isolated form or simplify it first', () => {
  // #361: the choice is named for what it does ("Use this expression"); the
  // student-facing copy never says "token".
  assert.match(modeSource, /onClick=\{useIsolatedExpressionAsToken\} style=\{secondaryButtonStyle\}>Use this expression</);
  assert.match(modeSource, /Simplify first \(optional\)/);
  assert.match(modeSource, /Skip simplification/);
  // The rewrite becomes the token only when the shared judge, which reads it on
  // its own and then asks for equivalence with the isolated form, accepts it
  // (isolationSimplification.js; systemsIsolationTypedRead.test.mjs).
  const check = region(modeSource, 'const checkAndUseIsolationSimplification = () => {', 'const changeSubstitutionTokenExpression', 'Check and use my simplification');
  assert.match(check, /const judged = judgeIsolationSimplification\(draft, isolatedExpr, selection\.variable\);/);
  assert.match(check, /if \(judged\.verdict !== 'accepted'\) \{\s*setIsolation\(\(current\) => \(\{ \.\.\.current, simplificationChecked: true, simplificationValid: false \}\)\);\s*return;\s*\}\s*const \{ tokenExpression \} = judged;/);
  assert.match(modeSource, /tokenExpression: isolatedExpr/);
  assert.match(modeSource, /expression=\{substitutionTokenExpression\}/);
});

test('optional substitution-token simplification is draft-backed and can never silently change the mathematics', () => {
  assert.match(modeSource, /simplificationDraft/);
  assert.match(modeSource, /simplificationChecked/);
  assert.match(modeSource, /simplificationValid/);
  assert.match(modeSource, /That rewrite is not equivalent to the isolated expression yet/);
  assert.match(modeSource, /reducedEquation = substituteIntoEquation\(/);
  assert.match(modeSource, /substitutionTokenExpression \|\| isolatedExpr/);
});

test('substitution feedback identifies the structural mistake without giving away the target variable', () => {
  assert.match(modeSource, /That variable does not match the isolated equation/);
  assert.doesNotMatch(modeSource, /so replace \{selection\.variable\}/);
  assert.doesNotMatch(modeSource, /Replace \{variable\} with/);
});

test('substitution and back-substitution both route their one-variable result through Step Algebra rather than solving it locally', () => {
  assert.match(modeSource, /equationText=\{reduceInputText\}/);
  assert.match(modeSource, /equationText=\{backSubEquationText\}/);
});


test('a successful substitution immediately reveals the one-variable solver and activates manual distribution', () => {
  const attempt = region(modeSource, 'const attemptSubstitution = ', 'const setMultiplierValue', 'attemptSubstitution');
  assert.match(attempt, /reducedEquation = substituteIntoEquation/);
  assert.match(attempt, /equationText: reducedEquation/);
  assert.match(attempt, /setSlotAttempt\(null\)/);

  assert.match(modeSource, /label=\{`Solve for \$\{survivingVariable\}`\}[\s\S]*?autoReveal[\s\S]*?autoOpenDistribution=\{effectiveMethod === 'substitution'\}[\s\S]*?simplifyDistributedProducts=\{false\}/);
});

test('substitution distribution leaves products unsimplified for the student', () => {
  const reduceSolver = region(
    modeSource,
    '{reduceInputText && !isDegenerate && !firstSolvedDone ? (',
    '{statementSides && !firstSolvedDone ? (',
    'substitution reduce solver',
  );
  assert.match(reduceSolver, /autoOpenDistribution=\{effectiveMethod === 'substitution'\}/);
  assert.match(reduceSolver, /simplifyDistributedProducts=\{false\}/);
  assert.match(reduceSolver, /inlineExpressionTools/);
  assert.doesNotMatch(reduceSolver, /simplifyDistributedProducts=\{effectiveMethod === 'substitution'\}/);
});

test('complex substitution failures stay recoverable instead of silently hanging the question', () => {
  const attempt = region(modeSource, 'const attemptSubstitution = ', 'const setMultiplierValue', 'attemptSubstitution');
  assert.match(attempt, /replacementCandidates/);
  assert.match(attempt, /\[replacementExpression, isolatedExpr\]/);
  assert.match(attempt, /for \(const candidate of replacementCandidates\)/);
  assert.match(attempt, /acceptedReplacementExpression/);
  assert.match(attempt, /reason: 'expression-parse'/);
  assert.doesNotMatch(attempt, /linearEquationCoefficients\(reducedEquation, variables\)/);
  assert.match(modeSource, /Your work is still here/);
});

test('embedded Step Algebra remounts for each exact reduced equation so question 2 cannot inherit question 1 solver state', () => {
  const embed = region(modeSource, 'function EmbeddedStepAlgebra(', 'export default function AlgebraicSystemMode', 'EmbeddedStepAlgebra');
  assert.match(embed, /const embeddedEquationIdentity = useMemo/);
  assert.match(embed, /normalizeEquationForStepAlgebra\(equationText\)/);
  assert.match(embed, /equationIdentity\(normalizedEquationText\)/);
  assert.match(embed, /key=\{embeddedEquationIdentity\}/);
  assert.match(embed, /lastReportedRef\.current = null/);
});


test('embedded solver reveal is presentation-only and does not solve or choose a distribution step for the student', () => {
  const embed = region(modeSource, 'function EmbeddedStepAlgebra(', 'export default function AlgebraicSystemMode', 'EmbeddedStepAlgebra');
  assert.match(embed, /scrollIntoView/);
  assert.match(embed, /autoOpenDistribution=\{autoOpenDistribution\}/);
  assert.match(embed, /simplifyDistributedProducts=\{simplifyDistributedProducts\}/);
  assert.doesNotMatch(embed, /placeDistributionFactor|commitDistributionStep|combine like terms automatically/i);
});

test('the ordered pair is only assembled after both variables are solved, and verification is required before the workspace considers the attempt ready to check', () => {
  // Through a method: once both solves are done, each with the variable it
  // belongs to (a restored draft can hold the second without the first, or
  // without the selection that names the variables: toolDraftShape.js). Rows
  // that each hold one variable (TL43): once every row has its value (none
  // pending).
  const methodPair = modeSource.match(/const solution = separated\s*\?\s*\(separatedPending \? null : separatedPair\('value'\)\)\s*:\s*\(([A-Za-z]+) \? \{ \[survivingVariable\]: firstSolved\.value, \[removedVariable\]: secondSolved\.value \} : null\);/);
  assert.ok(methodPair, 'the ordered pair a method assembles');
  const gate = methodPair[1] === 'secondSolvedDone' ? methodPair[1] : (modeSource.match(new RegExp(`const ${methodPair[1]} = ([^;]+);`)) || [])[1] || '';
  for (const condition of ['secondSolvedDone', 'firstSolvedDone', 'survivingVariable', 'removedVariable']) {
    assert.match(gate, new RegExp(`\\b${condition}\\b`), `the pair waits for ${condition}`);
  }
  assert.match(modeSource, /const separatedPending = separatedValues\.find\(\(entry\) => entry\.value === null\)\?\.row \|\| null;/);
  assert.match(modeSource, /readyToSubmit = isDegenerate \? Boolean\(!subsystem && specialCaseAnswered\) : Boolean\(solution && \(!config\.requireVerification \|\| allVerified\)\)/);
});

test('verification requires both original equations to be checked independently, not a single yes/no', () => {
  assert.match(modeSource, /allVerified = solution && verification\[0\]\.checked && verification\[0\]\.valid && verification\[1\]\.checked && verification\[1\]\.valid/);
  const verifyPanel = region(modeSource, "Verify the ordered pair in both original equations", 'readyToSubmit ? (', 'verification panel');
  assert.match(verifyPanel, /equations\.map/);
  // Each side of each equation: typed ("Left side simplifies to"), or shown
  // as given when the equation already writes it as a number (TL50).
  assert.match(verifyPanel, /\['left', 'right'\]\.map\(\(side\) =>/);
  assert.match(verifyPanel, /const name = side === 'left' \? 'Left side' : 'Right side';/);
  assert.match(verifyPanel, /label=\{`\$\{name\} simplifies to`\}/);
  assert.match(verifyPanel, /data-given-side=\{side\}/);
});

// ---------------------------------------------------------------------------
// Elimination workflow (#8-14)
// ---------------------------------------------------------------------------

// The 2×2 elimination is drawn with the same stacked board as a 3×3 pair
// round (EliminationStack.jsx). Before that it had its own "Prepare the
// equations" cards, a drag-the-factor chip, a "Complete the scaled equation"
// grid and a separate Confirm press, and it changed under the student halfway
// through a 3×3 problem. `board` is the one expression that draws it.
const eliminationBoardSource = () => region(modeSource, 'const eliminationBoard = ', "const methodTitle = ", '2×2 elimination board');

test('a scale factor is typed under the row it scales, and the student writes every changed term', () => {
  // Named by the equation's own name: "Equation 2" standalone, "R₂" in a 3×3 subsystem (#361).
  assert.match(modeSource, /const equationName = \(index\) => subsystem\?\.equationLabels\?\.\[index\] \|\| `Equation \$\{index \+ 1\}`;/);
  const board = eliminationBoardSource();
  assert.match(board, /<EliminationScaleEditor\s*editorId=\{index\}\s*equationLabel=\{equationName\(index\)\}/);
  // Each row's scale tools open directly beneath that row, inside the stack.
  assert.match(board, /\{row\(0\)\}\s*\{scaleTools\(0\)\}\s*\{row\(1\)\}\s*\{scaleTools\(1\)\}\s*<div className="mathmaster-elim-rule"/);
  // "Scale" under the row's label opens the factor field; Apply is the student's own press.
  assert.match(board, /<EliminationScaleButton[^>]*onOpen=\{\(\) => openScaleEditor\(index\)\}/);
  const tools = region(board, 'const scaleTools = ', 'const opCell = ', 'scale tools');
  assert.match(tools, /<EliminationScaleEditor[\s\S]*?onApply=\{\(\) => applyMultiplier\(index\)\}[\s\S]*?onKeep=\{\(\) => keepEquationAsWritten\(index\)\}/);
  // A nontrivial factor opens term-by-term distribution, checked, never computed for them.
  assert.match(tools, /<EliminationDistribution[\s\S]*?entries=\{\[\{ key: 'a', variable: variables\[0\] \}, \{ key: 'b', variable: variables\[1\] \}, \{ key: 'c', variable: null \}\]\}[\s\S]*?onCheck=\{\(\) => checkMultiplierProducts\(index\)\}/);
  assert.match(modeSource, /multiplierProductValue\(work\.a, variables\[0\], variables\)/);
  assert.match(modeSource, /multiplierProductValue\(work\.b, variables\[1\], variables\)/);
  assert.match(modeSource, /multiplierProductValue\(work\.c, null, variables\)/);
  // The drag-the-factor chip and the separate grid are gone.
  assert.doesNotMatch(modeSource, /mathmaster-system-multiplier:|dropMultiplier|armMultiplier|Pick up scale factor/);
  assert.doesNotMatch(modeSource, /Complete the scaled equation|Prepare the equations/);
  assert.doesNotMatch(modeSource, /Apply ×/);
  assert.doesNotMatch(modeSource, /bestMultiplier|autoChooseMultiplier|optimalMultiplier/i);
});

test('a nontrivial multiplier is not accepted until the student supplies the transformed coefficients', () => {
  const apply = region(modeSource, 'const applyMultiplier = ', 'const openScaleEditor', 'applyMultiplier');
  assert.match(apply, /Math\.abs\(numericMultiplier - 1\)/);
  const trivialBranchEnd = apply.indexOf("return;", apply.indexOf("Math.abs(numericMultiplier - 1)"));
  const nontrivialBranch = apply.slice(trivialBranchEnd + "return;".length);
  assert.match(nontrivialBranch, /setAppliedMultipliers\(\(current\) => \(\{ \.\.\.current, \[index\]: false \}\)\)/);
  assert.match(nontrivialBranch, /setMultiplierWork/);
  assert.match(nontrivialBranch, /active: true/);
  assert.doesNotMatch(nontrivialBranch, /\[index\]: true/);
  // A blank factor is "no scaling" — the row is kept as written, as in a 3×3 round.
  assert.match(apply.slice(0, apply.indexOf('const parsed')), /if \(!String\(multipliers\[index\] \?\? ''\)\.trim\(\)\) \{\s*keepEquationAsWritten\(index\);\s*return;/);
});

test('an equation with scale factor 1 is ready automatically instead of asking the student to multiply by 1', () => {
  assert.match(modeSource, /const multiplierIsIdentity = useCallback/);
  assert.match(modeSource, /appliedMultipliers\[index\] \|\| multiplierIsIdentity\(index\)/);
  assert.match(modeSource, /const multipliersApplied = multiplierRowReady\(0\) && multiplierRowReady\(1\)/);
  // A row at ×1 shows only its "Scale" link: the factor field opens when the
  // student chooses to scale, or while a factor other than 1 is unapplied.
  const board = eliminationBoardSource();
  assert.match(board, /const editorOpen = \(index\) => !appliedMultipliers\[index\] && \(Boolean\(scaleEditors\[index\]\) \|\| !identityAt\(index\)\);/);
  assert.match(board, /if \(!canEdit \|\| !editorOpen\(index\)\) return null;/);
  // The ×1 default is never shown as a badge, as if the student had chosen it.
  assert.match(board, /const factorBadge = \(index\) => \(appliedMultipliers\[index\] && !identityAt\(index\) \? scaleBadgeText\(multipliers\[index\]\) : null\);/);
  // Undo back to ×1 closes the field too, instead of leaving a "1" in it.
  assert.match(region(modeSource, 'const restore = useCallback(', '}, [config.method]);', 'restore'), /setScaleEditors\(\{ 0: false, 1: false \}\);/);
  assert.doesNotMatch(executableSource(modeSource), /No scaling needed/);
  assert.doesNotMatch(modeSource, />Use as written</);
  assert.doesNotMatch(modeSource, /⠿ ×/);
});

test('the combine step keeps the equations stacked and puts + / − controls beside equation 2', () => {
  const board = eliminationBoardSource();
  assert.match(board, /<EliminationOperationRail[\s\S]*?onChoose=\{handleCombine\}/);
  // The rail sits in the second row's operation cell only.
  assert.match(board, /opCell=\{index === 1 \? opCell : null\}/);
  // Standalone these read "Add Equation 2 to Equation 1"; inside a 3×3 they
  // name R₂ and R₁ instead of reusing the originals' names (#361).
  assert.match(board, /firstLabel=\{equationName\(0\)\}\s*secondLabel=\{equationName\(1\)\}/);
  // It is offered once both rows are prepared and no factor is being edited,
  // and stays live while the terms are marked, as in a 3×3 round.
  assert.match(board, /const opCell = canEdit && multipliersApplied && !anyEditorOpen \? \(/);
  assert.match(board, /`\$\{equationName\(0\)\} \$\{combination\.operation === 'subtract' \? '−' : '\+'\} \$\{equationName\(1\)\}`/);
  assert.doesNotMatch(modeSource, /mathmaster-system-combine:/);
  assert.doesNotMatch(modeSource, /Drop Add or Subtract here/);
});

test('a correct combine operation opens student cancellation instead of immediately producing the reduced equation', () => {
  const handle = region(modeSource, 'const handleCombine = ', 'const toggleCancellationRow', 'handleCombine');
  assert.match(handle, /pendingCoefficients: eliminates \? combined : null/);
  assert.match(handle, /cancelledRows: \{ 0: false, 1: false \}/);
  assert.match(handle, /coefficients: null/);
  assert.match(handle, /text: null/);
  assert.doesNotMatch(handle, /formatLinearEquation/);
});

test('students must mark both cancelling terms and calculate the remaining arithmetic themselves', () => {
  const board = eliminationBoardSource();
  // The target term is marked in its own row.
  assert.match(board, /onToggleCancel=\{canEdit && cancellationPending \? \(\) => toggleCancellationRow\(index\) : null\}/);
  // Marking is one decision per row and never performs the arithmetic; the
  // entry line opens once both are marked — no separate Confirm press, as in
  // a 3×3 pair round.
  const toggle = region(modeSource, 'const toggleCancellationRow = ', 'const setEliminationCombinationAnswer', 'toggleCancellationRow');
  assert.match(toggle, /const bothMarked = Boolean\(cancelledRows\[0\] && cancelledRows\[1\]\);/);
  assert.match(toggle, /cancellationConfirmed: bothMarked,/);
  assert.doesNotMatch(toggle, /formatLinearEquation|coefficients:/);
  assert.match(board, /const combinationOpen = cancellationPending && cancellationComplete;/);
  assert.match(board, /\{canEdit && combinationOpen \? \(\s*<EliminationCombinationEntry/);
  assert.doesNotMatch(modeSource, /Confirm marked cancellation|confirmEliminationCancellation|Confirm cancellation and combine/);

  // The student's own column entries are what is checked.
  const check = region(modeSource, 'const checkEliminationCombination = ', 'const handleReduceSolved', 'checkEliminationCombination');
  assert.match(check, /if \(!cancellationPending \|\| !cancellationComplete\) return;/);
  assert.match(check, /multiplierProductValue\(combination\.coefficientAnswer, survivingVariable, variables\)/);
  assert.match(check, /multiplierProductValue\(combination\.constantAnswer, null, variables\)/);
  assert.match(check, /coefficientCorrect/);
  assert.match(check, /constantCorrect/);
  assert.match(check, /text: formatLinearEquation\(combined, variables\)/);
  assert.match(board, /onCheck=\{checkEliminationCombination\}/);
});

test('a failed combination attempt keeps the board intact and redirects attention to signs or multipliers', () => {
  const board = eliminationBoardSource();
  assert.match(board, /\{operationChosen && eliminates === false && canEdit \? \(\s*<p[^>]*>\s*That operation does not eliminate \{target\}\. Recheck the signs or change a multiplier\./);
});

test('the reduced one-variable equation after elimination is handed to Step Algebra, never solved by this engine', () => {
  assert.doesNotMatch(engineSource, /divide|solveFor/i);
});

// ---------------------------------------------------------------------------
// Special cases (#15-17)
// ---------------------------------------------------------------------------

test('a degenerate reduced statement routes to true/false + classification reasoning instead of Step Algebra', () => {
  assert.match(modeSource, /reduceInputText && !isDegenerate && !firstSolvedDone/);
  assert.match(modeSource, /Is this statement true or false\?/);
  assert.match(modeSource, /What does that mean for the system\?/);
  assert.match(modeSource, /How would you classify this system\?/);
});

test('the special-case reasoning options match the instructional vocabulary exactly', () => {
  assert.match(modeSource, /<option value="none">No solution<\/option>/);
  assert.match(modeSource, /<option value="infinite">Infinitely many solutions<\/option>/);
  assert.match(modeSource, /<option value="inconsistent">Inconsistent<\/option>/);
  assert.match(modeSource, /<option value="consistent-dependent">Consistent and dependent<\/option>/);
});

test('special-case feedback never simply announces the verdict — it explains the statement before the classification', () => {
  assert.match(modeSource, /0 = 0 is a true statement; a false statement like -4 = 8 means the system has no solution\./);
});

// ---------------------------------------------------------------------------
// Work View conventions
// ---------------------------------------------------------------------------

test('the mode renders exactly one EnlargeableFigure host — no nested toolbar inside the embedded Step Algebra boundary', () => {
  const hostCount = [...modeSource.matchAll(/<EnlargeableFigure/g)].length;
  assert.equal(hostCount, 1);
});

test('the Task Card stays visible via the shared MODE_TASKS/MODE_STEPS registry, and algebraic mode has its own entries', () => {
  assert.match(workspaceSource, /algebraic: 'Solve this 2×2 system algebraically/);
  assert.match(workspaceSource, /algebraic: \[.*Choose \(or use the assigned\) method/s);
});


test('embedded Step Algebra owns universal Undo while a one-variable solve is active', () => {
  assert.match(modeSource, /useActiveUndoOwner/);
  assert.match(modeSource, /algebraic-system-embedded-step-algebra/);
  assert.match(modeSource, /onUndoStateChange=\{setEmbeddedUndoController\}/);
  assert.match(modeSource, /activeUndoCapability/);
  assert.match(modeSource, /undo:\s*activeUndoCapability/);
});

test('ordered-pair display uses coordinate values rather than x = / y = labels', () => {
  const orderedPair = region(modeSource, '<strong>Ordered-pair solution:</strong>', '{isDegenerate && !subsystem ? (', 'ordered-pair display');
  assert.match(orderedPair, /MathDisplay/);
  assert.match(orderedPair, /solutionExpressions\[variables\[0\]\]/);
  assert.match(orderedPair, /solutionExpressions\[variables\[1\]\]/);
  assert.doesNotMatch(orderedPair, /variables\[0\].*=/);
  assert.doesNotMatch(orderedPair, /variables\[1\].*=/);
});


test('tool schema accepts authored algebraic systems and rejects malformed equations', () => {
  const valid = validateToolQuestion({
    toolId: 'systemsWorkspace',
    mode: 'algebraic',
    method: 'substitution',
    variables: ['x', 'y'],
    equations: ['x - 2y = -3', '3x + 5y = 24'],
    requireVerification: true,
  });
  assert.equal(valid.isValid, true, valid.errors.join('; '));

  const invalid = validateToolQuestion({
    toolId: 'systemsWorkspace',
    mode: 'algebraic',
    variables: ['x', 'y'],
    equations: ['x^2 + y = 3', 'x + y = 4'],
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.some((message) => message.includes('equation 1 must be linear')));
});


test('substitution is a neutral placement interaction that only highlights the variable actually under the dragged token', () => {
  assert.match(modeSource, /function SubstitutionToken/);
  assert.match(modeSource, /mathmaster-substitution:/);
  assert.match(modeSource, /function VariableDropEquation/);
  assert.match(modeSource, /Use the prepared expression to create a one-variable equation/);
  const substitutionTarget = region(modeSource, 'function VariableDropEquation', 'function SystemsWorkTrail', 'VariableDropEquation');
  assert.match(substitutionTarget, /dragOverVariable/);
  assert.match(substitutionTarget, /is-drag-over/);
  assert.doesNotMatch(substitutionTarget, /is-target/);
  assert.doesNotMatch(modeSource, />Substitute for \{v\}</);
});

test('back-substitution reuses the same neutral token-to-variable placement model', () => {
  assert.match(modeSource, /attemptBackSubstitution/);
  assert.match(modeSource, /Back-substitute the solved value into one original equation/);
  assert.match(modeSource, /armedPayloadValue=\{survivingVariable\}/);
  assert.doesNotMatch(modeSource, /select the token, then select \{survivingVariable\}/);
});

test('an active embedded solver gets the dominant systems workspace column', () => {
  assert.match(modeSource, /embeddedSolverActive/);
  assert.match(modeSource, /mathmaster-algebraic-system-layout/);
  assert.match(modeSource, /has-active-solver/);
  // #359: the three-plane spatial mode shares the same wide workspace as
  // the algebraic modes, since it also needs room for a substantial figure.
  assert.match(workspaceSource, /workspaceWidth=\{\(mode === 'algebraic' \|\| mode === 'spatial'\) \? 'min\(100%, 1360px\)'/);
});


test('solution verification uses reusable drag tokens instead of Place-value buttons', () => {
  const verifyPanel = region(modeSource, "Verify the ordered pair in both original equations", 'readyToSubmit ? (', 'verification drag panel');
  assert.match(verifyPanel, /payloadPrefix="mathmaster-verification:"/);
  assert.match(verifyPanel, /armVerificationValue/);
  assert.match(verifyPanel, /VariableDropEquation/);
  assert.doesNotMatch(verifyPanel, />Place \{v\} = \{solution\[v\]\}</);
});

test('verification arithmetic uses MathInput so exact stacked-fraction entries remain available', () => {
  const verifyPanel = region(modeSource, "Verify the ordered pair in both original equations", 'readyToSubmit ? (', 'verification arithmetic');
  assert.match(verifyPanel, /<MathInput/);
  // "Check equation n" judges the typed sides with the shared 2×2 rule — the
  // one the grader re-judges them with — and that rule reads MathInput's
  // LaTeX, so a stacked fraction is an exact value, not an unreadable entry.
  const checkVerification = region(modeSource, 'const checkVerification = (index) => {', 'const specialCaseAnswered', 'checkVerification');
  // The sides as the student sees them: typed, or given (TL50).
  assert.match(checkVerification, /const sides = verificationSides\(index\);\s*const valid = twoByTwoVerificationValid\(equations\[index\], solution, sides\.leftAnswer, sides\.rightAnswer\)/);
  assert.equal(twoByTwoVerificationValid('x - y = 5/3', { x: 7 / 3, y: 2 / 3 }, '\\frac{5}{3}', '\\frac{5}{3}'), true);
  assert.equal(twoByTwoVerificationValid('x - y = 5/3', { x: 7 / 3, y: 2 / 3 }, '\\frac{4}{3}', '\\frac{5}{3}'), false);
});

test('the systems work trail compresses completed mathematical decisions instead of keeping every stage full-size', () => {
  assert.match(modeSource, /function SystemsWorkTrail/);
  assert.match(modeSource, /mathmaster-systems-completed-work/);
  assert.match(modeSource, /workTrailStages/);
  // Standalone systems say Equation 1/2; reduced 3×3 subsystems use R₁/R₂.
  const trail = region(modeSource, 'const workTrailStages = useMemo(', '  ]);', 'work trail stages');
  assert.match(trail, /equationName\(Number\(substitution\.targetEquationIndex/);
  assert.match(modeSource, /const equationName = \(index\) => subsystem\?\.equationLabels\?\.\[index\] \|\| `Equation \$\{index \+ 1\}`;/);
});

test('elimination aligns both equations in one column stack and keeps the accepted combination under the rule', () => {
  const board = eliminationBoardSource();
  assert.match(board, /<EliminationStackRow\s*rowId=\{index\}\s*variables=\{variables\}\s*target=\{target\}/);
  // Target terms are shown cancelled once the combination is accepted.
  assert.match(board, /cancelled=\{Boolean\(combination\.cancelledRows\?\.\[index\]\) \|\| combinationLocked\}/);
  // The combined equation is a row of the same stack, under the rule, and the
  // board stays on the page as the written record.
  assert.match(board, /<div className="mathmaster-elim-rule" aria-hidden="true" \/>\s*\{combinationLocked \? \(\s*<EliminationStackRow rowId="combined"/);
  assert.doesNotMatch(modeSource, /combinationLocked && !firstSolvedDone/);
});


test('V5 solveSystem intent preserves the algebraic systemsWorkspace contract', () => {
  const compiled = compileAuthoringIntentV5({
    schemaVersion: 5,
    assignment: {
      title: 'Algebraic systems V5 compile',
      courseId: 'algebra2',
      instructionalPurpose: 'lesson',
      gradingPurpose: 'classwork',
    },
    sections: [{
      id: 'classwork',
      role: 'classwork',
      title: 'Classwork',
      questions: [{
        standard: 'A2.3A',
        prompt: 'Use substitution to solve the system.',
        studentActions: ['solveSystem'],
        mode: 'algebraic',
        method: 'substitution',
        equations: ['y = -4x + 12', '2x + y = 2'],
        variables: ['x', 'y'],
        requireVerification: true,
        askEfficiency: false,
      }],
    }],
  });

  const question = compiled.package.sections[0].questions[0];
  assert.equal(question.type, 'systemsWorkspace');
  assert.equal(question.mode, 'algebraic');
  assert.equal(question.method, 'substitution');
  assert.deepEqual(question.equations, ['y = -4x + 12', '2x + y = 2']);
  assert.deepEqual(question.variables, ['x', 'y']);
  assert.equal(question.requireVerification, true);
  assert.equal(question.askEfficiency, false);
  assert.equal(validateToolQuestion(question).isValid, true);
});


test('systems preserves the exact solved expression separately from its numeric grading value', () => {
  // The record keeps the student's exact expression beside its number (the
  // reader moved to the shared engine, where the step sweep runs it too).
  const record = solvedRecordFor('y = \\frac{-5}{4}', 'y');
  assert.equal(record.variable, 'y');
  assert.equal(record.value, -1.25);
  assert.equal(solvedRecordExpression(record), '-5 / 4');
  assert.equal(solvedRecordExpression({ variable: 'y', value: 7 / 3, expression: '(14) / (6)' }), '7/3');
  assert.match(modeSource, /solvedRecordFor\(latexResponse, survivingVariable\)/);
  assert.match(modeSource, /solvedRecordFor\(latexResponse, removedVariable\)/);
  assert.match(modeSource, /firstSolvedExpression = firstSolvedDone \? solvedRecordExpression\(firstSolved\) : ''/);
  assert.match(modeSource, /substituteIntoEquation\(equations\[backSub\.equationIndex\], survivingVariable, firstSolvedExpression\)/);
  assert.doesNotMatch(modeSource, /substituteIntoEquation\(equations\[backSub\.equationIndex\], survivingVariable, String\(firstSolved\.value\)\)/);
});

test('back-substitution and verification tokens use exact expressions instead of decimalized numeric values', () => {
  assert.match(modeSource, /expression=\{firstSolvedExpression\}/);
  assert.match(modeSource, /solutionExpressions\[variable\]/);
  assert.match(modeSource, /placedValues=\{Object\.fromEntries\([\s\S]*solutionExpressions\[variable\]/);
  assert.match(modeSource, /substituteIntoEquation\(eq, variables\[0\], solutionExpressions\[variables\[0\]\]\)/);
});

test('systems work trail renders mathematical summaries as MathDisplay instead of exposing machine syntax', () => {
  const trail = region(modeSource, 'function SystemsWorkTrail', 'export { solvedExpressionFor', 'SystemsWorkTrail');
  assert.match(trail, /stage\.summaryMath \|\| stage\.summaryLatex/);
  assert.match(trail, /value=\{stage\.summaryLatex \|\| stage\.summaryMath\}/);
  assert.match(trail, /format=\{stage\.summaryLatex \? 'latex' : 'ascii-math'\}/);
  assert.match(modeSource, /summaryMath: isolationDone/);
  assert.match(modeSource, /summaryLatex: isolationDone/);
  assert.match(modeSource, /displayedIsolationExpression/);
  assert.match(modeSource, /summaryMath: substitution\.equationText \? classroomEquationText/);
  assert.match(modeSource, /summaryLatex: substitution\.equationText/);
});

test('the isolation work trail follows the student-selected simplified token form when one exists', () => {
  assert.match(modeSource, /displayedIsolationExpression = presentableExpression\(substitutionTokenExpression \|\| isolatedExpr \|\| ''\)/);
  assert.match(modeSource, /summaryMath: isolationDone && selection\.variable \? `\$\{selection\.variable\} = \$\{displayedIsolationExpression\}`/);
});


test('Systems Undo falls back to parent workflow history after local Step Algebra history is exhausted', () => {
  assert.match(modeSource, /embeddedUndoController\?\.canUndo/);
  assert.match(modeSource, /: undoHistory\.capability/);
  assert.doesNotMatch(modeSource, /disabled:\s*!embeddedUndoController\.canUndo/);
});

test('completed systems history carries classroom LaTeX in addition to machine-safe math text', () => {
  assert.match(modeSource, /classroomEquationText/);
  assert.match(modeSource, /classroomEquationLatex/);
  assert.match(modeSource, /classroomAssignmentLatex/);
  assert.match(modeSource, /summaryMath:/);
  assert.match(modeSource, /summaryLatex:/);
  const trail = region(modeSource, 'function SystemsWorkTrail', 'export { solvedExpressionFor', 'SystemsWorkTrail');
  assert.match(trail, /format=\{stage\.summaryLatex \? 'latex' : 'ascii-math'\}/);
});

test('solvedRecordExpression falls back to clean exact number when raw expression contains unsimplified arithmetic', () => {
  // A simplified expression is kept as written; one with arithmetic left in
  // it is replaced by the clean exact number, never a float.
  assert.equal(solvedRecordExpression({ variable: 'x', value: -6.25, expression: '-(25 / 4)' }), '-(25 / 4)');
  assert.equal(solvedRecordExpression({ variable: 'x', value: -6.25, expression: '0 - 25 / 4' }), '-25/4');
  assert.equal(solvedRecordExpression({ variable: 'x', value: 1 / 3, expression: '(20) / (60)' }), '1/3');
  assert.match(modeSource, /firstSolvedExpression = firstSolvedDone \? solvedRecordExpression\(firstSolved\) : ''/);
});

test('scale editor clears default multiplier 1 when opened and restores 1 when kept as written', () => {
  assert.match(modeSource, /if\s*\(multipliers\[index\] === '1'\)\s*setMultiplierValue\(index, ''\);/);
  assert.match(modeSource, /setMultiplierValue\(index, '1'\);/);
});

