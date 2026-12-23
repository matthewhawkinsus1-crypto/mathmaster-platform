// The same check in the app's own question: MultiAnswerGrader for a lesson,
// PathResponseFields for My Math Path. look.mjs opens it.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import MultiAnswerGrader from '../../src/MultiAnswerGrader.jsx';
import { PathResponseFields } from '../../src/components/student/PathResponseFields.jsx';
import MathText from '../../src/components/common/MathText.jsx';

function Page() {
  const [item, setItem] = useState(null);
  const [values, setValues] = useState({});
  window.__ask = (next) => { setValues({}); setItem(next); };
  if (!item) return <p data-ready>ready</p>;
  return (
    <div style={{ padding: 20, maxWidth: 900, fontFamily: 'system-ui' }} data-turn={item.turn} key={item.turn}>
      {item.surface === 'lesson'
        ? <MultiAnswerGrader question={item.question} onStateChange={() => {}} />
        : (
          <>
            <p><MathText>{item.question.prompt}</MathText></p>
            <PathResponseFields fields={item.question.responseFields} values={values} onChangeField={(id, value) => setValues((now) => ({ ...now, [id]: value }))} />
          </>
        )}
    </div>
  );
}
createRoot(document.getElementById('root')).render(<Page />);
