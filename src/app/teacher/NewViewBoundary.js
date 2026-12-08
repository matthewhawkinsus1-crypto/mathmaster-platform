/*
 * THE NEW TEACHER VIEW'S ERROR BOUNDARY (review of #750, finding E).
 *
 * Every piece of the new view is drawn inside one of these (./teacherPanels.js
 * newViewPanel). When a piece throws as it draws, the boundary shows, in its
 * place, what happened and one button: "Back to the classic view", which
 * clears this teacher's saved choice and draws the classic view. Without it a
 * crash in the new frame took the only switch back with it, and the saved
 * choice crashed the page again on every reload.
 *
 * Code that could not be downloaded is not this boundary's: it is handed on
 * to AppErrorBoundary ("MathMaster was just updated"), as for every screen.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it. It is in the
 * workspace's own chunk: a boundary that had to be downloaded could not catch
 * the failure of what was downloaded with it. The classic view draws none.
 */
import { Component, createElement } from 'react';
import { isChunkLoadError } from '../../platform/runtime/chunkLoadRecovery.js';

let leaveNewView = null;
/** The workspace's switch (./useNewTeacherView.js) says how to turn the new view off. */
export const registerLeaveNewView = (leave) => {
  leaveNewView = typeof leave === 'function' ? leave : null;
  return () => { if (leaveNewView === leave) leaveNewView = null; };
};

export default class NewViewBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.backToClassic = () => {
      const leave = this.props.onClassicView || leaveNewView;
      if (leave) leave();
      this.setState({ error: null });
    };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('The new teacher view failed to draw:', error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (isChunkLoadError(error)) throw error;
    return createElement(
      'div',
      { role: 'alert', 'data-new-view-failed': '', style: { margin: 12, padding: '14px 16px', border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-text)' } },
      createElement('p', { style: { margin: '0 0 10px', fontWeight: 700 } }, 'This part of the new teacher view could not be shown.'),
      createElement('p', { style: { margin: '0 0 12px' } }, 'Nothing was sent or changed. The classic view still works.'),
      createElement('button', { type: 'button', onClick: this.backToClassic, style: { padding: '8px 13px', borderRadius: 8, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 700, cursor: 'pointer' } }, 'Back to the classic view'),
    );
  }
}

/** A panel of the new view, drawn inside the boundary. */
export const insideNewViewBoundary = (Panel) => {
  const Bounded = (props) => createElement(NewViewBoundary, null, createElement(Panel, props));
  Bounded.prefetch = Panel.prefetch;
  return Bounded;
};
