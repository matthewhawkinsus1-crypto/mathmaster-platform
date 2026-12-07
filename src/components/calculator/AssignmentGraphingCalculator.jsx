import React from 'react';
import GraphingCalculatorPanel from '../assessment/GraphingCalculatorPanel.jsx';

/*
 * THE GRAPHING CALCULATOR ON AN ORDINARY ASSIGNMENT (pass 3, PR-26).
 *
 * Where the calculator a question resolves to is "graphing" — the assignment's
 * setting (toolPolicy.calculator) or the question's own — QuestionEngine's
 * Calculator control opens this instead of the keypad drawer: the same panel
 * secure practice tests use (GraphingCalculatorPanel.jsx), so a prompt that
 * says "enter f(x) into the built-in graphing calculator" finds a place to
 * enter f(x), a graph, a trace, a table, and the zeros, minimum and maximum
 * of a line on screen. One calculator, never two: the keypad drawer is not
 * offered beside it.
 *
 * LAZY. QuestionEngine loads this file (and through it the panel, its model
 * and, once opened, JSXGraph) only for a question whose calculator is
 * graphing, so the student first load does not carry it.
 *
 * THE STUDENT'S OWN TOOL. It is given nothing about the question: no prompt,
 * no key, no grade. Whether it lists zeros, minimum and maximum (`keyPoints`)
 * is the calculator policy's `keyPointsAllowed`: not on an exit ticket, quiz
 * or test before release unless the item itself authored graphing, where a
 * listed vertex would be the answer. On an exit ticket, quiz or test it
 * computes only what the student types, exactly as a handheld would; whether
 * a graphing calculator is allowed there at all is the calculator policy's
 * decision, made before this file is ever loaded. Where two lines meet, an
 * equation's solution point and how many solutions it has (`solutionHints`)
 * are the policy's `solutionHintsAllowed`: practice and classwork only, never
 * an exit ticket, quiz, test or anything graded as an assessment, released or
 * not (PR #705 review).
 *
 * OVER THE QUESTION, AS ON THE STAAR TEST (Desmos-like calculator, phase 7).
 * It opens as the floating panel: 604×604, with the question still in view
 * beside it, moved by its header and resized from its corner; the whole
 * screen on a phone. It no longer docks at the edge, so nothing about the
 * question's own layout changes when it opens.
 *
 * WHERE IT OPENS (owner's decision, review of #742–#747): at the lower-LEFT
 * on the STAAR test screen (`staar`), exactly as the test's does; at the
 * lower-RIGHT on an ordinary assignment, so it does not open over the answer
 * box. Same size and behaviour either way. Wherever it is, a focused answer
 * box is never left behind it: the panel moves to a corner that leaves it
 * clear (GraphingCalculatorPanel.jsx, uncoverRef).
 * `onSwitchCalculator` is the STAAR screen's: the way back to its "Choose a
 * calculator" step.
 */
export default function AssignmentGraphingCalculator({ open = false, onOpenChange = null, keyPoints = false, solutionHints = false, keepLinesKey = null, onSwitchCalculator = null, staar = false }) {
  return (
    <GraphingCalculatorPanel
      open={open}
      onOpenChange={onOpenChange}
      showLauncher={false}
      layout="floating"
      keyPoints={keyPoints}
      solutionHints={solutionHints}
      keepLinesKey={keepLinesKey}
      onSwitchCalculator={onSwitchCalculator}
      openCorner={staar ? 'bottom-left' : 'bottom-right'}
    />
  );
}
