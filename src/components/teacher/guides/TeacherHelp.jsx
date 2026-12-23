/*
 * THE "?" IN THE TOP BAR (docs/plans/2026-12-22-built-in-ai-design.md, part B).
 *
 * Only the button is here. The guides, the search and the panel are fetched
 * the first time help is opened (TeacherHelpPanel.jsx), and each picture when
 * it comes near the screen, so a teacher who never asks pays for a button.
 *
 * It is drawn beside the top bar rather than in it (TeacherTopBar.jsx says
 * why), and puts itself between Find and the account menu, where Tab reaches
 * it in the order it is seen.
 */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { OPEN_GUIDE } from './openHelp.js';
import './teacherHelp.css';

const TeacherHelpPanel = lazy(() => import('./TeacherHelpPanel.jsx'));

export default function TeacherHelp({ activeTab, activeView = null, onOpenScreen }) {
  const [place, setPlace] = useState(null);
  const [open, setOpen] = useState(false);
  // The guide being read; null is the front of help. Kept while help is closed, so it opens where it was left.
  const [guideId, setGuideId] = useState(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const menu = document.querySelector('.tn-top__actions .tn-menu');
    if (!menu) return undefined;
    const spot = document.createElement('span');
    spot.className = 'tg-spot';
    menu.before(spot);
    setPlace(spot);
    return () => spot.remove();
  }, []);

  useEffect(() => {
    const show = (event) => { setGuideId(event.detail?.guideId || null); setOpen(true); };
    window.addEventListener(OPEN_GUIDE, show);
    return () => window.removeEventListener(OPEN_GUIDE, show);
  }, []);

  // On a wide screen the page makes room, so help never covers what it explains (teacherHelp.css).
  useEffect(() => {
    document.documentElement.toggleAttribute('data-teacher-help', open);
    return () => document.documentElement.removeAttribute('data-teacher-help');
  }, [open]);

  const close = useCallback(() => { setOpen(false); buttonRef.current?.focus(); }, []);

  return (
    <>
      {place && createPortal(
        <button ref={buttonRef} type="button" className="tg-button" aria-label="Help" title="Help" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
          <span aria-hidden="true">?</span>
        </button>, place,
      )}
      {open && createPortal(
        <Suspense fallback={<aside className="tg-panel" aria-label="Help"><p role="status" className="tg-note">Opening help…</p></aside>}>
          <TeacherHelpPanel guideId={guideId} onGuide={setGuideId} activeTab={activeTab} activeView={activeView} onOpenScreen={onOpenScreen} onClose={close} />
        </Suspense>, document.body,
      )}
    </>
  );
}
