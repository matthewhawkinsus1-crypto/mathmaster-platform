/*
 * THE NEW STUDENT VIEW'S FRAME, PART ONE: the rail, the bottom bar, the Up
 * place, the breadcrumb and the account button (the build's slice 1b;
 * docs/plans/2026-12-14-student-view-design.md, "The one 'up a level'
 * place"; the design check, sections 5 and 8).
 *
 * A later file: only StudentFrameChrome.js imports it, and that is fetched
 * by studentFrameSlot.js's folded lazy() on a device opted in while the
 * build's switch is on. With the switch off it is not emitted.
 *
 * These parts draw; they decide nothing. Which place is current and what the
 * Up place says come from studentFramePlaces.js (today's resolveBack), which
 * layout is drawn from studentFrameLayout.js, what an accommodation leaves
 * out from studentFrameSupport.js. Going somewhere is the caller's `onOpen`,
 * the same destination names today's StudentGlobalNav hands App.
 *
 * Every place is a real link to its own address (today's AX41), so a middle
 * click or a long press opens it in a new tab; a plain press stays in the
 * page. Icons are drawn, never emoji (the teacher view's audit: emoji drew
 * as empty boxes on a machine with no emoji font).
 */
import { useEffect, useRef, useState } from 'react';
import Dialog from '../../../ui/Dialog.jsx';
import { STUDENT_DESTINATION_DASHBOARD_MODE } from '../../../platform/student/navigationModel.js';
import { LOGOUT_RISK_MESSAGE } from '../../../platform/student/logoutGuard.js';
import { STUDENT_FRAME_PLACES, STUDENT_PHONE_BAR_PLACES } from '../../../platform/student/nextView/studentFramePlaces.js';

const ICON_PATHS = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  assignments: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  grades: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  mathPath: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H14a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5.5" /></>,
  rewards: <><rect x="3" y="8" width="18" height="13" rx="1" /><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1" /></>,
  secureExams: <><path d="M9 3h6l1 3H8z" /><rect x="5" y="5" width="14" height="16" rx="2" /><path d="M9 12l2 2 4-4" /></>,
  up: <path d="M15 5l-7 7 7 7" />,
  star: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
};

export function StudentFrameIcon({ name }) {
  return (
    <svg className="sv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'up' ? 2.4 : 2} aria-hidden="true" focusable="false">
      {ICON_PATHS[name]}
    </svg>
  );
}

// A press with a modifier, or not the main button, opens the address elsewhere, as the browser would.
const opensElsewhere = (event) => event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

// `pathFor` is appUrl.js's studentPathFor, handed over by the shell's fold (frame.pathFor): imported here, it made the
// build split appUrl into a file of its own and name it in the entry's preload list, on every page, sign-in included.
const placeHref = (pathFor, id) => (pathFor ? pathFor({ dashboardMode: STUDENT_DESTINATION_DASHBOARD_MODE[id] }) : undefined);

/**
 * The places: the rail on a laptop or tablet, the bottom bar on a phone.
 * `counts` is the badge per place (Assignments: late or missing); an
 * accommodation that declutters draws none (studentFrameSupport.js).
 */
export function StudentFramePlaces({ variant = 'rail', current = null, counts = {}, countBadges = true, onOpen = null, className = '', pathFor = null }) {
  const places = variant === 'bar' ? STUDENT_FRAME_PLACES.filter((place) => STUDENT_PHONE_BAR_PLACES.includes(place.id)) : STUDENT_FRAME_PLACES;
  return (
    <nav aria-label="Student places" className={[variant === 'bar' ? 'sv-bar' : 'sv-rail', className].filter(Boolean).join(' ')} data-student-frame-places={variant}>
      {variant === 'rail' && <div className="sv-rail__mark" aria-hidden="true">M</div>}
      {places.map((place) => {
        const active = current === place.id;
        const count = countBadges ? Math.max(0, Number(counts[place.id]) || 0) : 0;
        return (
          <a
            key={place.id}
            href={placeHref(pathFor, place.id)}
            className="sv-place"
            data-place={place.id}
            aria-current={active ? 'page' : undefined}
            onClick={(event) => {
              if (opensElsewhere(event)) return;
              event.preventDefault();
              if (!active) onOpen?.(place.id);
            }}
          >
            <StudentFrameIcon name={place.id} />
            <span className="sv-place__label">{place.label}</span>
            {count > 0 && (
              <span className="sv-badge" data-place-count={count}>
                <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
                <span className="mm-visually-hidden"> {count} late or missing</span>
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}

/**
 * The one "up a level" place: the first thing in the top bar on every screen.
 * On a place it is the place's name with no arrow; below one it is a button
 * naming the level above (studentUpPlace).
 *
 * The design makes the place's name the page's heading. While today's screens
 * are drawn inside the frame they keep their own <h1> (slice 1b), so the name
 * is drawn as one only where the screen has none (`asHeading`): a page has one
 * heading at its top, not two. The new screens (slices 2 to 4) draw none of
 * their own, and the frame's becomes the heading.
 */
export function StudentUpPlace({ up, onUp = null, asHeading = false }) {
  if (!up) return null;
  if (up.kind !== 'up') {
    const Tag = asHeading ? 'h1' : 'span';
    return <Tag className="sv-up sv-up--place" data-student-up="place">{up.label}</Tag>;
  }
  return (
    <button type="button" className="sv-up" data-student-up={up.level} aria-label={up.name} onClick={() => onUp?.(up.level)}>
      <StudentFrameIcon name="up" />
      <span>{up.label}</span>
    </button>
  );
}

/** The whole path, laptop only, each crumb but the last a link; none for a student who declutters. */
export function StudentFrameBreadcrumb({ crumbs = [], onOpen = null }) {
  if (crumbs.length < 2) return null;
  return (
    <nav aria-label="You are here" className="sv-crumbs">
      <ol>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${crumb.level}-${index}`}>
              {last ? (
                <span aria-current="location">{crumb.label}</span>
              ) : (
                <button type="button" className="sv-crumbs__link" onClick={() => onOpen?.(crumb.level)}>{crumb.label}</button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * The account button: the student's initials, and Log Out. Like today's
 * identity bar (StudentIdentityBar.jsx), Log Out asks first while
 * describeLogoutRisk (logoutGuard.js) says this device holds work that has not
 * been sent, and never blocks: "Log out anyway" is one press away.
 */
export function StudentFrameAccount({ name = 'Student', context = '', onLogout = null, logoutRisk = null }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const buttonRef = useRef(null);
  const logoutRef = useRef(null);
  const stayRef = useRef(null);
  const initials = String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('') || 'S';
  // The queue drained while the question was open: nothing is at risk now.
  useEffect(() => { if (!logoutRisk) setConfirming(false); }, [logoutRisk]);
  const close = () => { setOpen(false); buttonRef.current?.focus(); };
  const pressLogout = () => {
    if (logoutRisk) setConfirming(true);
    else onLogout?.();
  };
  const stay = () => { setConfirming(false); logoutRef.current?.focus(); };
  return (
    <div className="sv-account">
      <button
        ref={buttonRef}
        type="button"
        className="sv-account__me"
        aria-label={`${name}${context ? `, ${context}` : ''}. Account and Log out`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {initials}
      </button>
      {open && (
        <Dialog role="dialog" onClose={close} initialFocusRef={logoutRef} aria-label="Account" className="sv-account__panel" data-student-account="open">
          <p className="sv-account__who"><strong>{name}</strong>{context ? <span>{context}</span> : null}</p>
          {onLogout && (
            <button ref={logoutRef} type="button" className="sv-button" onClick={pressLogout} aria-haspopup={logoutRisk ? 'dialog' : undefined}>
              Log Out
            </button>
          )}
          {onLogout && confirming && logoutRisk && (
            // Today's question, in the same shared Dialog: focus starts on the
            // safe action, Escape means "Stay", and focus returns to Log Out.
            <Dialog role="alertdialog" onClose={stay} initialFocusRef={stayRef} aria-labelledby="sv-logout-risk-message" data-logout-confirm="open" className="sv-account__confirm">
              <p id="sv-logout-risk-message">{logoutRisk.message || LOGOUT_RISK_MESSAGE}</p>
              <div className="sv-account__choices">
                <button ref={stayRef} type="button" className="sv-button sv-button--primary" onClick={stay}>Stay and let it send</button>
                <button type="button" className="sv-button" onClick={() => { setConfirming(false); onLogout?.(); }}>Log out anyway</button>
              </div>
            </Dialog>
          )}
        </Dialog>
      )}
    </div>
  );
}
