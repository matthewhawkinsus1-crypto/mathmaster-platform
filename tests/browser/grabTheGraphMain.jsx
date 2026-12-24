// One Transformations Lab question in the real QuestionEngine, with what it
// sends kept for the driver (tests/browser/grabTheGraph.mjs).
//
//   ?spec=<url-encoded JSON>  the question
//   ?run=<id>                 the draft key: the same run after a reload is the
//                             same student back at the same question
import React from 'react';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import '../../src/index.css';
import '../../src/App.css';

const params = new URLSearchParams(window.location.search);
const question = { questionId: 'grab-the-graph', type: 'transformationsLab', ...JSON.parse(params.get('spec') || '{}') };

window.__GRADES__ = [];
const onGrade = async (...args) => {
  window.__GRADES__.push(JSON.parse(JSON.stringify(args)));
  const isCorrect = args[0]?.isCorrect === true;
  return { isCorrect, status: isCorrect ? 'correct' : 'attempted', attemptCount: window.__GRADES__.length, remainingAttempts: 3 - window.__GRADES__.length };
};

createRoot(document.getElementById('root')).render(
  <div style={{ padding: 16, fontFamily: 'system-ui' }}>
    <QuestionEngine
      question={question}
      questionRecord={{ status: 'unattempted', attemptCount: 0 }}
      maximumAttempts={3}
      activityRole="practice"
      draftKey={`grab-the-graph-${params.get('run') || 'a'}`}
      onGrade={onGrade}
    />
  </div>,
);
