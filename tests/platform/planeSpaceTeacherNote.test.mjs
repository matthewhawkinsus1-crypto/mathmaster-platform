/*
 * PLANE SPACE: THE NOTE "FOR THE TEACHER" IS FOR A TEACHER ONLY.
 *
 * Under the buttons a teacher previewing the item is told how it is marked
 * (no answer key; the server works it out) and that the meeting point is a
 * dot with no numbers. A student must never be shown that note. Until now
 * only a browser check (tests/browser/planeSpaceFit.mjs) held this, and no
 * script runs that file, so showing the note to a student, or never showing
 * it, turned nothing in the suite red. Asked by the screen auditor.
 *
 * The tool is rendered through Vite as a first render (static markup, no
 * effects) inside the runtime context the question engine gives it, once as
 * a student and once as a teacher, for each activity.
 */
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { closeEngine, loadEngine } from './helpers/actionBarRender.mjs';

after(closeEngine);

const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const ITEMS = {
  'Build it': { questionId: 'note-build', type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'onePoint', prompt: 'Build a system with exactly one solution.', startPlanes: FLOORS },
  'Turn the planes': { questionId: 'note-turn', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', prompt: 'Turn the planes.', system: { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] } },
};

const render = async (questionData, runtime) => {
  const { server } = await loadEngine();
  const { default: PlaneSpace } = await server.ssrLoadModule('/src/tools/planeSpace/PlaneSpace.jsx');
  const { ToolRuntimeProvider } = await server.ssrLoadModule('/src/tools/shared/ToolRuntimeContext.jsx');
  const previous = globalThis.window;
  const storage = () => { const values = new Map(); return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, String(value)); }, removeItem: (key) => { values.delete(key); } }; };
  globalThis.window = { localStorage: storage(), sessionStorage: storage(), addEventListener() {}, removeEventListener() {} };
  try {
    const { prelude } = await prerenderToNodeStream(React.createElement(ToolRuntimeProvider, runtime, React.createElement(PlaneSpace, { questionData, onAction() {} })));
    let html = '';
    for await (const chunk of prelude) html += chunk;
    return html;
  } finally {
    if (previous === undefined) delete globalThis.window; else globalThis.window = previous;
  }
};

const NOTE = 'data-plane-space-teacher-note';

for (const [name, item] of Object.entries(ITEMS)) {
  test(`${name}: a student's screen never carries the teacher's note; a teacher's preview does`, async () => {
    const student = await render(item, { teacherView: false });
    assert.ok(student.includes('mm-plane-space'), 'the tool is drawn for a student');
    assert.ok(!student.includes(NOTE), 'a student is not shown the note');
    assert.ok(!student.includes('For the teacher'), 'nor its words');
    assert.ok(!student.includes('no answer key'), 'nor how the item is marked');

    // Not where verdicts are withheld either (an exit ticket, a test), nor once the question is closed.
    for (const runtime of [{ verdictsWithheld: true }, { questionTerminal: true }, { showImmediateFeedback: false, verdictsWithheld: true, questionTerminal: true }]) {
      assert.ok(!(await render(item, { ...runtime, teacherView: false })).includes(NOTE), `no note for a student with ${JSON.stringify(runtime)}`);
    }

    const teacher = await render(item, { teacherView: true });
    assert.ok(teacher.includes(NOTE), 'a teacher is shown the note');
    assert.ok(teacher.includes('For the teacher'));
    assert.ok(teacher.includes('This item has no answer key'), 'it says there is no answer key');
    assert.ok(teacher.includes('a dot with no numbers on it'), 'and that the meeting point carries no numbers');
  });
}

test('with nothing said about who is looking, the note is not shown', async () => {
  assert.ok(!(await render(ITEMS['Build it'], {})).includes(NOTE));
});
