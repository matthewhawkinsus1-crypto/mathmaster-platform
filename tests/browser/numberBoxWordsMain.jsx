// Harness for tests/browser/numberBoxWords.mjs: one answer box at a time, in
// the four components students type in, with nothing around it. The driver
// names the screen, the kind of box and the answer it opens with.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import MathInput from '../../src/MathInput.jsx';
import MultiAnswerGrader from '../../src/MultiAnswerGrader.jsx';
import { PathResponseFields } from '../../src/components/student/PathResponseFields.jsx';
import SecureMathAnswerField from '../../src/components/assessment/SecureMathAnswerField.jsx';
import LiveChallengeFieldQuestion from '../../src/components/liveChallenge/LiveChallengeFieldQuestion.jsx';

const field = (inputProfile) => ({ id: 'answer', label: 'Answer', inputProfile });
// The lesson grader needs a key to exist; it is never shown and never typed.
const keyFor = (inputProfile) => ({ number: '40', inequality: 'x<3', interval: '(1,2)', set: '{1,2}', orderedPair: '(1,2)', equation: 'y=x' }[inputProfile] || 'x+1');
let sent = { count: 0, value: '' };
const report = (value) => { sent = { count: sent.count + 1, value: String(value ?? '') }; };

function Box({ screen, inputProfile, start }) {
  const [value, setValue] = useState(start);
  const change = (next) => { report(next); setValue(next); };
  if (screen === 'input') return <MathInput value={value} onChange={change} toolProfile={inputProfile} ariaLabel="Answer" />;
  if (screen === 'path') return <PathResponseFields fields={[field(inputProfile)]} values={{ answer: value }} onChangeField={(_, next) => change(next)} onSubmit={() => {}} />;
  if (screen === 'secure') return <SecureMathAnswerField field={field(inputProfile)} value={value} onChange={change} prompt="Solve." examType="courseTest" />;
  if (screen === 'live') return <LiveChallengeFieldQuestion question={{ prompt: 'Solve.', responseFields: [field(inputProfile)] }} disabled={false} onSubmit={() => {}} />;
  return <MultiAnswerGrader question={{ prompt: 'Solve.', answerFields: [{ ...field(inputProfile), answer: keyFor(inputProfile) }] }} onStateChange={() => {}} />;
}

function Harness() {
  const [box, setBox] = useState(null);
  window.__open = (next) => { sent = { count: 0, value: next.start || '' }; setBox((now) => ({ start: '', ...next, nonce: next.keep ? now?.nonce : (now?.nonce || 0) + 1 })); };
  window.__sent = () => sent;
  return <div style={{ padding: 24 }}>{box ? <Box key={box.nonce} {...box} /> : null}</div>;
}

createRoot(document.getElementById('root')).render(<Harness />);
