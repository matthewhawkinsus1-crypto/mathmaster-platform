// The case review's Timeline with a made-up student's marking period: twenty-five school days (`?days=` to change),
// so every day is closed. Rendered by caseTimelineClosedDays.mjs (polish row 659).
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/components/teacher/teacherWorkspace.css';
import '../../src/components/teacher/supportEvidence.css';
import '../../src/components/teacher/caseReview/caseReview.css';
import CaseTimelineTab from '../../src/components/teacher/caseReview/CaseTimelineTab.jsx';

const count = Number(new URLSearchParams(window.location.search).get('days')) || 25;
const START = Date.UTC(2027, 0, 11, 15, 0, 0);
const LABELS = ['Lesson 4.2 Practice: 8 of 10', 'Warm-Up: 3 of 4', 'Family contacted by phone', 'Exit Ticket: 2 of 5'];
const entries = [];
for (let index = 0; index < count; index += 1) {
  const atMs = START + index * 24 * 60 * 60 * 1000;
  const dateKey = new Date(atMs).toISOString().slice(0, 10);
  // Every third day has three events; the others have one.
  const labels = index % 3 === 2 ? [LABELS[0], LABELS[2], LABELS[3]] : [LABELS[index % LABELS.length]];
  labels.forEach((label, order) => entries.push({
    atMs: atMs + order * 60000, dateKey, label, kind: 'work', provenance: 'recorded',
    group: /Family/.test(label) ? 'conduct' : 'academic',
  }));
}

createRoot(document.getElementById('root')).render(
  <div className="tw" style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
    <CaseTimelineTab model={{ timeline: { total: entries.length, days: count, truncated: false, entries } }} />
  </div>,
);
