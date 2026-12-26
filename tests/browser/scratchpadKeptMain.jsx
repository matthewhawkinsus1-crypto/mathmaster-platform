// Harness for tests/browser/scratchpadKept.mjs: a question with a tool, as My
// Math Path shows it (?surface=path, the real PathSessionPlayer) and as
// Corrections shows it (?surface=corrections, RichQuestionRuntime mounted the
// way TestCycleCorrections.jsx mounts it). window.__mmNext() gives the next one.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import { ToastProvider } from '../../src/ui/Toast.jsx';
import PathSessionPlayer from '../../src/components/student/PathSessionPlayer.jsx';
import RichQuestionRuntime from '../../src/components/question/RichQuestionRuntime.jsx';
import { buildPublicToolPayload } from '../../functions/shared/pathToolContracts.mjs';
import { PATH_TOOL_QUESTIONS } from '../platform/fixtures/pathToolQuestions.mjs';

const surface = new URLSearchParams(window.location.search).get('surface') || 'path';
const authored = PATH_TOOL_QUESTIONS.intervalNumberLine;
const itemAt = (index) => ({
  ...buildPublicToolPayload(authored),
  questionInstanceId: `scratchpad-kept-${surface}-${index}`, questionType: 'intervalNumberLine', prompt: `${authored.prompt} (${index})`,
  attemptsAllowed: 3, attemptsUsed: 0, applicableSupports: [], teksCode: 'A.5A',
});

function Harness() {
  const [index, setIndex] = useState(1);
  const [item, setItem] = useState(() => itemAt(1));
  useEffect(() => {
    window.__mmNext = () => { setIndex(index + 1); setItem(itemAt(index + 1)); };
  }, [index]);
  if (surface === 'corrections') {
    return (
      <RichQuestionRuntime
        key={item.questionInstanceId}
        question={{ ...item, runtimeMode: 'corrections' }}
        mode="corrections"
        draftKey={`corrections-${item.questionInstanceId}`}
        attempt={{ used: 0, allowed: 3 }}
        onSubmit={async () => null}
      />
    );
  }
  return (
    <PathSessionPlayer
      session={{ sessionId: 'scratchpad-session', status: 'active', sessionKind: 'practice', requiredQuestions: 5, summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.5A' } }}
      questionInstance={item}
      lastGradingResult={null}
      isSubmitting={false}
      studentProfile={{}}
      onSubmitAnswer={async () => null}
    />
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><main className="app-container"><Harness /></main></ToastProvider>);
