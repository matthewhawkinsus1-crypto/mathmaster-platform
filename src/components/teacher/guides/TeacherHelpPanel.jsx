/*
 * HELP: the guides and a plain search over them. No AI, and nothing typed here
 * leaves the computer (platform/teacher/guides/guideSearch.js).
 *
 * A panel and not a dialog: the screen behind stays in use, so a teacher can
 * read step 3 and do step 3. It never presses anything for them. "Take me
 * there" opens a screen, and that is all.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { GUIDE_CHECKS } from '../../../platform/teacher/guides/guideChecks.js';
import { guideScreen, guidesForScreen, shownGuides } from '../../../platform/teacher/guides/guideShelf.js';
import { searchGuides } from '../../../platform/teacher/guides/guideSearch.js';
import { guidePieces } from '../../../platform/teacher/guides/guideText.js';
import { tabLabel } from '../../../platform/teacher/nextView/teacherPlaces.js';
import { PICTURE_SIZE, guidePicture } from './guidePictures.js';

const Words = ({ text }) => guidePieces(text).map((piece, index) => (piece.name ? <b key={index}>{piece.text}</b> : piece.text)); // eslint-disable-line react/no-array-index-key
const dayWords = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

function GuideList({ guides, onOpen }) {
  return <ul className="tg-list">{guides.map((guide) => <li key={guide.id}><button type="button" className="tg-link" onClick={() => onOpen(guide.id)}>{guide.title}</button></li>)}</ul>;
}

function Guide({ guide, onOpenScreen }) {
  const { tabId, view } = guideScreen(guide);
  const checked = GUIDE_CHECKS[guide.id];
  return (
    <article className="tg-guide" data-guide={guide.id}>
      {!checked && <p className="tg-mark">Draft. This guide has not been checked by a teacher yet.</p>}
      {guide.notDriven && <p className="tg-mark"><Words text={guide.notDriven} /></p>}
      <p><Words text={guide.needs} /></p>
      <button type="button" className="tg-go" onClick={() => onOpenScreen(tabId, view)}>Take me there</button>
      <ol className="tg-steps">
        {guide.steps.map((step, index) => {
          const picture = guidePicture(guide.id, index + 1);
          return (
            <li key={step.text}>
              <p><Words text={step.text} /></p>
              {picture && (
                <a href={picture} target="_blank" rel="noreferrer" aria-label={`Open the picture for step ${index + 1} at full size, in a new tab`}>
                  <img src={picture} alt={step.shows} loading="lazy" {...PICTURE_SIZE} />
                </a>
              )}
            </li>
          );
        })}
      </ol>
      <p><Words text={guide.after} /></p>
      <h3>If it does not work</h3>
      <dl className="tg-wrong">
        {guide.wrong.map((entry) => <div key={entry.see}><dt><Words text={entry.see} /></dt><dd><Words text={entry.fix} /></dd></div>)}
      </dl>
      <h3>In the classic view</h3>
      <p><Words text={guide.usual} /></p>
      {checked && <p className="tg-note">Checked on the real screens on {dayWords(checked)}. The people in the pictures are made up.</p>}
      {!checked && <p className="tg-note">The people in the pictures are made up.</p>}
    </article>
  );
}

export default function TeacherHelpPanel({ guideId, onGuide, activeTab, activeView = null, onOpenScreen, onClose }) {
  const guides = useMemo(() => shownGuides(globalThis.__TEACHER_GUIDES__), []);
  const [typed, setTyped] = useState('');
  const boxRef = useRef(null);
  const titleRef = useRef(null);
  const scrollRef = useRef(null);
  const guide = guides.find((entry) => entry.id === guideId) || null;
  const here = guidesForScreen(guides, activeTab, activeView);
  const answer = searchGuides(typed, guides);

  // The search box, or the guide's title: where a teacher starts reading, and where Tab goes on from.
  // After this turn, because Find gives the focus back to its own opener as it closes.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const timer = setTimeout(() => (guide ? titleRef.current : boxRef.current)?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(timer);
  }, [guide]);

  const go = (tabId, view) => {
    onOpenScreen(tabId, view);
    // Where help covers the screen it opened, it steps aside; the guide is kept for the next press of "?".
    if (!window.matchMedia('(min-width: 1180px)').matches) onClose();
  };

  return (
    <aside className="tg-panel" aria-label="Help" onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}>
      <div className="tg-head">
        {guide && <button type="button" className="tg-back" onClick={() => onGuide(null)}>← All help</button>}
        <button type="button" className="tg-close" aria-label="Close help" onClick={onClose}>×</button>
        <h2 ref={titleRef} tabIndex={-1}>{guide ? guide.title : 'Help'}</h2>
      </div>
      <div className="tg-scroll" ref={scrollRef}>
        {guide ? <Guide key={guide.id} guide={guide} onOpenScreen={go} /> : (
          <>
            <label className="tg-ask">
              What do you want to do?
              <input ref={boxRef} type="search" value={typed} placeholder="For example: reopen an exit ticket" autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
            </label>
            <p className="tg-note">What you type here stays on this computer.</p>
            <div role="status">
              {answer.asked && answer.found.length > 0 && <h3>{answer.found.length === 1 ? 'This guide should help' : 'These guides should help'}</h3>}
              {answer.asked && !answer.found.length && <p className="tg-none"><strong>I do not have a guide for that.</strong>{answer.near.length ? ' The closest are:' : ' Try other words, or look through the list below.'}</p>}
            </div>
            {answer.found.length > 0 && <GuideList guides={answer.found} onOpen={onGuide} />}
            {answer.near.length > 0 && <GuideList guides={answer.near} onOpen={onGuide} />}
            {!answer.asked && here.length > 0 && <><h3>For this screen ({tabLabel(activeTab, activeView)})</h3><GuideList guides={here} onOpen={onGuide} /></>}
            {!answer.found.length && <><h3>All guides</h3><GuideList guides={guides} onOpen={onGuide} /></>}
            {!guides.length && <p className="tg-note">There are no guides yet.</p>}
          </>
        )}
      </div>
    </aside>
  );
}

