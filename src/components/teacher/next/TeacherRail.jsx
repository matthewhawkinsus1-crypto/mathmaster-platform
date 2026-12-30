/*
 * THE NEW VIEW'S NAVIGATION (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 3.1): eight places, all on screen at 1366x768, staying on screen as
 * the page scrolls. On a phone it is the bar at the bottom: four places and
 * More.
 *
 * It owns no state of the workspace's. A place opens on the tab the teacher
 * last used there (the workspace remembers which), and the current place is
 * marked with aria-current. Icons are drawn by the stylesheet, not emoji
 * (audit: emoji drew as empty boxes on a machine with no emoji font).
 */
import { useEffect, useRef } from 'react';
import { PHONE_BAR_PLACES, TEACHER_PLACES, classToOpenOn, landingTabFor, landingViewFor, placeForTab, rememberTab } from '../../../platform/teacher/nextView/teacherPlaces.js';
import { openPhoneLayout } from '../../../platform/teacher/phone/phoneLayouts.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

export default function TeacherRail({ activeTab, activeView = null, onSelectTab, counts = {}, classes = [], activeClassId = null, onSelectClass = null }) {
  const current = placeForTab(activeTab);
  // Whichever way the screen was reached (a tab, Find, a link), its place opens on it next time.
  rememberTab(activeTab, activeView);
  // A phone's own layout for this page (TEACHER_PHONE_LAYOUT, off as shipped: this line is in no build).
  if (globalThis.__TEACHER_PHONE_LAYOUT__) openPhoneLayout(activeTab);
  const moreRef = useRef(null);
  const open = (placeId) => {
    if (moreRef.current) moreRef.current.open = false;
    const tab = landingTabFor(placeId);
    // A one-class screen opened with no class chosen opens on a real class (teacherPlaces.js classToOpenOn).
    const scopedClass = classToOpenOn(tab, classes, activeClassId);
    if (scopedClass && onSelectClass) onSelectClass(scopedClass);
    onSelectTab(tab, landingViewFor(placeId));
  };
  // Escape, or a press outside, closes More.
  useEffect(() => {
    const close = (event) => {
      const more = moreRef.current;
      if (!more?.open) return;
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && more.contains(event.target)) return;
      more.open = false;
      if (event.type === 'keydown') more.querySelector('summary')?.focus();
    };
    window.addEventListener('keydown', close);
    window.addEventListener('pointerdown', close);
    return () => { window.removeEventListener('keydown', close); window.removeEventListener('pointerdown', close); };
  }, []);

  // The mark teacherNext.css gives an iPhone's boxes their size by. An iPad never calls itself an iPhone, at any width.
  useEffect(() => {
    if (!/\biPhone\b/.test(navigator.userAgent)) return undefined;
    const { dataset } = document.documentElement;
    dataset.iphone = '';
    return () => { delete dataset.iphone; };
  }, []);

  const button = (place, extraClass = '') => {
    const count = Number(counts[place.id]) || 0;
    return (
      <button
        key={place.id}
        type="button"
        className={`tn-rail__item ${extraClass}`}
        data-place={place.id}
        aria-current={current.id === place.id ? 'page' : undefined}
        onClick={() => open(place.id)}
      >
        <span className="tn-icon" data-icon={place.id} aria-hidden="true" />
        <span className="tn-rail__label">{place.label}</span>
        {count > 0 && <span className="tn-badge">{count > 99 ? '99+' : count}<span className="tw-sr-only"> waiting</span></span>}
      </button>
    );
  };
  const inPhoneBar = (place) => PHONE_BAR_PLACES.includes(place.id);
  const morePlaces = TEACHER_PLACES.filter((place) => !inPhoneBar(place));

  return (
    <nav aria-label="Teacher places" className="tn-rail">
      <div className="tn-rail__mark" aria-hidden="true">M</div>
      {TEACHER_PLACES.map((place) => button(place, [
        inPhoneBar(place) ? '' : 'tn-rail__item--wide-only',
        place.id === 'setup' ? 'tn-rail__item--last' : '',
      ].join(' ')))}
      <details ref={moreRef} className="tn-rail__more">
        <summary className="tn-rail__item" aria-current={!inPhoneBar(current) ? 'page' : undefined}>
          <span className="tn-icon" data-icon="more" aria-hidden="true" />
          <span className="tn-rail__label">More</span>
        </summary>
        <div className="tn-rail__sheet">
          {morePlaces.map((place) => button(place))}
        </div>
      </details>
    </nav>
  );
}
