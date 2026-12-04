// A fake of TEAMS's Email Parents screen behind the email adapter's
// interface (extensions/teams-sync/lib/teamsEmailAdapter.js), for the
// extension's runner (teamsEmailRunner.test.mjs). It behaves as the plan
// assumes TEAMS does until the screen is mapped: one screen per section,
// students by district ID, failing students ticked when it opens, an
// attach-grade option, one email per family selected at Send.
//
// Knobs reproduce what could go wrong: a student missing from TEAMS's list,
// a tick TEAMS will not clear, a body TEAMS shortens, no confirmation after
// Send, a page that dies after Send.

export const createFakeEmailParents = ({
  sections = {}, // { [sectionRef]: [{ sis, failing }] }
  stickySelected = [], // district IDs TEAMS keeps ticked whatever is done
  bodyMax = Infinity,
  confirm = 'list', // 'list' (shows recipients) | 'count' | 'none' (nothing seen)
  throwAfterSend = false,
  signedIn = true,
} = {}) => {
  let screen = null;
  const sent = []; // one entry per press of Send: { sectionRef, subject, body, attachGrade, to: [sis] }
  const steps = [];
  const api = {
    sent,
    steps,
    get screen() { return screen; },
    where: async () => {
      steps.push('where');
      if (!signedIn) return { page: 'signin' };
      return screen ? { page: 'emailParents', sectionRef: screen.sectionRef } : { page: 'gradebook' };
    },
    openEmailParents: async ({ sectionRef }) => {
      steps.push('open');
      if (!sections[sectionRef]) return { ok: false, reason: `TEAMS has no section ${sectionRef}.` };
      screen = {
        sectionRef,
        students: sections[sectionRef].map((student) => ({ sis: student.sis, selected: Boolean(student.failing) })),
        subject: '', body: '', attachGrade: false, canSend: true,
      };
      return { ok: true };
    },
    readScreen: async () => {
      steps.push('read');
      return structuredClone(screen);
    },
    setSelection: async ({ sisIds }) => {
      steps.push('select');
      const wanted = new Set(sisIds);
      screen.students.forEach((student) => { student.selected = wanted.has(student.sis) || stickySelected.includes(student.sis); });
    },
    setMessage: async ({ subject, body }) => {
      steps.push('message');
      screen.subject = subject;
      screen.body = body.slice(0, bodyMax);
    },
    setAttachGrade: async ({ on }) => {
      steps.push('attach');
      screen.attachGrade = Boolean(on);
    },
    pressSend: async () => {
      steps.push('send');
      const to = screen.students.filter((student) => student.selected).map((student) => student.sis);
      sent.push({ sectionRef: screen.sectionRef, subject: screen.subject, body: screen.body, attachGrade: screen.attachGrade, to });
      if (throwAfterSend) throw new Error('The TEAMS tab reloaded.');
    },
    readConfirmation: async () => {
      steps.push('confirmation');
      const last = sent.at(-1);
      if (confirm === 'none') return { seen: false, reason: 'TEAMS showed nothing after Send.' };
      return { seen: true, sentTo: confirm === 'list' ? last.to : null, familyCount: last.to.length };
    },
    leave: async () => {
      steps.push('leave');
      screen = null;
    },
  };
  return api;
};
