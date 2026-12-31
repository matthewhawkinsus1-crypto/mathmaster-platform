/*
 * WHERE THE CALCULATOR OPENS IN THE QUESTION FRAME, AND WHERE A STUDENT LEFT IT.
 *
 * Beside the work and never over it (the lead's ruling of 2026-12-22): on a
 * laptop it takes the left column, the task goes above the work while it is
 * open, and the tools stay where they are (studentQuestion.css). Both
 * calculators ask here, on globalThis (StudentQuestionFrame.jsx), so neither
 * imports a file of the frame. A student who has moved it finds it there on
 * the next question, until the page is loaded again. Everywhere but in the
 * frame's columns every answer is "none", and the calculator is today's.
 */
const GAP = 8;
const TOOLS = 218; // The tools column, 190, and the two gaps of 14 (studentQuestion.css).
const WORK_LEAST = 640;
const WIDTH_LEAST = 360;
const HEIGHT_LEAST = 420;
const MOST = 604;

/** The box a docked calculator takes: `left` and `width` are the question's, `top` where it starts on the unscrolled page. */
export const calculatorBox = ({ left, top, width, windowHeight }) => {
  const height = Math.min(MOST, Math.max(HEIGHT_LEAST, windowHeight - top - GAP));
  return {
    x: Math.round(left),
    y: Math.round(Math.max(GAP, Math.min(top, windowHeight - height - GAP))),
    width: Math.round(Math.min(MOST, Math.max(WIDTH_LEAST, width - TOOLS - WORK_LEAST))),
    height: Math.round(height),
  };
};

let box = null;
let moved = null;

export const calculatorPlace = {
  /** The graphing calculator's box, or null for today's place. In Work View, which fills the window, it is today's. */
  dock: () => (box && !document.querySelector('.solver-workspace-active') ? box : null),
  /** Where the student last left the keypad calculator. */
  get position() { return box ? moved : null; },
  set position(next) { if (box) moved = next; },
};

/** The frame says where the question is, or null when it has no columns. */
export const setCalculatorRoom = (room) => { box = room ? calculatorBox(room) : null; return box; };

/**
 * For a graphing calculator opened before the frame's file came, over Submit and the tools: it asks for its place only
 * when it is drawn, and it is drawn again when the window's size changes. One the student has moved stays.
 */
export const placeOpenCalculator = () => {
  if (document.querySelector('[data-graphing-calculator="floating"]')) window.dispatchEvent(new Event('resize'));
};
