/*
 * HOW THE STAAR SCREEN AND THE QUESTION INSIDE IT TALK (STAAR mode).
 *
 * StaarShell.jsx provides it around the student's ordinary question stage; the
 * question (QuestionEngine.jsx) reads it. Present only on the STAAR screen:
 *
 *   onHostTools(tools | null)  the question tells the toolbar what its
 *                              calculator and scratchpad can do now
 *   onChooseCalculator()       the graphing calculator's "Choose a different
 *                              calculator" button: the screen shows its
 *                              chooser again, as the test's does
 *   onNext()                   the question's own "Next" after an answer goes
 *                              the way the toolbar's Next does
 *   onDraftState(true | false | null)
 *                              does the question hold an answer the student
 *                              changed and has not checked (submitted) yet?
 *                              null: it cannot tell (nothing touched since the
 *                              question opened), so the screen keeps what it knew
 *
 * Imported only by those two lazy chunks: nothing here is on a first load.
 */
import { createContext } from 'react';

export const StaarHostContext = createContext(null);

/** What the question is told on the STAAR screen; nothing (null) anywhere else. */
export const staarPresentationProps = (host, props = {}) => (host ? {
  presentation: props.presentation ?? 'staar',
  onHostTools: props.onHostTools ?? host.onHostTools,
  onNextQuestion: host.onNext || props.onNextQuestion,
  onDraftState: host.onDraftState || null,
  onChooseCalculator: host.onChooseCalculator || null,
} : null);
