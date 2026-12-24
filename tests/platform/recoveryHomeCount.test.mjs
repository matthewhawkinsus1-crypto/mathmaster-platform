import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// "3 Second chances", and "You have 2 Recoveries open" under it: the third
// was the "Do this next" card above (polish walk, row 237).
test('Home counts the Recoveries on its card as "more" when one is offered above', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RecoveryHomeSection } = await server.ssrLoadModule('/src/components/student/RecoveryOpportunities.jsx');
    const one = (key) => ({ key, assignmentId: key, section: 'dol', phase: 'available', label: 'Exit ticket Recovery', badge: 'LOCKED', assignmentTitle: key });
    const heading = (count, shownAbove) => renderToStaticMarkup(React.createElement(RecoveryHomeSection, {
      opportunities: ['a', 'b'].slice(0, count).map(one), shownAbove, onOpen: () => {},
    })).match(/<h2[^>]*>([^<]*)<\/h2>/)[1];
    assert.equal(heading(2, 1), 'You have 2 more Recoveries open');
    assert.equal(heading(1, 1), 'You have 1 more Recovery open');
    assert.equal(heading(2, 0), 'You have 2 Recoveries open');
    assert.equal(heading(1, 0), 'You have a Recovery open');
  } finally { await server.close(); }
});
