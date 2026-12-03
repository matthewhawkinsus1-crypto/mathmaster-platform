import test from 'node:test';
import assert from 'node:assert/strict';
import { region } from './helpers/sourceContract.mjs';
import { readFile } from 'node:fs/promises';
import { existsSync as existsSyncFs } from 'node:fs';

const existsSyncCss = () => existsSyncFs(new URL('../../src/components/common/SolverWorkspaceFrame.css', import.meta.url));

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

// The legacy SolverWorkspaceFrame (a fullscreen shell that set role="dialog"
// and aria-modal on the engine by hand) was never rendered after Work View
// replaced it, so wave 2 (job H) deleted it rather than re-plumb its modal.
// Universal Work View (EnlargeableFigure on useModalDialog) is the one shell.
test('the legacy solver frame is gone and nothing imports it', async () => {
  assert.equal(existsSyncCss(), false, 'its stylesheet went with it (nothing imported it)');
  const { existsSync, readdirSync, statSync, readFileSync } = await import('node:fs');
  const path = await import('node:path');
  assert.equal(existsSync(new URL('../../src/components/common/SolverWorkspaceFrame.jsx', import.meta.url)), false);
  const root = new URL('../../src/', import.meta.url).pathname;
  const importers = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const file = path.join(dir, name);
      if (statSync(file).isDirectory()) { walk(file); continue; }
      if (/\.jsx?$/.test(name) && /SolverWorkspaceFrame(?:\.jsx)?['"]/.test(readFileSync(file, 'utf8'))) importers.push(file);
    }
  };
  walk(root);
  assert.deepEqual(importers, []);
});

test('QuestionEngine owns the shared solver workspace state and resets it per question', async () => {
  const source = await read('src/QuestionEngine.jsx');

  assert.match(source, /const \[solverWorkspaceMode, setSolverWorkspaceMode\] = useState\('normal'\)/);
  assert.match(source, /const solverWorkspaceActive = solverWorkspaceMode !== 'normal'/);
  assert.match(source, /setSolverWorkspaceMode\('normal'\)/);
  assert.match(source, /workspaceMode:\s*solverWorkspaceMode/);
  assert.match(source, /onWorkspaceModeChange:\s*setSolverWorkspaceMode/);
  assert.match(source, /workspaceMode=\{solverWorkspaceMode\}/);
  // Guided Notes are no longer drawn in the work area in either mode: they open from the Notes button.
  assert.doesNotMatch(source, /solverWorkspaceActive\s*&&\s*guidedCoach/);
});

test('Universal Work View reuses assignment Undo, Scratchpad, Help, and final Submit actions', async () => {
  const question = await read('src/QuestionEngine.jsx');
  const shell = await read('src/components/common/EnlargeableFigure.jsx');
  const step = await read('src/StepByStepAlgebra.jsx');
  const relation = await read('src/MultiRelationAlgebra.jsx');

  assert.equal((question.match(/<GuidedClassworkCoach/g) || []).length, 1);
  assert.match(question, /const guidedCoachEnabled =/);
  assert.match(question, /const guidedCoach = \(/);
  assert.match(question, /const workspaceActions = \{/);
  assert.match(question, /undo:\s*\{/);
  // Work View's Undo is the assignment's own controller (it is unavailable
  // while grading or paused, pass 3 review: tests/platform/workViewStage3D).
  const workViewUndo = question.slice(question.indexOf('const workspaceActions = {'), question.indexOf('scratchpad: {', question.indexOf('const workspaceActions = {')));
  assert.match(workViewUndo, /onClick:\s*\(\) => \{?[^}]*undoController\?\.onUndo\?\.\(\)/);
  assert.match(question, /scratchpad:\s*\{/);
  assert.match(question, /onClick:\s*openScratchpad/);
  // Work View's Help drawer carries the platform Hint panel, which every
  // question type has. Guided Notes are in the Notes pop-up, which the rail
  // opens over Work View (2026-12-02).
  const help = region(question, '    help: helpControlAvailable', '} : null,', 'the Work View help action');
  assert.match(help, /content: hintPanel,/);
  // The lesson's notes, that is: a tool's steps alone are already in this rail's Help, and a
  // second button for them pushed Start over off a short landscape phone.
  assert.match(question, /\.\.\.\(lessonNotesAvailable \? \[\{ id: 'notes', [^\]]*onAction: openNotes[^\]]*\}\] : \[\]\),/, 'Notes is on the Work View rail');
  assert.doesNotMatch(question, /\.\.\.\(notesAvailable \? \[\{ id: 'notes'/, 'not for a tool\'s steps alone');
  assert.match(question, /submit:\s*!locked && shouldShowSubmit/);
  assert.match(question, /onClick:\s*handleSubmit/);
  assert.match(question, /disabled:\s*submitDisabled/);
  assert.match(question, /<WorkViewCapabilityProvider capabilities=\{\{/);

  assert.match(step, /<EnlargeableFigure/);
  assert.match(relation, /<EnlargeableFigure/);
  assert.match(shell, /registeredCapabilities\.undo/);
  assert.match(shell, /registeredCapabilities\.primaryActions/);
  assert.match(shell, /registeredCapabilities\.secondaryActions/);
  assert.doesNotMatch(step, /<SolverWorkspaceFrame/);
  assert.doesNotMatch(relation, /<SolverWorkspaceFrame/);
});

test('MobileViewport hides task and normal action bars during enlarged or focus workspace without mutating task collapse state', async () => {
  const source = await read('src/components/student/MobileViewportContainer.jsx');

  assert.match(source, /workspaceMode = 'normal'/);
  assert.match(source, /const workspaceActive = workspaceMode !== 'normal'/);
  assert.match(source, /!workspaceActive && \(\s*<div (?:ref=\{[^}]*\}\s*)?className=\{`mathmaster-desktop-question-anchor/);
  assert.match(source, /!workspaceActive && !isMobile && \(workBar \|\| actionButtons\)/);
  assert.match(source, /!workspaceActive && isMobile && !isLandscape && \(actionButtons \|\| workBar\)/);
  assert.match(source, /<div ref=\{workspaceRef\} className="math-tool-workspace" role=\{hostHasMain \? undefined : 'main'\}>[\s\S]*key="math-tool-workspace"/,
    'the mathematical workspace remains one stable child while responsive chrome changes');
  assert.match(source, /!workspaceActive && \(\s*<section className="question-prompt-panel"/);
  assert.match(source, /solver-workspace-active/);
  assert.doesNotMatch(source, /setIsPromptCollapsed\(true\).*workspaceMode/s);
});

test('both algebra solvers preserve their public entry points while using Universal Work View', async () => {
  const step = await read('src/StepByStepAlgebra.jsx');
  const relation = await read('src/MultiRelationAlgebra.jsx');
  assert.match(step, /StepByStepAlgebraCore/);
  assert.match(step, /EnlargeableFigure/);
  assert.match(step, /export \* from '\.\/StepByStepAlgebraCore'/);
  assert.match(relation, /MultiRelationAlgebraCore/);
  assert.match(relation, /EnlargeableFigure/);
  assert.match(relation, /export \* from '\.\/MultiRelationAlgebraCore'/);
  assert.match(step, /const focusPanel\s*=/);
  assert.match(relation, /const focusPanel\s*=/);
  assert.match(step, /equationInput:/);
  assert.match(step, /numericControls:/);
  assert.match(relation, /equationInput:/);
  assert.match(relation, /numericControls:/);
  assert.doesNotMatch(step, /<SolverWorkspaceFrame/);
  assert.doesNotMatch(relation, /<SolverWorkspaceFrame/);
});

test('multi-relation workspace uses presentation-only density for branches and absolute-value split entry', async () => {
  const wrapper = await read('src/MultiRelationAlgebra.jsx');
  const core = await read('src/MultiRelationAlgebraCore.jsx');

  assert.match(wrapper, /const denseWorkspace = props\.workspaceMode !== 'normal'/);
  assert.match(wrapper, /denseWorkspace=\{denseWorkspace\}/);
  assert.match(core, /denseWorkspace = false/);
  assert.match(core, /multi-relation-branches--dense/);
  assert.match(core, /multi-relation-branch--dense/);
  assert.match(core, /multi-relation-absolute-split-fields--dense/);
  assert.match(core, /denseWorkspace && relationState\.branches\.length > 1 && operationDock/);
  assert.match(core, /!denseWorkspace && branchIndex === 1 && relationState\.branches\.length > 1 && operationDock/);
  assert.equal((core.match(/className="multi-relation-operation-dock"/g) || []).length, 1);
});
