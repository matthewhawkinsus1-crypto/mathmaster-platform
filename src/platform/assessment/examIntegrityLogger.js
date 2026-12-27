import { generateRuntimeUUID } from '../../utils/idUtils.js';

export const INTEGRITY_EVENT_TYPES = Object.freeze({
  TAB_SWITCH: 'tab_switch',
  WINDOW_BLUR: 'window_blur',
  FULLSCREEN_EXIT: 'fullscreen_exit',
  COPY_PASTE_ATTEMPT: 'copy_paste_attempt',
  CONTEXT_MENU: 'context_menu',
  SHORTCUT_ATTEMPT: 'shortcut_attempt',
});

/*
 * ONE SLIP IS ONE EVENT. Opening one new tab makes the browser say up to three
 * things within a few hundredths of a second (the window lost focus, full
 * screen ended, the tab is hidden), and coming back can add a late "full
 * screen ended" or a flicker of focus. Each was sent, the server counts each,
 * and the Test paused at the first slip of three. So a leaving event this soon
 * after a counted one, or after the return from it, is the same slip. Any
 * other counts, and copy, paste and right-click always count by themselves.
 */
const SAME_SLIP_MS = 750;

export class ExamIntegrityLogger {
  constructor({ examSessionId, onEvent }) {
    this.examSessionId = examSessionId;
    this.onEvent = onEvent;
    this.isListening = false;
    this.lastSlipAt = -Infinity;
    this.away = false;
    this.boundVisibility = this.handleVisibilityChange.bind(this);
    this.boundBlur = this.handleBlur.bind(this);
    this.boundReturn = this.handleReturn.bind(this);
    this.boundFullscreen = this.handleFullscreenChange.bind(this);
    this.boundClipboard = this.handleClipboard.bind(this);
    this.boundContextMenu = this.handleContextMenu.bind(this);
    this.boundKeyDown = this.handleKeyDown.bind(this);
  }

  emit(type, details = {}) {
    const event = { eventId: `integrity_${generateRuntimeUUID()}`, examSessionId: this.examSessionId, type, clientObservedAt: Date.now(), details };
    Promise.resolve(this.onEvent?.(event)).catch(() => {});
    return event;
  }

  startListening() {
    if (this.isListening || typeof document === 'undefined') return;
    this.isListening = true;
    // A teacher can resume the Test while the student is in another window: the way back from there is no new slip.
    this.away = document.hidden || !document.hasFocus();
    document.addEventListener('visibilitychange', this.boundVisibility);
    window.addEventListener('blur', this.boundBlur);
    window.addEventListener('focus', this.boundReturn);
    document.addEventListener('fullscreenchange', this.boundFullscreen);
    document.addEventListener('copy', this.boundClipboard);
    document.addEventListener('paste', this.boundClipboard);
    document.addEventListener('cut', this.boundClipboard);
    document.addEventListener('contextmenu', this.boundContextMenu);
    document.addEventListener('keydown', this.boundKeyDown);
  }

  stopListening() {
    if (!this.isListening || typeof document === 'undefined') return;
    this.isListening = false;
    document.removeEventListener('visibilitychange', this.boundVisibility);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('focus', this.boundReturn);
    document.removeEventListener('fullscreenchange', this.boundFullscreen);
    document.removeEventListener('copy', this.boundClipboard);
    document.removeEventListener('paste', this.boundClipboard);
    document.removeEventListener('cut', this.boundClipboard);
    document.removeEventListener('contextmenu', this.boundContextMenu);
    document.removeEventListener('keydown', this.boundKeyDown);
  }

  /** Sends a leaving event, unless it is part of the slip already sent. */
  leave(type, message) {
    const now = Date.now();
    const sameSlip = now - this.lastSlipAt < SAME_SLIP_MS;
    this.lastSlipAt = now;
    if (!sameSlip) this.emit(type, { message });
  }
  /** Back from a slip: what the browser says just after it still belongs to it. */
  handleReturn() {
    if (!this.away) return;
    this.away = false;
    this.lastSlipAt = Date.now();
  }
  handleVisibilityChange() {
    if (!document.hidden) { this.handleReturn(); return; }
    this.leave(INTEGRITY_EVENT_TYPES.TAB_SWITCH, 'Exam tab became hidden.');
    this.away = true;
  }
  handleBlur() {
    this.leave(INTEGRITY_EVENT_TYPES.WINDOW_BLUR, 'Exam window lost focus.');
    this.away = true;
  }
  handleFullscreenChange() {
    if (!document.fullscreenElement) this.leave(INTEGRITY_EVENT_TYPES.FULLSCREEN_EXIT, 'Full-screen exam view was exited.');
  }
  handleClipboard(event) {
    event.preventDefault();
    this.emit(INTEGRITY_EVENT_TYPES.COPY_PASTE_ATTEMPT, { action: event.type });
  }
  handleContextMenu(event) {
    /*
     * A MENU THAT NEVER OPENED IS NOT AN ATTEMPT TO LEAVE THE TEST.
     *
     * The math editor and the calculator already cancel the context menu on
     * their own fields — on an iPad or a touch Chromebook a long press there is
     * how a student places the caret, and it fires `contextmenu`. Those events
     * reach this document listener already `defaultPrevented`: no native menu
     * was shown, nothing could be copied or searched, and counting them locked
     * students out of Rich Tool items (three long presses in an algebra
     * workspace reached the integrity threshold). A context menu the page did
     * NOT already consume is still cancelled and still recorded.
     */
    if (event.defaultPrevented) return;
    event.preventDefault();
    this.emit(INTEGRITY_EVENT_TYPES.CONTEXT_MENU, {});
  }
  handleKeyDown(event) {
    const restricted = event.key === 'F12' || ((event.ctrlKey || event.metaKey) && (event.shiftKey ? ['i', 'j', 'c'].includes(event.key.toLowerCase()) : ['c', 'v', 'x'].includes(event.key.toLowerCase())));
    if (!restricted) return;
    event.preventDefault();
    this.emit(INTEGRITY_EVENT_TYPES.SHORTCUT_ATTEMPT, { key: event.key });
  }
}

export default ExamIntegrityLogger;

