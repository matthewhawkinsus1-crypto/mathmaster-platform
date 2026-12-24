// Planted faults for the Stage 4 resize check. Not part of the patch.
// A "redraw" is modelled as a mark inside the tool that reads differently at
// every moment while the tool is redrawing, and is gone when it has finished.
window.__plant = (() => {
  const root = () => document.querySelector('[data-stage4-tool]');
  const redraw = (ms, done) => {
    const host = root(); if (!host) return;
    host.querySelectorAll('[data-plant]').forEach((el) => el.remove());
    const mark = document.createElement('span'); mark.dataset.plant = '1'; mark.hidden = true; host.append(mark);
    const started = performance.now();
    const tick = () => {
      if (!mark.isConnected) return;
      const age = performance.now() - started;
      if (age >= ms) { mark.remove(); done?.(); return; }
      mark.setAttribute('data-math-state', `redrawing ${age.toFixed(1)}`);
      requestAnimationFrame(tick);
    };
    tick();
  };
  const lose = () => {
    const host = root(); if (!host) return;
    const lost = document.createElement('span'); lost.hidden = true; window.__losses = (window.__losses || 0) + 1; lost.setAttribute('data-math-state', `the student's work was reset (${window.__losses})`); host.append(lost);
  };
  return { redraw, lose };
})();
