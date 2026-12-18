// The real WorkAtAGlance.jsx, as Home mounts it, with RESTROOM_PASS_MAY_ASK as shipped (false). This page imports
// nothing of the pass, so any file of the pass the browser fetches is the starter's doing (it must fetch none).
// Driven by tests/browser/restroomPassStudent.mjs.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import WorkAtAGlance from '../../src/components/student/WorkAtAGlance.jsx';

createRoot(document.getElementById('root')).render(<div><WorkAtAGlance dashboard={{ allEntries: [] }} onOpen={() => {}} /><p data-starter-mounted>Home</p></div>);
