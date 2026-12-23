// The survey of answer forms, step 2 of 3: the app's own answer box, empty, one
// at a time. type.mjs opens it, types with the keyboard and reads what the box
// hands to the question.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import MathInput from '../../src/MathInput.jsx';

const NONE = [];
function Page() {
  const [box, setBox] = useState(null);
  const [value, setValue] = useState('');
  window.__open = (next) => { setValue(''); setBox(next); };
  window.__sent = () => value;
  if (!box) return <p data-ready>ready</p>;
  return (
    <div style={{ padding: 20 }} data-turn={box.turn}>
      <MathInput
        key={box.turn}
        value={value}
        onChange={setValue}
        toolProfile={box.toolProfile}
        answerFormat={box.answerFormat}
        requiredSymbols={NONE}
        ariaLabel="answer"
        maxWidth={640}
      />
    </div>
  );
}
createRoot(document.getElementById('root')).render(<Page />);
