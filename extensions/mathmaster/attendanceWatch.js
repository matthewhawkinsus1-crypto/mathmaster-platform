// On TEAMS's attendance pages: tells the extension which page this is, and
// shows what it answers. It presses nothing and reads no student: only the
// list's sections and their Posted marks. Runs in the extension's own world; a
// classic script (content scripts are not modules).
(() => {
  const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
  const IDLE_SECONDS = 5;
  const iso = (value) => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(norm(value)); return m ? `${m[3]}-${m[1]}-${m[2]}` : ''; };
  const visible = (el) => !!el && el.getClientRects().length > 0;
  const unsaved = () => visible(document.getElementById('changesMessage'));

  const look = () => {
    const selected = document.querySelector('#selectedSection');
    // A roster is the class as a list, or a seating chart (the View menu).
    const view = norm(document.querySelector('#navCombo')?.value);
    if (selected && (document.querySelector('#table2BodyTable') || (view && view !== 'listView'))) {
      // Course, year, 1, term, campus, SECTION, day, period.
      const parts = norm(selected.value).split('^');
      return { page: 'roster', sectionRef: parts.length === 8 ? `${parts[0]}/${parts[5]}` : '' };
    }
    const date = document.querySelector('#selectedAttendanceDateResults');
    const table = document.querySelector('#tableTable');
    if (!date || !table) return { page: 'other' };
    const rows = [...table.rows].slice(1).filter((row) => row.cells.length > 8).map((row) => ({
      sectionRef: `${norm(row.cells[5].innerText)}/${norm(row.cells[6].innerText)}`,
      posted: /check-grey/.test(row.cells[2].innerHTML),
    }));
    // Whether TEAMS is showing every section, and whether a roster was just left with Cancel.
    return { page: 'list', dateKey: iso(date.value), rows, all: location.pathname.endsWith('ViewAllAction.do'), cancelled: location.pathname.endsWith('CancelAction.do') };
  };

  const ask = async (message) => {
    try { return (await chrome.runtime.sendMessage({ from: 'attendanceWatch', ...message })) || { action: 'none' }; }
    // The extension was reloaded: this page's script is no longer connected.
    catch { return { action: 'none' }; }
  };

  let box = null;
  const banner = (text, { tone = '#1f5fbf', button = null } = {}) => {
    box?.remove();
    box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = `position:fixed;z-index:2147483647;left:16px;right:16px;bottom:16px;max-width:640px;margin:0 auto;padding:12px 16px;border-radius:8px;background:#fff;color:#182947;border:2px solid ${tone};box-shadow:0 4px 18px rgba(0,0,0,.25);font:16px/1.45 system-ui,sans-serif;display:flex;gap:12px;align-items:center;justify-content:space-between`;
    const words = document.createElement('span');
    words.textContent = text;
    box.append(words);
    if (button) {
      const press = document.createElement('button');
      press.type = 'button';
      press.textContent = button.text;
      press.style.cssText = 'font:inherit;padding:6px 12px;border-radius:6px;border:1px solid #1f5fbf;background:#fff;color:#1f5fbf;cursor:pointer;flex:none';
      press.addEventListener('click', button.onClick);
      box.append(press);
    }
    document.body.append(box);
    return words;
  };
  const dismiss = { text: 'OK', onClick: () => box?.remove() };
  const notice = (answer) => banner(`MathMaster attendance. ${answer.text}`, { tone: answer.bad ? '#8a4b00' : '#1d6b3a', button: dismiss });

  // While it reads, the teacher's own clicks and keys wait. The reader's are
  // the page's own (not trusted), so they go through.
  const EVENTS = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend', 'keydown', 'keypress', 'keyup', 'submit'];
  const hold = (event) => { if (event.isTrusted) { event.preventDefault(); event.stopImmediatePropagation(); } };
  const holding = (on) => EVENTS.forEach((name) => window[on ? 'addEventListener' : 'removeEventListener'](name, hold, true));

  const showReading = async (answer) => {
    banner(`MathMaster is reading attendance for ${answer.text}. Please don't click for a few seconds.`);
    holding(true);
    for (;;) {
      await new Promise((resolve) => { setTimeout(resolve, 700); });
      const next = await ask({ type: 'page', ...look() });
      if (next.action === 'reading') continue;
      holding(false);
      if (next.action === 'notice') notice(next); else box?.remove();
      return;
    }
  };

  const offer = (answer) => {
    let left = IDLE_SECONDS;
    let timer = null;
    const say = () => `MathMaster will read ${answer.text} attendance in ${left} second${left === 1 ? '' : 's'}.`;
    const words = banner(say(), { button: { text: 'Not now', onClick: () => { stop(); box?.remove(); ask({ type: 'skip', refs: answer.refs }); } } });
    // The teacher is doing something: start the count again.
    const again = (event) => { if (event.isTrusted && !box?.contains(event.target)) { left = IDLE_SECONDS; words.textContent = say(); } };
    const stop = () => { clearInterval(timer); ['pointerdown', 'keydown', 'wheel'].forEach((name) => window.removeEventListener(name, again, true)); };
    ['pointerdown', 'keydown', 'wheel'].forEach((name) => window.addEventListener(name, again, true));
    timer = setInterval(async () => {
      // Not while another tab or window is in front, nor over unsaved work.
      if (document.hidden || unsaved()) { left = IDLE_SECONDS; words.textContent = say(); return; }
      left -= 1;
      if (left > 0) { words.textContent = say(); return; }
      stop();
      const now = look();
      if (now.page !== 'list') { box?.remove(); return; }
      banner(`MathMaster is reading attendance for ${answer.text}. Please don't click for a few seconds.`);
      holding(true);
      const done = await ask({ type: 'start', ...now });
      holding(false);
      if (done.action === 'notice') notice(done); else box?.remove();
    }, 1000);
  };

  // Held from the page's first instant, and let go when the extension says no
  // read is running (about 15 ms): a page the reader opened must never have a
  // moment in which the teacher's click could reach Post. Never held for long
  // if nothing answers.
  holding(true);
  const giveUp = setTimeout(() => holding(false), 3000);
  const early = ask({ type: 'page', page: 'other' }).then((answer) => { clearTimeout(giveUp); if (answer.action !== 'reading') holding(false); });

  const begin = async () => {
    await early;
    const answer = await ask({ type: 'page', ...look() });
    if (answer.action !== 'reading') holding(false);
    if (answer.action === 'reading') showReading(answer);
    else if (answer.action === 'notice') notice(answer);
    else if (answer.action === 'offer' && !unsaved()) offer(answer);
  };
  if (document.readyState === 'complete') begin(); else window.addEventListener('load', () => begin(), { once: true });
})();
