/*
 * HOW THE STAAR SCREEN AND THE QUESTION INSIDE IT TALK (STAAR mode).
 *
 * StaarShell.jsx provides it around the student's ordinary question stage; the
 * question (QuestionEngine.jsx) reads it. Present only on the STAAR screen:
 *
 *   onHostTools(tools | null)  the question tells the toolbar what its
 *                              calculator and scratchpad can do now
 *   onNext()                   the question's own "Next" after an answer goes
 *                              the way the toolbar's Next does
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
} : null);
