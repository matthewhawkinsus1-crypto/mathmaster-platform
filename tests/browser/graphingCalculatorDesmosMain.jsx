// THE DESMOS-LIKE GRAPHING CALCULATOR, PHASE 1, MOUNTED ALONE
// (docs/plans/2026-12-05-desmos-like-calculator.md). Driven by
// tests/browser/graphingCalculatorDesmos.mjs.
//
//   ?layout=floating|docked   the panel's layout (default floating: the
//                             STAAR-mode screen's 604×604 movable panel)
//   ?theme=dark               the platform's dark theme
//   ?keyPoints=0              no gray points (an exit ticket's calculator)
//   ?solutionHints=0          intercepts and turns, but no solution count,
//                             solution point or crossings (assessment work)
//
// Behind the panel, a stand-in question, so a screenshot shows the panel
// floating over a page the way the STAAR-mode screen will host it.
import React from 'react';
import { createRoot } from 'react-dom/client';
import GraphingCalculatorPanel from '../../src/components/assessment/GraphingCalculatorPanel.jsx';
import '../../src/index.css';
import '../../src/App.css';

const params = new URLSearchParams(window.location.search);
if (params.get('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

function Harness() {
  return (
    <div className="app-container" style={{ minHeight: '100vh', background: 'var(--mm-bg, var(--mm-surface))', color: 'var(--mm-text)', padding: 24, boxSizing: 'border-box' }}>
      <main style={{ maxWidth: 640 }}>
        <h1 style={{ fontSize: 'calc(20 * var(--mm-px))' }}>Question 7</h1>
        <p>What value of x makes the equation 2(x + 4) = 3(x + 9) true?</p>
      </main>
      <GraphingCalculatorPanel
        open
        showLauncher={false}
        prefetch={false}
        keyPoints={params.get('keyPoints') !== '0'}
        solutionHints={params.get('solutionHints') !== '0'}
        layout={params.get('layout') || 'floating'}
      />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
