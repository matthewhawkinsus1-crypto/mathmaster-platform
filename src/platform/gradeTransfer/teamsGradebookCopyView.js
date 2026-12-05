// What Grade Export shows of the TEAMS gradebook copy
// (functions/shared/teamsGradebookCopy.mjs): every TEAMS assignment and grade
// of a section, as TEAMS had it when the extension last read it, with TEAMS's
// own average. The screen (components/teacher/TeamsGradebookMirror.jsx) only
// renders this.
//
// Pure: no Firestore, no clock.

import { assignmentIsArchived } from '../../../functions/shared/assessmentAvailability.mjs';

const text = (value) => String(value ?? '').trim();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-11-04" → "Nov 4"; '' for anything else. */
export const copyDueLabel = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  return match ? `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}` : '';
};

/** A grade or code as TEAMS showed it; '' for a blank. */
export const copyCellText = (value) => (value === undefined || value === null ? '' : String(value));

/**
 * One view per linked section.
 *
 *   sections         getTeamsSyncMirror's sections (each with `copy`)
 *   targets          the class's sync targets, to name the lessons
 *   studentIdFor     (sisStudentId) => the MathMaster student id, or ''
 *   labelFor         ({ studentId, sisStudentId }) => the student's name
 *
 * A section TEAMS has not been read for (or whose copy was too large) says
 * so. Rows are students in TEAMS by name; one MathMaster does not know is
 * named by district ID, so the teacher can find them in TEAMS.
 */
export const buildTeamsCopyView = ({ sections = [], targets = [], studentIdFor = () => '', labelFor = (row) => row.sisStudentId || '' } = {}) => {
  const lessonName = new Map((targets || []).map((target) => [text(target.key), text(target.name)]));
  return (sections || []).map((section) => {
    const sectionRef = text(section?.sectionRef);
    const gradebook = section?.copy?.gradebook || null;
    if (!gradebook) return { sectionRef, read: false, tooLarge: section?.copy?.tooLarge === true };
    const columns = gradebook.columns.map((column) => ({
      id: column.id,
      name: text(column.name),
      category: text(column.category),
      due: copyDueLabel(column.dueDate),
      max: column.max,
      count: column.count,
      // TEAMS's Extra Credit Only, as read (true only when TEAMS said Y).
      extraCredit: column.extraCredit === true,
      source: column.source,
      lesson: lessonName.get(text(column.lessonKey)) || '',
    }));
    const rows = gradebook.students.map((student) => {
      const sis = text(student.sis);
      const studentId = text(studentIdFor(sis));
      return {
        sis,
        studentId,
        inMathMaster: Boolean(studentId),
        label: studentId ? (labelFor({ studentId, sisStudentId: sis }) || sis) : `Not in MathMaster · ID ${sis}`,
        average: copyCellText(student.average),
        cells: columns.map((column) => copyCellText(student.grades?.[column.id])),
      };
    }).sort((left, right) => Number(right.inMathMaster) - Number(left.inMathMaster) || left.label.localeCompare(right.label));
    const count = (source) => columns.filter((column) => column.source === source).length;
    return {
      sectionRef,
      read: true,
      readAt: section.copy.readAt || gradebook.readAt || null,
      preview: section.copy.preview === true,
      markingPeriod: text(gradebook.markingPeriod),
      averagesRead: gradebook.averagesRead === true,
      columns,
      rows,
      counts: { created: count('created'), matched: count('matched'), teams: count('teams'), students: rows.length, notInMathMaster: rows.filter((row) => !row.inMathMaster).length },
    };
  });
};

/**
 * district ID → MathMaster student id, from the roster Grade Export already
 * holds. A district ID two students carry maps to '' (it cannot name one).
 */
export const studentIdsBySis = (students = [], sisOf = () => '') => {
  const found = new Map();
  (students || []).forEach((student) => {
    const sis = text(sisOf(student));
    const id = text(student?.id);
    if (!sis || !id) return;
    found.set(sis, found.has(sis) && found.get(sis) !== id ? '' : id);
  });
  return found;
};

/*
 * MAKE-UP RULES (owner 2026-12-03; the arithmetic is the server's,
 * functions/shared/teamsMakeupRules.mjs). A make-up is a link only, or it
 * raises the grade: the higher of the grade and the make-up score held to a
 * cap, 70 unless the teacher sets another.
 */
export const TEAMS_MAKEUP_DEFAULT_CAP = 70;
export const TEAMS_MAKEUP_EFFECT_CHOICES = Object.freeze([
  { value: 'raise', label: 'Raise the grade' },
  { value: 'link', label: 'Link only' },
]);
const PART_WORDS = Object.freeze({ warmup: 'Warm-Up', classwork: 'Classwork', practice: 'Practice', dol: 'DOL' });

/** A cap as typed: a whole number from 1 to 100, or null. */
export const makeupCapOf = (value) => {
  const cap = Number(text(value));
  return text(value) !== '' && Number.isInteger(cap) && cap >= 1 && cap <= 100 ? cap : null;
};

/**
 * The parts of one MathMaster assignment that have grades to give, from the
 * class's sync targets: `[{ section, label }]` ('' is the whole assignment).
 * A lesson with a Warm-Up and a DOL is two; a test is one.
 */
export const teamsMakeupParts = (targets = [], classId = '', assignmentId = '') => {
  const base = `${text(classId)}__${text(assignmentId)}`;
  if (!text(classId) || !text(assignmentId)) return [];
  return (targets || []).flatMap((target) => {
    const key = text(target?.key);
    if (key === base) return [{ section: '', label: text(target.name) || 'The whole assignment' }];
    const section = key.startsWith(`${base}__`) ? key.slice(base.length + 2) : '';
    return PART_WORDS[section] ? [{ section, label: PART_WORDS[section] }] : [];
  });
};

/** The part a newly chosen make-up starts with: the only one, else the whole assignment, else the first. */
export const defaultMakeupPart = (parts = []) => (parts.find((part) => part.section === '') || parts[0] || { section: '' }).section;

/**
 * Does the make-up also go to TEAMS as a counted grade of its own? Then the
 * same work helps a student twice, and the screen says so.
 */
export const makeupCountsOnItsOwn = ({ targets = [], routes = null, selection = null, classId = '', assignmentId = '', section = '' } = {}) => {
  const key = `${text(classId)}__${text(assignmentId)}${text(section) ? `__${text(section)}` : ''}`;
  if (!text(assignmentId) || !(targets || []).some((target) => text(target?.key) === key)) return false;
  const post = routes && typeof routes === 'object' ? routes[key]?.post : '';
  if (post === 'none' || post === 'zero') return false;
  return selection?.mode !== 'chosen' || (selection.targetKeys || []).includes(key);
};

/**
 * The choice when the teacher picks the work for a make-up: `current` is the
 * make-up the TEAMS assignment has now (or null), `parts` the new work's
 * parts. A NEW make-up starts as "Raise the grade" at the default cap (owner
 * 2026-12-03); changing the work of one keeps its effect and cap. '' clears.
 */
export const chooseMakeupWork = (current = null, assignmentId = '', parts = []) => (text(assignmentId) ? {
  assignmentId: text(assignmentId),
  effect: current?.effect === 'link' ? 'link' : 'raise',
  cap: makeupCapOf(current?.cap) ?? TEAMS_MAKEUP_DEFAULT_CAP,
  section: defaultMakeupPart(parts),
} : null);

/** What setTeamsSyncMakeupRule is sent for a choice; null clears the make-up. */
export const makeupRuleToSave = (choice = null) => {
  if (!choice || !text(choice.assignmentId)) return null;
  // "Raise the grade" unless the teacher chose "Link only" (owner 2026-12-03).
  const effect = choice.effect === 'link' ? 'link' : 'raise';
  return {
    options: [{ assignmentId: text(choice.assignmentId), section: text(choice.section) }],
    cap: makeupCapOf(choice.cap) ?? TEAMS_MAKEUP_DEFAULT_CAP,
    effect,
  };
};

/** What saving a make-up tells the teacher. */
export const makeupSavedText = ({ name = '', title = '', choice = null } = {}) => {
  const rule = makeupRuleToSave(choice);
  if (!rule) return `Saved. ${name} has no make-up.`;
  const work = title || 'that assignment';
  if (rule.effect !== 'raise') return `Saved. The make-up for ${name} is ${work}. It is a link only: no grade changes.`;
  return `Saved. The make-up for ${name} is ${work}. It can raise a grade up to ${rule.cap}. It never lowers a grade. A student's grade goes up at the first sync after they finish the make-up and it closes. A grade it has raised stays raised if you change this later.`;
};

/**
 * The make-up list (owner 2026-12-02: below 70, Daily or Test): one row per
 * TEAMS assignment name, covering that assignment in each of the class's read
 * sections (an inclusion class has two), with the make-up chosen for it.
 *
 *   copies       buildTeamsCopyView's sections
 *   makeupRules  getTeamsSyncMirror's makeupRules:
 *                { "<sectionRef>|<columnId>": { options: [{ assignmentId, section, title }], cap, effect } }
 *   makeups      the older shape, read where a key has no rule: { key: { assignmentId, title } }
 *
 * `current` is the chosen make-up ({ assignmentId, title, section, effect,
 * cap }), null for none, or 'mixed' when the sections were given different ones.
 */
export const buildTeamsMakeupRows = ({ copies = [], makeups = {}, makeupRules = {} } = {}) => {
  const ruleOf = (key) => {
    const rule = makeupRules?.[key];
    const option = rule?.options?.[0];
    if (option?.assignmentId) {
      return { assignmentId: text(option.assignmentId), title: text(option.title), section: text(option.section), effect: rule.effect === 'raise' ? 'raise' : 'link', cap: makeupCapOf(rule.cap) ?? TEAMS_MAKEUP_DEFAULT_CAP };
    }
    const link = makeups?.[key];
    return link?.assignmentId ? { assignmentId: text(link.assignmentId), title: text(link.title), section: '', effect: 'link', cap: TEAMS_MAKEUP_DEFAULT_CAP } : null;
  };
  const rows = new Map();
  (copies || []).filter((section) => section.read).forEach((section) => section.columns.forEach((column) => {
    const key = `${column.name.toLowerCase()}|${column.category.toLowerCase()}`;
    const row = rows.get(key) || { key, name: column.name, category: column.category, due: column.due, mathmaster: false, columns: [] };
    row.mathmaster = row.mathmaster || column.source !== 'teams';
    row.columns.push({ sectionRef: section.sectionRef, columnId: column.id });
    rows.set(key, row);
  }));
  return [...rows.values()].map((row) => {
    const chosen = row.columns.map(({ sectionRef, columnId }) => ruleOf(`${sectionRef}|${columnId}`));
    // The same make-up means the same work, effect and cap: a grade is raised
    // only where every section has the same rule.
    const kinds = new Set(chosen.map((entry) => (entry ? [entry.assignmentId, entry.section, entry.effect, entry.cap].join('|') : '')));
    const first = chosen.find(Boolean) || null;
    return { ...row, current: kinds.size > 1 ? 'mixed' : first };
  });
};

/**
 * The assignments a make-up can be: the class's own (assigned to it, not
 * archived), by title. The server checks the same assignment list.
 */
export const teamsMakeupOptions = (assignments = [], classId = '') => {
  const wanted = text(classId);
  return (assignments || [])
    .filter((assignment) => assignment?.id && !assignmentIsArchived(assignment) && (Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds.map(text) : []).includes(wanted))
    .map((assignment) => ({ id: text(assignment.id), title: text(assignment.title) || 'Untitled' }))
    .sort((left, right) => left.title.localeCompare(right.title));
};
