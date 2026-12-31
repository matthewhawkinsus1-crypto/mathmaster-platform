// CAN A STUDENT DO THE ACTIVITY IN WORK VIEW — AND COME BACK OUT WITH IT?
//
//   npx vite --port 5199 --strictPort &
//   node tests/browser/workViewMatrix.mjs
//   node tests/browser/workViewMatrix.mjs --write    # refresh the fixture
//   WORK_VIEW_SHOTS=/tmp/shots node tests/browser/workViewMatrix.mjs
//
// Stage 3A moved five tool families onto the shared Work View shell. Enlarging
// used to mean a bigger graph with the controls left behind the backdrop, so
// the rules below are about the ACTIVITY reaching the enlarged view, not about
// the picture:
//
//   CONTROLS   every capability the tool registered is on screen and pressable.
//              A Fit View button that rendered below the fold is not a control
//              the student has.
//   CLIPPED    no registered control is cut off by the edge of the viewport or
//              by its own scroll container.
//   COVER      nothing floats over the workspace. The action region is a grid
//              row, so it takes height from the graph rather than sitting on
//              top of it — the failure the brief names outright.
//   MAJORITY   on a phone the mathematics gets most of the usable viewport.
//              A Work View that spends half a 390px screen on chrome has not
//              enlarged anything.
//   CHROME     no section tabs, question bubbles or TEKS badges over the tool
//              on a narrow screen.
//   AXIS       no more major tick labels than the shared scale service allows.
//              200 numbers along an axis is a grey band, not a readable scale.
//   UNDO       after one edit the platform Undo is enabled, and pressing it
//              takes the edit back.
//   CAMERA     Fit View changes the camera and NOTHING else: not the plotted
//              points, not the undo depth.
//   STATE      entering and leaving Work View, opening drawers and rotating the
//              phone leave the mathematics exactly as it was. This is the #185
//              class of bug — display fitting rewriting `predictionX` — and it
//              is the one rule here that is about correctness rather than
//              layout.
//
// Findings land in tests/platform/fixtures/workViewMatrixFindings.json, which
// tests/platform/workViewMatrixFindings.test.mjs asserts is empty — so a
// regression fails the ordinary suite with no browser needed. Screenshots are
// written beside them for the CI artifact.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const FINDINGS = path.join(repo, 'tests/platform/fixtures/workViewMatrixFindings.json');
const SHOTS = process.env.WORK_VIEW_SHOTS || path.join(repo, 'tests/browser/artifacts/workView');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://localhost:5199';
const WRITE = process.argv.includes('--write');

// The shared scale service caps major labels at 12. Asserted here against the
// rendered axis rather than against the service, because a tool with its own
// renderer can bypass the service and only the DOM says whether it did.
const MAX_AXIS_LABELS = 12;
// What fraction of the usable viewport the mathematics gets on a phone. The
// rest is the thin header, the drawers when open, and the action row.
const MIN_MOBILE_WORKSPACE_SHARE = 0.55;

const DEVICES = [
  { id: 'chromebook', width: 1366, height: 768, mobile: false },
  { id: 'chromebook-67-percent-css', width: 2039, height: 1146, mobile: false },
  { id: 'desktop', width: 1920, height: 1080, mobile: false },
  { id: 'iphone-portrait', width: 390, height: 844, mobile: true },
  { id: 'iphone-landscape', width: 844, height: 390, mobile: true },
];

/*
 * One question per family, authored the way the bank authors them.
 *
 * `edit` is how a student makes a mathematical change on that tool, and
 * `readState` is what must survive Work View opening, closing, rotating and
 * both drawers. They are different per tool because the answer is: points on
 * one, parameters on another, a dropdown on a third.
 */
const SCENES = [
  {
    id: 'staged-restricted-linear-analysis',
    family: 'QuestionEngineWorkflow',
    staged: true,
    marksPlane: true,
    question: {
      id: 'staged-restricted-linear-analysis',
      type: 'graphAnalysis',
      // Mirror the production failure that motivated #231: the graph is GIVEN
      // and the student moves through analysis stages. Do not let this fixture
      // fall back to functionCharacteristics.defaultAsk, because that begins
      // with a plotting stage and tests a different workflow entirely.
      recipe: {
        name: 'functionCharacteristics',
        ask: ['domain', 'range', 'xInterceptExists', 'yInterceptExists', 'behavior'],
      },
      prompt: 'Analyze the restricted linear graph. Determine domain, range, intercepts/zero, and whether the function is increasing or decreasing.',
      graph: { xMin: -5, xMax: 7, yMin: -1, yMax: 8, xStep: 1, yStep: 1 },
      functionSpec: {
        type: 'linear',
        m: -1,
        b: 5,
        domain: { min: -2, max: 5, minClosed: true, maxClosed: true },
      },
      functionFamily: 'Linear',
      correctDomain: '-2 <= x <= 5',
      correctRange: '0 <= y <= 7',
      xIntercepts: [[5, 0]],
      yIntercept: [0, 5],
      behavior: 'Decreasing everywhere',
    },
  },
  {
    id: 'step-algebra-operations',
    family: 'StepAlgebra2',
    marksPlane: false,
    question: {
      questionId: 'step-algebra-operations', type: 'stepAlgebra2',
      prompt: 'Solve 3x + 6 = 21 by applying operations to both sides.',
      equation: { a: 3, b: 6, c: 21 },
    },
  },
  {
    id: 'balance-algebra',
    family: 'StepByStepAlgebra',
    scratchpadTransition: true,
    marksPlane: false,
    question: {
      questionId: 'balance-algebra', type: 'stepAlgebra',
      prompt: 'Solve 2x + 5 = 19 and show each balanced step.',
      equation: '2*x + 5 = 19', variable: 'x', answer: '7',
      supportPresentation: { algebraAutoApply: true },
    },
  },
  {
    id: 'split-absolute-algebra',
    family: 'MultiRelationAlgebra',
    marksPlane: false,
    question: {
      questionId: 'split-absolute-algebra', type: 'stepAlgebra',
      prompt: 'Solve |x - 2| = 5 and keep both branches.',
      equation: '|x - 2| = 5', variable: 'x', acceptedAnswers: ['-3', '7'],
    },
  },
  {
    id: 'sequence-full-bridge',
    family: 'SequenceExplorer',
    marksPlane: true,
    question: {
      questionId: 'sequence-full-bridge', type: 'sequenceExplorer', mode: 'fullBridge',
      prompt: 'Complete the table, plot the terms, and write both sequence rules.',
      sequence: { kind: 'arithmetic', first: 3, difference: 2 }, displayCount: 5, targetN: 8,
      studentActions: ['buildSequenceTable', 'plotSequence', 'analyzeSequence', 'writeExplicit', 'writeRecursive', 'findSequenceTerm'],
    },
  },
  {
    id: 'systems-linear',
    family: 'SystemsWorkspace',
    marksPlane: false,
    question: {
      questionId: 'systems-linear', type: 'systemsWorkspace', mode: 'linear',
      prompt: 'Classify the system and give its solution.',
      system: { m1: 2, b1: 1, m2: -1, b2: 7 },
      graph: { xMin: -6, xMax: 8, yMin: -6, yMax: 12 },
    },
  },
  {
    id: 'transformations-plot',
    family: 'TransformationsLab',
    marksPlane: true,
    question: {
      id: 'transformations-plot',
      type: 'transformationsLab',
      prompt: 'Transform the graph by moving each defining point to its new location.',
      mode: 'plotTransform',
      family: 'linear',
      target: { a: 1, b: 1, h: 2, k: -3 },
      sourcePoints: [[-2, 1], [0, 3], [2, 5]],
      sourceLabel: 'Source graph',
      graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
      snapStep: 1,
    },
  },
  {
    id: 'transformations-match',
    family: 'TransformationsLab',
    marksPlane: false,
    question: {
      id: 'transformations-match',
      type: 'transformationsLab',
      prompt: 'Change a, h and k until your graph sits on the dashed target.',
      mode: 'match',
      family: 'quadratic',
      target: { a: 2, h: -1, k: 3 },
      initial: { a: 1, h: 0, k: 0 },
      graphBounds: { xMin: -7, xMax: 7, yMin: -7, yMax: 9 },
    },
  },
  {
    id: 'graphing2-construct',
    family: 'Graphing2',
    marksPlane: true,
    question: {
      id: 'graphing2-construct',
      type: 'graphing2',
      prompt: 'Graph y = 2x + 1 using two points.',
      mode: 'slopeIntercept',
      line: { m: 2, b: 1 },
      graphBounds: { xMin: -6, xMax: 6, yMin: -8, yMax: 10 },
      tolerance: 0.12,
    },
  },
  {
    id: 'function-investigation',
    family: 'FunctionInvestigation2',
    marksPlane: false,
    question: {
      id: 'function-investigation',
      type: 'functionInvestigation2',
      prompt: 'Find every point where this graph crosses an axis.',
      mode: 'intercepts',
      function: { type: 'quadratic', a: 1, h: 2, k: -4 },
      graphBounds: { xMin: -7, xMax: 9, yMin: -9, yMax: 9 },
    },
  },
  {
    id: 'constraint-builder',
    family: 'ConstraintFunctionBuilder',
    scratchpadTransition: true,
    marksPlane: false,
    question: {
      id: 'constraint-builder',
      type: 'constraintFunctionBuilder',
      prompt: 'Build any relation that has a maximum and puts its vertex in Quadrant II.',
      allowedFamilies: ['quadratic', 'absolute', 'linear'],
      constraints: [
        { id: 'family', kind: 'family', value: 'quadratic', label: 'A quadratic relation' },
        { id: 'max', kind: 'extremum', value: 'maximum', label: 'Has a maximum' },
        { id: 'quadrant', kind: 'vertexQuadrant', value: 'II', label: 'Vertex in Quadrant II' },
      ],
      graph: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
    },
  },
  {
    id: 'graph-construction',
    family: 'InteractiveGraphWorkspace',
    marksPlane: true,
    question: {
      id: 'graph-construction',
      type: 'functionGraph',
      prompt: 'Graph y = 2x + 1, then give its domain.',
      functionSpec: { type: 'linear', m: 2, b: 1 },
      pointTasks: [
        { id: 'p1', label: 'Plot the point where x = 0', x: 0, expected: [0, 1] },
        { id: 'p2', label: 'Plot the point where x = 2', x: 2, expected: [2, 5] },
      ],
      analysisParts: [
        { id: 'domain', kind: 'domain', notation: 'interval', acceptedAnswers: ['(-∞, ∞)', '(-inf, inf)'] },
      ],
    },
  },
];

/* ------------------------------------------------------------------ probes */

// Serialised into the page, so everything they need has to be inside them.
const VISIBILITY_HELPERS = `
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const style = getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0.05;
  };
  const label = (el) => (el.getAttribute('data-work-view-action')
    || el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 32);
`;

const OPEN_WORK_VIEW = () => {
  // An aiming tool on a wide screen opens Work View for the student, so there
  // is no button left to press. Already open is the success case, not a
  // missing control.
  if (document.querySelector('.mathmaster-work-view-host[data-open="true"]')) return true;
  const opener = [...document.querySelectorAll('button')]
    .filter((el) => el.getBoundingClientRect().width > 0)
    .find((el) => /enlarge|work view/i.test(el.textContent || ''));
  if (!opener) return false;
  opener.click();
  return true;
};

const CLOSE_WORK_VIEW = () => {
  const shell = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
  const close = shell && [...shell.querySelectorAll('.mathmaster-work-view-header button')]
    .find((el) => /close/i.test(el.textContent || ''));
  close?.click();
  return Boolean(close);
};

const TOGGLE_DRAWER = (name) => {
  const shell = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
  const button = shell && [...shell.querySelectorAll('.mathmaster-work-view-header button')]
    .find((el) => (el.textContent || '').trim().toLowerCase() === name);
  button?.click();
  return Boolean(button);
};

// Everything the rules above need, read off the live modal in one pass.
const MEASURE_WORK_VIEW = new Function(`
  ${VISIBILITY_HELPERS}
  const shell = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
  if (!shell) return { open: false };
  const shellBox = shell.getBoundingClientRect();
  const actions = shell.querySelector('.mathmaster-work-view-actions');
  const surface = shell.querySelector('.mathmaster-work-view-surface');
  const registered = [...shell.querySelectorAll('[data-work-view-action]')];
  const viewportBox = { width: window.innerWidth, height: window.innerHeight };

  const planes = [...shell.querySelectorAll('svg')].filter(visible)
    .map((svg) => ({ element: svg, box: svg.getBoundingClientRect(), labels: svg.querySelectorAll('text').length }))
    .sort((a, b) => (b.box.width * b.box.height) - (a.box.width * a.box.height));
  const plane = planes[0] || null;

  // WHAT THE WORKSPACE ACTUALLY HAS, ONCE THE KEYPAD STANDS IN FRONT OF IT.
  //
  // MathMaster's numeric keypad is a fixed panel above everything, so while it
  // is up the panel genuinely is shorter. Measuring the workspace against the
  // whole screen would read that as the layout failing to fill the shell, and
  // measuring the plane's full box would read a scrolled surface as an overlap.
  // Both are the probe being wrong, not the layout.
  const keypad = document.querySelector('.mathmaster-mobile-numeric-keypad');
  const keypadBox = keypad && visible(keypad) ? keypad.getBoundingClientRect() : null;
  const availableBottom = keypadBox ? Math.min(shellBox.bottom, keypadBox.top) : shellBox.bottom;
  const availableHeight = Math.max(1, availableBottom - shellBox.top);
  const surfaceBox = surface ? surface.getBoundingClientRect() : null;
  // The part of the plane the student can ACTUALLY see.
  //
  // Staged workflows add nested scroll/clipping containers between the SVG and
  // the outer Work View surface. Looking only at the outer surface made this
  // probe sample an off-screen part of the SVG underneath the workflow footer
  // and falsely report Previous/Next Step as covering the graph. Intersect the
  // SVG through every clipping ancestor up to the Work View surface so this
  // measurement matches what the browser actually paints.
  const clippedVisibleRect = (element, outer) => {
    if (!element) return null;
    const start = element.getBoundingClientRect();
    const rect = { left: start.left, right: start.right, top: start.top, bottom: start.bottom };
    let node = element.parentElement;
    while (node) {
      const style = getComputedStyle(node);
      const clipsX = /^(hidden|clip|auto|scroll)$/.test(style.overflowX);
      const clipsY = /^(hidden|clip|auto|scroll)$/.test(style.overflowY);
      if (clipsX || clipsY) {
        const box = node.getBoundingClientRect();
        if (clipsX) {
          rect.left = Math.max(rect.left, box.left);
          rect.right = Math.min(rect.right, box.right);
        }
        if (clipsY) {
          rect.top = Math.max(rect.top, box.top);
          rect.bottom = Math.min(rect.bottom, box.bottom);
        }
      }
      if (node === outer) break;
      node = node.parentElement;
    }
    return rect;
  };
  const planeSeen = plane ? clippedVisibleRect(plane.element, surface) : null;

  // A control is clipped when any edge of it falls outside the viewport, or
  // outside the scroll container it lives in. Both are ways for a registered
  // capability to be present in the DOM and unusable.
  const clipped = [];
  const offScreen = [];
  registered.concat([...shell.querySelectorAll('.mathmaster-work-view-header button')]).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!visible(el)) { offScreen.push(label(el)); return; }
    if (r.left < -1 || r.top < -1 || r.right > viewportBox.width + 1 || r.bottom > viewportBox.height + 1) {
      clipped.push(label(el) + ' @' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    }
    if (r.height < 44) clipped.push(label(el) + ' only ' + Math.round(r.height) + 'px tall');
  });

  // IS EACH REGISTERED CONTROL THE THING A FINGER ACTUALLY REACHES?
  //
  // Present, visible and unclipped is not enough. The calculator launcher is
  // fixed to the bottom-right corner with a z-index far above this panel, and
  // on a 390px phone it sat directly on the Clear button: the control was in
  // the DOM, the right size, in the viewport, and untappable. Ask the browser
  // what is on top at the middle of each one.
  const buried = [];
  registered.filter(visible).forEach((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) {
      buried.push(label(el) + ' is under ' + (hit.className ? String(hit.className).slice(0, 40) : hit.tagName));
    }
  });

  // Does anything sit ON the graph? Sample the middle of the plane: whatever
  // the browser says is on top there is what a student's finger reaches.
  let covering = null;
  // Sampled at the middle of the VISIBLE part of the plane, not of its full box.
  // The workspace surface scrolls — focusing a parameter field scrolls the graph
  // most of the way out of view — and the full box's centre then lands below the
  // surface entirely, on whatever is painted there. That reads as an overlay and
  // is nothing of the kind. Too little left to sample means the student has
  // scrolled the graph away, which is their choice and not an occlusion.
  if (plane && planeSeen && planeSeen.bottom - planeSeen.top > 24 && planeSeen.right - planeSeen.left > 24) {
    const midX = Math.round((planeSeen.left + planeSeen.right) / 2);
    const midY = Math.round((planeSeen.top + planeSeen.bottom) / 2);
    const top = document.elementFromPoint(midX, midY);
    if (top && !top.closest('svg') && !top.classList.contains('mathmaster-work-view-surface')) {
      covering = (top.className && String(top.className).slice(0, 48)) || top.tagName;
    }
    // And does the action region overlap it?
    if (actions && planeSeen) {
      const a = actions.getBoundingClientRect();
      const overlapW = Math.min(a.right, planeSeen.right) - Math.max(a.left, planeSeen.left);
      const overlapH = Math.min(a.bottom, planeSeen.bottom) - Math.max(a.top, planeSeen.top);
      if (overlapW > 2 && overlapH > 2) covering = 'work-view-actions overlaps the plane by ' + Math.round(overlapW) + 'x' + Math.round(overlapH);
    }
  }

  return {
    open: true,
    layout: shell.getAttribute('data-layout'),
    orientation: shell.getAttribute('data-orientation'),
    controlsPlacement: shell.getAttribute('data-controls'),
    shell: { w: Math.round(shellBox.width), h: Math.round(shellBox.height) },
    coversViewport: shellBox.width >= viewportBox.width * 0.95 && shellBox.height >= viewportBox.height * 0.95,
    registeredControls: registered.filter(visible).map(label),
    cameraOnlyControls: registered.filter((el) => el.getAttribute('data-camera-only') === 'true').map(label),
    clipped,
    offScreen,
    buried,
    covering,
    plane: plane ? { w: Math.round(plane.box.width), h: Math.round(plane.box.height), labels: plane.labels } : null,
    axisLabels: plane ? plane.labels : 0,
    // The share of the shell the workspace surface actually gets.
    workspaceShare: surfaceBox ? (Math.min(surfaceBox.bottom, availableBottom) - surfaceBox.top) / availableHeight : 0,
    keypad: keypadBox ? Math.round(keypadBox.height) : 0,
    // DOES THE LAYOUT REACH THE BOTTOM OF THE PANEL?
    //
    // The shell rows are claimed by name because a closed drawer is
    // display:none and therefore not a grid item: with positional rows the
    // body landed in an auto row, sized itself to its content, and left a strip
    // of empty panel under it with the action row floating in the middle. The
    // panel still measured full-screen, so every other rule here passed.
    unusedPanel: Math.round(availableBottom - (actions ? actions.getBoundingClientRect().bottom : availableBottom)),
    instruction: (shell.querySelector('.mathmaster-work-view-instruction')?.textContent || '').trim().slice(0, 60),
    drawerOpen: shell.querySelector('.mathmaster-work-view-drawer[data-open="true"]')
      ? (shell.querySelector('.mathmaster-work-view-drawer[data-open="true"]').getAttribute('aria-label') || '')
      : null,
    undoEnabled: registered.some((el) => /undo/i.test(label(el)) && !el.disabled),
    overflowX: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
  };
`);

// Assignment chrome that must not be on screen over a narrow Work View.
const MEASURE_CHROME = new Function(`
  ${VISIBILITY_HELPERS}
  const selectors = [
    '.mathmaster-section-tabs',
    '.mathmaster-question-number-strip',
    '.mathmaster-assignment-unified-nav',
    '.mathmaster-question-alignment',
    '.mathmaster-tool-task-card',
  ];
  return selectors.filter((selector) => [...document.querySelectorAll(selector)].some(visible));
`);

/*
 * WHAT THE STUDENT HAS DECIDED, READ OFF THE DOM.
 *
 * Not the React state — the point of this probe is to catch a Work View change
 * that rewrote mathematics, and reading the same state the change would have
 * corrupted proves nothing. Plotted point labels, the value of every answer
 * field, every selected option. If any of these differ before and after, a
 * presentation change touched the mathematics.
 */
const READ_MATH_STATE = new Function(`
  ${VISIBILITY_HELPERS}
  const scope = document.querySelector('[data-scene-id]') || document.body;
  // THE TOOL'S OWN DOM ONLY.
  //
  // The shell's header, drawers and action rail exist in one layout and not the
  // other, so including them would make "before" and "after" differ for a reason
  // that has nothing to do with the mathematics — and would hide the failure
  // this probe is for. The tool subtree is the same instance either way, because
  // Work View is a CSS change around a child that is never remounted.
  const chrome = (el) => el.closest && el.closest('.mathmaster-work-view-header, .mathmaster-work-view-drawer, .mathmaster-work-view-actions, .mathmaster-work-view-instruction');
  const fields = [...scope.querySelectorAll('input, select, textarea, math-field')]
    .filter((el) => el.type !== 'hidden' && !chrome(el))
    .map((el) => (el.getAttribute('aria-label') || el.name || el.placeholder || el.id || '') + '=' + String(el.value));

  // WHAT THE STUDENT HAS PLACED, NOT WHAT THE PLANE HAPPENS TO BE DRAWING.
  //
  // The first version of this read every numeric <text> in the SVG, which meant
  // the axis tick labels and — the one that actually bit — the crosshair
  // coordinate readout that follows the pointer. A mouse resting over the plane
  // after a plot made "before" and "after" differ on their own, and three real
  // rules failed for a reason that had nothing to do with any of them.
  //
  // Student marks carry a P or S label; the tools each also state their
  // placements in words beside the plane, which is the reading that survives the
  // plane being a different size in the two layouts.
  const marks = [...scope.querySelectorAll('svg text')]
    .filter((node) => !chrome(node))
    .map((node) => (node.textContent || '').trim())
    .filter((text) => /^(P|S)\\d+$/.test(text));
  const placements = [...scope.querySelectorAll('dd, span, p')]
    .filter((el) => !chrome(el) && el.children.length === 0)
    .map((el) => (el.textContent || '').trim())
    .filter((text) => /^\\(-?\\d[^)]*\\)$/.test(text)
      || /^(Not placed|None yet|Undefined)$/.test(text)
      || /defining points plotted/.test(text)
      || /^y\\s*=/.test(text));
  const algebra = [...scope.querySelectorAll('[data-math-state]')]
    .filter((el) => !chrome(el))
    .map((el) => String(el.getAttribute('data-math-state') || '').trim())
    .filter(Boolean);
  return { fields, marks, placements, algebra };
`);

/*
 * ONE MATHEMATICAL EDIT, MADE THE WAY A STUDENT MAKES IT.
 *
 * Real pointer gestures through Playwright, not synthetic events dispatched at
 * an element. The first version of this probe dispatched PointerEvents and
 * plotted nothing — CoordinatePlane captures the pointer and reads its geometry
 * from getBoundingClientRect at event time, so a hand-built event with the right
 * coordinates still misses the capture it expects. A gate that cannot make the
 * edit cannot check the Undo that follows it, and it said so quietly.
 *
 * Each tool is edited the way its activity is answered: points on the plotting
 * ones, a parameter on the matching one, a typed intercept on the reading one.
 */
const planeBox = async (page) => {
  const box = await page.evaluate(() => {
    const shell = document.querySelector('.mathmaster-work-view-host[data-open="true"]') || document;
    const svg = [...shell.querySelectorAll('svg')]
      .filter((el) => el.getBoundingClientRect().width > 40)
      .sort((a, b) => (b.getBoundingClientRect().width * b.getBoundingClientRect().height)
        - (a.getBoundingClientRect().width * a.getBoundingClientRect().height))[0];
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  });
  return box;
};

// Press, slide, lift — the gesture a phone actually sends, and the one the
// plane grades on release rather than on touch-down.
const plotAt = async (page, fractionX, fractionY) => {
  const box = await planeBox(page);
  if (!box) return false;
  const x = box.x + box.width * fractionX;
  const y = box.y + box.height * fractionY;
  await page.mouse.move(x - 12, y - 12);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(250);
  return true;
};

const typeIntoFirstField = async (page, selector, value) => {
  const field = page.locator(`.mathmaster-work-view-host[data-open="true"] ${selector}`).first();
  if (!(await field.count())) return null;
  await field.fill(String(value));
  await field.dispatchEvent('change');
  await page.waitForTimeout(250);
  return `typed ${value}`;
};

const typeIntoMathField = async (page, selector, value) => {
  const field = page.locator(`.mathmaster-work-view-host[data-open="true"] ${selector}`).first();
  if (!(await field.count())) return null;
  await field.evaluate((mathField, nextValue) => {
    mathField.focus?.({ preventScroll: true });
    mathField.value = String(nextValue);
    const event = typeof InputEvent === 'function'
      ? new InputEvent('input', { bubbles: true, inputType: 'insertText', data: String(nextValue) })
      : new Event('input', { bubbles: true });
    mathField.dispatchEvent(event);
  }, String(value));
  await page.waitForTimeout(250);
  return `typed ${value}`;
};

/*
 * A BALANCED STEP IS COMMITTED WHEN THE BOARD SAYS SO, NOT AFTER A COUNT OF MILLISECONDS.
 *
 * The board plays the step for 620 ms and only then writes the new equation (StepByStepAlgebraCore.jsx,
 * `commitMove`). This probe used to wait 350 ms after "Keep as written" and 300 ms more before it read the
 * mathematics: 30 ms to spare on a quiet machine, none on a busy one. Read too early, "before Work View closed" was
 * the equation still being played (2x+5 = 19, the simplification box still up) and "after" was the committed one
 * (2x+1+5 = 1+19): reported as "closing Work View changed the mathematics", 6 of 14 runs under load on 27 December
 * 2026, when closing had changed nothing. Left open, the same board reached the same equation by itself.
 *
 * So the edit is finished when the equation the board states has moved on from the one before the edit and the
 * step's own box is gone. If that never comes the wait ends, and the scene fails by name: "the board never
 * committed the step" (`uncommittedSteps`, read where the scene's page errors are). The other rules would not say
 * so: the open simplification box already counts as a change a student can see (audit seven planted it).
 */
const uncommittedSteps = [];
const READ_COMMITTED_EQUATION = new Function(`
  const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]') || document;
  const stated = host.querySelector('[data-math-state]');
  return stated ? String(stated.getAttribute('data-math-state') || '') : null;
`);
const STEP_COMMIT_TIMEOUT_MS = Number(process.env.WORK_VIEW_STEP_COMMIT_TIMEOUT_MS) || 20_000;
const stepCommitted = (page, equationBefore) => page.waitForFunction(
  (before) => {
    const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]') || document;
    const stated = host.querySelector('[data-math-state]');
    return Boolean(stated) && String(stated.getAttribute('data-math-state') || '') !== before && !host.querySelector('.algebra-keep-written');
  },
  equationBefore,
  { timeout: STEP_COMMIT_TIMEOUT_MS },
).then(() => true, () => false);

const makeEdit = async (page, sceneId) => {
  if (sceneId === 'staged-restricted-linear-analysis') {
    // The first production-like stage is a MathInput domain response. Editing
    // that field exercises the same state/Undo path students use in the
    // restricted-graph analysis question instead of asking the harness to
    // invent a plotting interaction that this question does not contain.
    return await typeIntoMathField(
      page,
      '.workflow-focus__stage-shell--active math-field',
      '-2<=x<=5',
    );
  }
  if (sceneId === 'step-algebra-operations') {
    const typed = await typeIntoFirstField(page, 'input[type="number"]', '6');
    const apply = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Apply to both sides' }).first();
    if (await apply.count()) {
      await apply.click();
      await page.waitForTimeout(250);
      return 'applied an operation to both sides';
    }
    return typed;
  }
  if (sceneId === 'balance-algebra') {
    const chooseAdd = page.locator('.mathmaster-work-view-host[data-open="true"] button[aria-label="Choose Add operation"]').first();
    if (!(await chooseAdd.count())) return null;
    const equationBefore = await page.evaluate(READ_COMMITTED_EQUATION);
    await chooseAdd.click();
    const typed = await typeIntoMathField(page, '.algebra-operation-composer math-field', '1');
    if (!typed) return null;

    // Use the same select-then-place route available to mouse, touch and keyboard
    // users. This exercises the real balanced-operation flow instead of relying
    // on the optional accommodation shortcut.
    const pickup = page.locator('.mathmaster-work-view-host[data-open="true"] .algebra-pickup-button').first();
    if (!(await pickup.count()) || await pickup.isDisabled()) return null;
    await pickup.click();
    await page.waitForTimeout(180);

    const sides = page.locator('.mathmaster-work-view-host[data-open="true"] .algebra-equation-box[role="button"]');
    if ((await sides.count()) < 2) return null;
    await sides.nth(0).click();
    await page.waitForTimeout(120);
    await sides.nth(1).click();
    await page.waitForTimeout(300);

    const keep = page.locator('.mathmaster-work-view-host[data-open="true"] .algebra-keep-written').first();
    if (await keep.count()) {
      await keep.click();
      await page.waitForTimeout(350);
    }
    if (!(await stepCommitted(page, equationBefore))) uncommittedSteps.push(`the board never committed the step: ${STEP_COMMIT_TIMEOUT_MS / 1000}s after "Keep as written" it still states ${equationBefore}`);
    return 'committed a balanced Add 1 step';
  }
  if (sceneId === 'split-absolute-algebra') {
    let reverse = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Reverse absolute value' }).first();
    if (!(await reverse.count())) {
      const other = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Other operations' }).first();
      if (!(await other.count())) return null;
      await other.click();
      await page.waitForTimeout(150);
      reverse = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Reverse absolute value' }).first();
    }
    if (!(await reverse.count())) return null;
    await reverse.click();
    const twoBranches = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Two branches (OR)' }).first();
    if (!(await twoBranches.count())) return null;
    await twoBranches.click();
    const first = await typeIntoMathField(page, 'math-field[aria-label="Branch A right-side value"]', '5');
    const second = await typeIntoMathField(page, 'math-field[aria-label="Branch B right-side value"]', '-5');
    if (!first || !second) return null;
    const check = page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: 'Check split' }).first();
    if (!(await check.count()) || await check.isDisabled()) return null;
    await check.click();
    await page.waitForTimeout(400);
    return 'committed the student-authored absolute-value split';
  }
  if (sceneId === 'sequence-full-bridge') {
    return await typeIntoFirstField(page, 'input[aria-label^="Sequence output"]', '3');
  }
  if (sceneId === 'systems-linear') {
    // The classification is the student's first choice: it opens unanswered
    // ("Choose…"), and x and y appear once "Exactly one solution" is chosen.
    // One choice, so the one Undo below has to take exactly it back — the
    // select returns to "Choose…" and x and y go away again.
    const classification = page.locator('.mathmaster-work-view-host[data-open="true"] select').first();
    if (!(await classification.count())) return null;
    await classification.selectOption('one');
    return 'chose "Exactly one solution"';
  }
  if (sceneId === 'transformations-plot' || sceneId === 'graphing2-construct') {
    return (await plotAt(page, 0.62, 0.38)) ? 'plotted a point' : null;
  }
  if (sceneId === 'graph-construction') {
    // This workspace places a point in two moves: choose which point you are
    // being asked for, then put it somewhere. A click on the plane with nothing
    // selected is correctly ignored.
    const task = page.locator('.mathmaster-work-view-host[data-open="true"] button[aria-pressed]').first();
    if (await task.count()) await task.click();
    await page.waitForTimeout(150);
    return (await plotAt(page, 0.5, 0.45)) ? 'selected a point task and placed it' : null;
  }
  if (sceneId === 'transformations-match' || sceneId === 'constraint-builder') {
    // Both are answered by moving a coefficient. The builder opens on a
    // deliberately collapsed model (a = 0), so this is the first real
    // mathematical choice the student makes — and the one that flips its
    // submit control on.
    return await typeIntoFirstField(page, 'input[type="number"]', '3');
  }
  return await typeIntoFirstField(
    page,
    'input:not([type="number"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"]), textarea',
    '2, 4',
  );
};

/*
 * A REAL CLICK, NOT `element.click()`.
 *
 * Dispatching click on the node bypasses hit-testing, so a control buried under
 * the keypad or the calculator still "works" for the test — which is precisely
 * the regression this gate exists to catch, passing silently. Playwright's click
 * performs the actionability checks a finger does and fails when something else
 * would receive the press.
 */
const pressControl = async (page, pattern) => {
  const control = page
    .locator('.mathmaster-work-view-host[data-open="true"] [data-work-view-action]')
    .filter({ hasText: pattern })
    .first();
  if (!(await control.count()) || await control.isDisabled()) return null;
  try {
    await control.click({ timeout: 4000 });
    return 'pressed';
  } catch (error) {
    return `blocked: ${String(error?.message || error).split('\n')[0].slice(0, 120)}`;
  }
};

const exerciseScratchpadUndoOwner = async (page) => {
  // A numeric edit can legitimately leave MathMaster's keypad open. Complete
  // that editing surface before switching to Scratchpad; otherwise the keypad's
  // Done button is intentionally above the underlying work bar and Playwright
  // correctly refuses to click through it.
  const keypadDone = page.locator('.mathmaster-mobile-numeric-keypad:visible .mathmaster-keypad-done').first();
  if (await keypadDone.count()) {
    await keypadDone.click();
    await page.waitForTimeout(120);
  }

  const launcher = page.locator('button:visible', { hasText: 'Scratchpad' }).last();
  if (!(await launcher.count())) return 'Scratchpad launcher is not reachable';
  await launcher.click({ timeout: 4000 });
  const overlay = page.locator('[role="dialog"][aria-label="Full-screen scratchpad"]');
  await overlay.waitFor({ state: 'visible' });

  const visibleUndo = page.locator('.mathmaster-universal-undo:visible');
  if (await visibleUndo.count() !== 1) return `Scratchpad exposes ${await visibleUndo.count()} visible Universal Undo controls`;
  const undoZ = await visibleUndo.evaluate((button) => ({
    owner: button.getAttribute('data-undo-owner'),
    z: Number(getComputedStyle(button.closest('[role="dialog"]')).zIndex),
  }));
  if (undoZ.owner !== 'scratchpad' || undoZ.z < 30000) return `Scratchpad Undo is not above the overlay (${JSON.stringify(undoZ)})`;

  const canvas = overlay.locator('canvas');
  const box = await canvas.boundingBox();
  if (!box) return 'Scratchpad canvas is not reachable';
  for (const offset of [0.3, 0.6]) {
    await page.mouse.move(box.x + box.width * offset, box.y + box.height * 0.35);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * offset, box.y + box.height * 0.55, { steps: 5 });
    await page.mouse.up();
  }
  await page.waitForTimeout(200);
  if (Number(await overlay.getAttribute('data-scratchpad-stroke-count')) !== 2) return 'Scratchpad did not record two strokes';
  await visibleUndo.click();
  await page.waitForTimeout(120);
  if (Number(await overlay.getAttribute('data-scratchpad-stroke-count')) !== 1) return 'first Universal Undo did not remove one stroke';
  await visibleUndo.click();
  await page.waitForTimeout(120);
  if (Number(await overlay.getAttribute('data-scratchpad-stroke-count')) !== 0) return 'second Universal Undo did not remove the second stroke';

  await overlay.getByRole('button', { name: 'Close', exact: true }).click();
  const discard = overlay.getByRole('button', { name: 'Discard' });
  if (await discard.count()) await discard.click();
  await overlay.waitFor({ state: 'detached' });
  // The overlay disappears in the render that flips scratchpadOpen. The owner
  // arbitration unregisters the temporary owner in the following React effect,
  // so wait for that deliberate handoff rather than sampling the one transient
  // frame between DOM removal and effect cleanup.
  const restored = page.locator('.mathmaster-universal-undo:visible');
  try {
    await page.waitForFunction(() => {
      const button = document.querySelector('.mathmaster-universal-undo:not([hidden])');
      return button?.getAttribute('data-undo-owner') === 'current-tool' && !button.disabled;
    }, null, { timeout: 1500 });
  } catch {
    if (await restored.count() !== 1 || await restored.isDisabled()) return 'underlying tool Undo was not restored after Scratchpad closed';
    if (await restored.getAttribute('data-undo-owner') !== 'current-tool') return 'Scratchpad remained the Undo owner after close';
  }
  await restored.click();
  await page.waitForTimeout(250);
  return null;
};

/* ------------------------------------------------------------------- run */

mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
const findings = [];
const rows = [];
const shots = [];

const shoot = async (page, name) => {
  const file = path.join(SHOTS, `${name}.png`);
  await page.screenshot({ path: file });
  shots.push(path.relative(repo, file));
};

/*
 * THE TOOL ITSELF, NOT ITS PLACEHOLDER.
 *
 * A scene's tool is loaded on demand, and until it is the question shows
 * "Opening Work View…" (QuestionEngine's Suspense fallback). A fixed 450ms
 * after mounting was enough on a quiet machine; at a load average of 15 to 24
 * the Systems scene was still that placeholder when its state was first read,
 * and the run failed it for "opening Work View changed the mathematics" and
 * "no current instruction in the enlarged view", which were the tool arriving
 * late. Each reading now waits for the placeholder to go, once after the scene
 * mounts and once after Work View opens. A tool that never arrives fails the
 * scene by name instead of being read as nothing.
 */
const TOOL_LOAD_TIMEOUT_MS = Number(process.env.WORK_VIEW_TOOL_TIMEOUT_MS) || 60_000;
const toolLoaded = (page) => page.waitForFunction(
  () => !document.querySelector('.mathmaster-work-view-loading'),
  null,
  { timeout: TOOL_LOAD_TIMEOUT_MS },
).then(() => true, () => false);

for (const device of DEVICES) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    isMobile: device.mobile,
    hasTouch: device.mobile,
    deviceScaleFactor: device.mobile ? 3 : 1,
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error?.message || error)));
  await page.goto(`${ORIGIN}/tests/browser/workViewMatrix.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.__mmWorkView === 'function');

  for (const scene of SCENES) {
    const problems = [];
    const tag = `${device.id}__${scene.id}`;
    await page.evaluate((payload) => window.__mmWorkView(payload), { id: scene.id, question: scene.question });
    await page.waitForSelector(`[data-scene-id="${scene.id}"]`);
    if (!(await toolLoaded(page))) {
      problems.push({ rule: 'controls', detail: `the tool was still loading ("Opening Work View…") ${TOOL_LOAD_TIMEOUT_MS / 1000}s after the scene mounted` });
      rows.push({ device: device.id, scene: scene.id, opened: false });
      findings.push({ device: device.id, scene: scene.id, problems });
      continue;
    }
    await page.waitForTimeout(450);

    // 1. Standard view, before anything is enlarged.
    await shoot(page, `${tag}__1-standard`);
    // The embedded reading is the baseline for the state-integrity rule: it is
    // what the mathematics looked like before Work View existed on this
    // question, and opening the shell must not move it.
    const embedded = await page.evaluate(READ_MATH_STATE);

    // 2. Work View.
    const opened = await page.evaluate(OPEN_WORK_VIEW);
    const loadedInView = await toolLoaded(page);
    await page.waitForTimeout(400);
    if (!loadedInView) {
      problems.push({ rule: 'controls', detail: `the tool was still loading ("Opening Work View…") ${TOOL_LOAD_TIMEOUT_MS / 1000}s after Work View opened` });
      rows.push({ device: device.id, scene: scene.id, opened: false });
      findings.push({ device: device.id, scene: scene.id, problems });
      continue;
    }
    if (!opened && device.width <= 600) {
      // A PHONE DRAWS NO "OPEN WORK VIEW" ON A QUESTION (owner decision, 2026-12-02): the work already has the
      // screen there. Nothing to open and nothing to measure in it: the standard view above is the tool on a
      // phone, and a row says so. (A phone on its side is wider than 600px and is measured like the rest.)
      rows.push({ device: device.id, scene: scene.id, opened: false, inlineOnPhone: true });
      continue;
    }
    if (!opened) {
      problems.push({ rule: 'controls', detail: 'no control opens Work View on this tool' });
      rows.push({ device: device.id, scene: scene.id, opened: false });
      findings.push({ device: device.id, scene: scene.id, problems });
      continue;
    }
    await shoot(page, `${tag}__2-work-view`);
    const view = await page.evaluate(MEASURE_WORK_VIEW);
    const openedState = await page.evaluate(READ_MATH_STATE);
    if (JSON.stringify(openedState) !== JSON.stringify(embedded)) {
      // The #185 class of bug: a display change that rewrote a mathematical
      // default. Nothing a student has decided may move because a panel opened.
      problems.push({ rule: 'state', detail: 'opening Work View changed the mathematics' });
    }

    if (!view.open) {
      problems.push({ rule: 'controls', detail: 'the enlarge control did not open the Work View shell' });
    } else {
      if (!view.coversViewport) {
        problems.push({ rule: 'cover', detail: `the shell is ${view.shell.w}x${view.shell.h} on a ${device.width}x${device.height} screen — an ancestor is acting as its containing block` });
      }
      if (!view.registeredControls.length) {
        problems.push({ rule: 'controls', detail: 'no registered capability rendered a control' });
      }
      if (view.offScreen.length) {
        problems.push({ rule: 'controls', detail: `registered but not visible: ${view.offScreen.join(', ')}` });
      }
      if (view.clipped.length) {
        problems.push({ rule: 'clipped', detail: view.clipped.join(', ') });
      }
      if (view.buried.length) {
        problems.push({ rule: 'cover', detail: view.buried.join(', ') });
      }
      if (view.covering) {
        problems.push({ rule: 'cover', detail: `something sits over the workspace: ${view.covering}` });
      }
      if (view.axisLabels > MAX_AXIS_LABELS * 2 + 4) {
        // Two axes plus point labels and a caption; past that the axis is a
        // grey band rather than a scale.
        problems.push({ rule: 'axis', detail: `${view.axisLabels} text labels on the enlarged plane, over the readable ceiling` });
      }
      if (view.overflowX > 4) {
        problems.push({ rule: 'clipped', detail: `${view.overflowX}px of horizontal scroll with Work View open` });
      }
      if (!view.instruction) {
        problems.push({ rule: 'controls', detail: 'no current instruction in the enlarged view' });
      }
      if (view.unusedPanel > 8) {
        problems.push({ rule: 'majority', detail: `${view.unusedPanel}px of the panel below the controls belongs to nothing — the layout is not filling the shell` });
      }
      if (device.mobile && view.workspaceShare < MIN_MOBILE_WORKSPACE_SHARE) {
        problems.push({ rule: 'majority', detail: `the workspace gets ${Math.round(view.workspaceShare * 100)}% of the shell, under the ${Math.round(MIN_MOBILE_WORKSPACE_SHARE * 100)}% a phone owes the mathematics` });
      }
      const chrome = await page.evaluate(MEASURE_CHROME);
      if (chrome.length) {
        problems.push({ rule: 'chrome', detail: `assignment chrome still on screen over the tool: ${chrome.join(', ')}` });
      }
      const openHostCount = await page.locator('.mathmaster-work-view-host[data-open="true"]').count();
      if (openHostCount !== 1) {
        problems.push({ rule: 'controls', detail: `${openHostCount} Work View hosts are open; exactly one question host is required` });
      }
      if (scene.staged) {
        const stageControls = await page.evaluate(() => {
          const shell = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
          const visible = (element) => {
            if (!element) return false;
            const rect = element.getBoundingClientRect();
            const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
            return rect.width > 0 && rect.height > 0 && Boolean(hit && (hit === element || element.contains(hit)));
          };
          const answer = shell?.querySelector('.workflow-focus__stage-shell--active input, .workflow-focus__stage-shell--active math-field, .workflow-focus__stage-shell--active button');
          const previous = [...(shell?.querySelectorAll('.workflow-focus__footer button') || [])].find((button) => /previous step/i.test(button.textContent));
          const next = [...(shell?.querySelectorAll('.workflow-focus__footer button') || [])].find((button) => /next step/i.test(button.textContent));
          return { answer: visible(answer), previous: visible(previous), next: visible(next) };
        });
        if (!stageControls.answer) problems.push({ rule: 'controls', detail: 'active staged answer control is not visible and hit-testable' });
        if (!stageControls.previous || !stageControls.next) problems.push({ rule: 'controls', detail: 'Previous Step / Next Step are not visible and hit-testable' });
      }
    }

    // 3 and 4. The drawers.
    if (await page.evaluate(TOGGLE_DRAWER, 'task')) {
      await page.waitForTimeout(200);
      await shoot(page, `${tag}__3-task-drawer`);
      const withTask = await page.evaluate(MEASURE_WORK_VIEW);
      if (withTask.drawerOpen !== 'Original task') {
        problems.push({ rule: 'controls', detail: 'the Task control did not open the task drawer' });
      }
      await page.evaluate(TOGGLE_DRAWER, 'task');
      await page.waitForTimeout(150);
    } else {
      problems.push({ rule: 'controls', detail: 'no Task drawer in the enlarged view' });
    }

    if (await page.evaluate(TOGGLE_DRAWER, 'help')) {
      await page.waitForTimeout(200);
      await shoot(page, `${tag}__4-help-drawer`);
      await page.evaluate(TOGGLE_DRAWER, 'help');
      await page.waitForTimeout(150);
    }

    // 5. A real edit, and the Undo that has to follow it.
    const beforeEdit = await page.evaluate(READ_MATH_STATE);
    const edit = await makeEdit(page, scene.id);
    if (uncommittedSteps.length) {
      // Nothing further can be measured on a board that is still playing its step: the scene fails here, by name.
      uncommittedSteps.splice(0).forEach((detail) => problems.push({ rule: 'undo', detail }));
      await shoot(page, `${tag}__5-step-never-committed`);
      await page.evaluate(CLOSE_WORK_VIEW);
      rows.push({ device: device.id, scene: scene.id, opened: true });
      findings.push({ device: device.id, scene: scene.id, problems });
      continue;
    }
    await page.waitForTimeout(350);
    await shoot(page, `${tag}__5-after-edit`);
    const edited = await page.evaluate(READ_MATH_STATE);

    if (!edit) {
      problems.push({ rule: 'undo', detail: 'found nothing in the enlarged view to make a mathematical edit with' });
    } else if (JSON.stringify(edited) === JSON.stringify(beforeEdit)) {
      problems.push({ rule: 'undo', detail: `"${edit}" changed nothing the student can see` });
    } else {
      const afterEdit = await page.evaluate(MEASURE_WORK_VIEW);

      // THE LAYOUT RULES RUN AGAIN HERE, AND THIS IS THE PASS THAT MATTERS.
      //
      // Typing into a parameter opens the numeric keypad — a fixed panel above
      // everything — and the calculator launcher is always there. Measuring
      // occlusion only on the freshly-opened view checks the easy case and
      // misses the state a student is actually in while working.
      if (afterEdit.clipped.length) {
        problems.push({ rule: 'clipped', detail: `after "${edit}": ${afterEdit.clipped.join(', ')}` });
      }
      if (afterEdit.offScreen.length) {
        problems.push({ rule: 'controls', detail: `after "${edit}", registered but not visible: ${afterEdit.offScreen.join(', ')}` });
      }
      if (afterEdit.buried.length) {
        problems.push({ rule: 'cover', detail: `after "${edit}": ${afterEdit.buried.join(', ')}` });
      }
      if (afterEdit.covering) {
        problems.push({ rule: 'cover', detail: `after "${edit}", something sits over the workspace: ${afterEdit.covering}` });
      }
      if (device.mobile && afterEdit.workspaceShare < MIN_MOBILE_WORKSPACE_SHARE) {
        problems.push({ rule: 'majority', detail: `after "${edit}" the workspace gets ${Math.round(afterEdit.workspaceShare * 100)}% of what is left of the screen` });
      }
      await shoot(page, `${tag}__5b-after-edit-controls`);

      if (!afterEdit.undoEnabled) {
        problems.push({ rule: 'undo', detail: `Undo is still disabled after "${edit}"` });
      } else {
        await shoot(page, `${tag}__6-undo-enabled`);

        // CAMERA IS NOT AN EDIT. Fit View before the Undo: it must change
        // neither the mathematics nor what Undo is about to give back.
        if (afterEdit.cameraOnlyControls.some((name) => /fit/i.test(name))) {
          const fit = await pressControl(page, /fit/i);
          if (fit && fit !== 'pressed') problems.push({ rule: 'cover', detail: `Fit View could not be pressed — ${fit}` });
          await page.waitForTimeout(250);
          const afterFit = await page.evaluate(READ_MATH_STATE);
          if (JSON.stringify(afterFit) !== JSON.stringify(edited)) {
            problems.push({ rule: 'camera', detail: 'Fit View changed the mathematics, not just the camera' });
          }
        }

        const pressed = await pressControl(page, /undo/i);
        if (pressed !== 'pressed') {
          problems.push({ rule: 'cover', detail: `Undo could not be pressed after "${edit}" — ${pressed || 'the control was absent or disabled'}` });
        }
        await page.waitForTimeout(350);
        const undone = await page.evaluate(READ_MATH_STATE);
        if (JSON.stringify(undone) !== JSON.stringify(beforeEdit)) {
          problems.push({ rule: 'undo', detail: `Undo after "${edit}" did not restore the state before it` });
        }
        // Make the edit again, so the state checks below have student work to
        // preserve rather than an empty workspace that would survive anything.
        await makeEdit(page, scene.id);
        await page.waitForTimeout(300);
      }
    }

    // 7. Out of Work View, and back in. Nothing mathematical may move.
    const keptIn = await page.evaluate(READ_MATH_STATE);
    await page.evaluate(CLOSE_WORK_VIEW);
    await page.waitForTimeout(350);
    await shoot(page, `${tag}__7-closed`);
    const keptOut = await page.evaluate(READ_MATH_STATE);
    if (JSON.stringify(keptOut) !== JSON.stringify(keptIn)) {
      problems.push({ rule: 'state', detail: 'closing Work View changed the mathematics' });
    }

    await page.evaluate(OPEN_WORK_VIEW);
    await page.waitForTimeout(350);
    const reopened = await page.evaluate(READ_MATH_STATE);
    if (JSON.stringify(reopened) !== JSON.stringify(keptIn)) {
      problems.push({ rule: 'state', detail: 're-entering Work View changed the mathematics' });
    }
    // The undo history has to come back with it: a student who enlarges after
    // plotting must still be able to take the point back.
    const reopenedView = await page.evaluate(MEASURE_WORK_VIEW);
    if (reopenedView.open && edit && !reopenedView.undoEnabled) {
      problems.push({ rule: 'undo', detail: 'the undo history did not survive closing and reopening Work View' });
    }
    await page.evaluate(CLOSE_WORK_VIEW);
    await page.waitForTimeout(250);

    if (scene.scratchpadTransition && edit) {
      const scratchpadProblem = await exerciseScratchpadUndoOwner(page);
      if (scratchpadProblem) problems.push({ rule: 'undo', detail: scratchpadProblem });
      else {
        const afterUnderlyingUndo = await page.evaluate(READ_MATH_STATE);
        if (JSON.stringify(afterUnderlyingUndo) !== JSON.stringify(beforeEdit)) {
          problems.push({ rule: 'undo', detail: 'after Scratchpad closed, Undo did not restore the underlying mathematical edit' });
        }
      }
    }

    if (pageErrors.length) {
      problems.push({ rule: 'controls', detail: `page error: ${pageErrors.splice(0).join(' | ')}` });
    }
    uncommittedSteps.splice(0).forEach((detail) => problems.push({ rule: 'undo', detail }));

    rows.push({
      device: device.id,
      scene: scene.id,
      layout: view.layout || '—',
      controls: view.controlsPlacement || '—',
      registered: (view.registeredControls || []).length,
      plane: view.plane ? `${view.plane.w}x${view.plane.h}` : '—',
      axis: view.axisLabels || 0,
      share: view.workspaceShare ? `${Math.round(view.workspaceShare * 100)}%` : '—',
      keypad: view.keypad || 0,
      opened: true,
    });
    if (problems.length) findings.push({ device: device.id, scene: scene.id, problems });
  }
  await context.close();
}

await browser.close();

console.log(`\nStage 3A Work View matrix — ${DEVICES.map((d) => `${d.id} ${d.width}x${d.height}`).join(' / ')}\n`);
console.log('device'.padEnd(18), 'scene'.padEnd(24), 'layout'.padEnd(9), 'rail'.padEnd(7), 'ctrls'.padStart(6), 'plane'.padEnd(12), 'axis'.padStart(5), 'share'.padStart(6));
rows.forEach((r) => console.log(
  r.device.padEnd(18), r.scene.padEnd(24), String(r.layout).padEnd(9), String(r.controls).padEnd(7),
  String(r.registered).padStart(6), String(r.plane).padEnd(12), String(r.axis).padStart(5), String(r.share).padStart(6),
  String(r.keypad ? `keypad ${r.keypad}px` : '').padStart(14),
));
console.log(`\n${shots.length} screenshots in ${path.relative(repo, SHOTS)}`);

if (findings.length) {
  console.log(`\n${findings.length} scene(s) fail the Work View standard:`);
  findings.forEach(({ device, scene, problems }) => {
    console.log(`  ${device} · ${scene}`);
    problems.forEach((problem) => console.log(`    ${problem.rule}: ${problem.detail}`));
  });
} else {
  console.log('\nEvery Stage 3A family keeps its controls, its state and its Undo across the matrix.');
}

if (WRITE) {
  writeFileSync(FINDINGS, `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    devices: DEVICES,
    scenes: SCENES.map((scene) => ({ id: scene.id, family: scene.family })),
    maxAxisLabels: MAX_AXIS_LABELS,
    minMobileWorkspaceShare: MIN_MOBILE_WORKSPACE_SHARE,
    measured: rows.length,
    screenshots: shots.length,
    findings,
  }, null, 2)}\n`);
  console.log(`\nWrote ${FINDINGS}`);
}

process.exitCode = findings.length ? 1 : 0;
