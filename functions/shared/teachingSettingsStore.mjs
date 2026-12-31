/*
 * TEACHER SETTINGS, ON THE SERVER: READ, SAVE, THE RECORD OF CHANGES, UNDO
 * (docs/plans/teacher-settings-design.md, parts 3 and 5; step 1).
 *
 *   classTeachingSettings/{classId}            what a teacher chose for one class
 *   teacherTeachingSettings/{teacher email}    ... for all of their classes
 *   {either}/changes/{revision}                one save: who, when, old and new values
 *
 * Only a choice is stored: a teacher who chose nothing has no record. Server
 * only (firestore.rules): the callable `teachingSettings` is the one door.
 *
 * WHO: a class's settings, its teacher of record; "all my classes", that
 * teacher alone (the record is keyed by the caller's own verified email, never
 * by one that was sent). The main administrator has no way round it.
 *
 * A save and its line in the record are one transaction, and a save names the
 * revision it was made from: if someone saved in between, nothing is written.
 */
import {
  TEACHING_SETTINGS_LIST, classLeftWithoutSections, teachingSetting, teachingSettingAllowedWords, teachingSettingAllows, teachingSettingsProblem,
} from './teachingSettings.mjs';
import { aiMayPropose } from './teachingSettingsProposal.mjs';
import { districtStamper } from './districtTenancy.mjs';
import { requestDistrict, storedDistrictOf } from './districtTenancy.mjs';

export const CLASS_TEACHING_SETTINGS = 'classTeachingSettings';
export const TEACHER_TEACHING_SETTINGS = 'teacherTeachingSettings';
export const TEACHING_SETTINGS_CHANGES = 'changes';
/** Classes asked about in one read: more than any teacher has. */
export const TEACHING_SETTINGS_CLASS_LIMIT = 60;
const CHANGES_SHOWN = 20;

export class TeachingSettingsError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'TeachingSettingsError';
    this.code = code;
  }
}
const fail = (code, message) => { throw new TeachingSettingsError(code, message); };
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const lower = (value) => String(value ?? '').trim().toLowerCase();
const documentId = (value) => {
  const id = typeof value === 'string' ? value.trim() : '';
  return id && id.length <= 200 && !id.includes('/') && id !== '.' && id !== '..' && !/^__.*__$/.test(id) ? id : '';
};
const callerEmail = (teacher) => {
  const email = documentId(lower(teacher?.email));
  if (!email) fail('permission-denied', 'Sign in with your school email to change these.');
  return email;
};
/** Only what the list knows and allows leaves a record. */
const cleanValues = (record) => Object.fromEntries(TEACHING_SETTINGS_LIST
  .filter(({ id }) => isObject(record?.values) && Object.hasOwn(record.values, id) && teachingSettingAllows(id, record.values[id]))
  .map(({ id }) => [id, record.values[id]]));
const shown = (snapshot) => {
  const record = snapshot.exists ? snapshot.data() || {} : {};
  return { values: cleanValues(record), revision: Number(record.revision) || 0 };
};
const teaches = (classSnapshot, email) => classSnapshot.exists && lower(classSnapshot.data()?.teacherOfRecord) === email;
const changeId = (revision) => String(revision).padStart(6, '0');

/** The one record a save, an undo or the record of changes is about. */
const target = (db, { level, classId, email }) => {
  if (level === 'teacher') return { level, classId: null, classRef: null, ref: db.collection(TEACHER_TEACHING_SETTINGS).doc(email) };
  if (level !== 'class') fail('invalid-argument', 'Choose one class, or all your classes.');
  const id = documentId(classId);
  if (!id) fail('invalid-argument', 'Choose a class.');
  return { level, classId: id, classRef: db.collection('classes').doc(id), ref: db.collection(CLASS_TEACHING_SETTINGS).doc(id) };
};
const checkClass = (at, snapshot, email, { changing = true } = {}) => {
  if (!at.classRef) return;
  // The same words for a class that is not there: whether it exists is not this caller's to learn.
  if (!teaches(snapshot, email)) fail('permission-denied', "Only this class's teacher can see or change how its lessons start.");
  if (changing && snapshot.data()?.status === 'archived') fail('failed-precondition', 'That class is archived. Its settings can no longer be changed.');
};

/** The caller's own choices, and those of the classes asked about that they teach. Any other class is left out. */
export async function openTeachingSettings(db, { classIds = [], teacher = {} } = {}) {
  const email = callerEmail(teacher);
  const asked = [...new Set((Array.isArray(classIds) ? classIds : []).map(documentId).filter(Boolean))];
  if (asked.length > TEACHING_SETTINGS_CLASS_LIMIT) fail('invalid-argument', 'Ask about fewer classes at once.');
  const [own, classes] = await Promise.all([
    db.collection(TEACHER_TEACHING_SETTINGS).doc(email).get(),
    Promise.all(asked.map((id) => db.collection('classes').doc(id).get())),
  ]);
  const mine = asked.filter((id, index) => teaches(classes[index], email));
  const records = await Promise.all(mine.map((id) => db.collection(CLASS_TEACHING_SETTINGS).doc(id).get()));
  return { teacher: shown(own), classes: Object.fromEntries(mine.map((id, index) => [id, shown(records[index])])) };
}

/** The last changes to one class, or to "all my classes", the newest first. */
export async function listTeachingSettingsChanges(db, { level, classId, teacher = {} } = {}) {
  const email = callerEmail(teacher);
  const at = target(db, { level, classId, email });
  if (at.classRef) checkClass(at, await at.classRef.get(), email, { changing: false });
  const snapshot = await at.ref.collection(TEACHING_SETTINGS_CHANGES).orderBy('revision', 'desc').limit(CHANGES_SHOWN).get();
  return {
    changes: snapshot.docs.map((entry) => {
      const data = entry.data() || {};
      return {
        changeId: entry.id,
        at: data.at || null,
        // Whose change it was, without another teacher's address: a class can change hands.
        byYou: lower(data.byEmail) === email,
        how: data.how || 'byHand',
        changes: (Array.isArray(data.changes) ? data.changes : []).filter((change) => teachingSetting(change?.id)).map(({ id, from, to }) => ({ id, from: from ?? null, to: to ?? null })),
        undoes: data.undoes || null,
        undoneBy: data.undoneBy || null,
      };
    }),
  };
}

/**
 * Whether a class names another district than the request's. One that names none, or a request whose district
 * cannot be told here, is not another's: the save itself is what refuses such a request (its own stamp).
 */
const classOfAnotherDistrict = (classSnapshot) => {
  const named = storedDistrictOf(classSnapshot);
  if (named === undefined) return false;
  try {
    return named !== requestDistrict();
  } catch {
    return false;
  }
};
const nameOf = (data) => String(data?.name || data?.period || '').trim() || 'One of your classes';
/**
 * Why these values cannot be stored: the levels are judged together, never the
 * one save alone. Values for all classes are tried on each of the teacher's.
 */
const refusal = async (db, transaction, { at, email, classSnapshot, own, before, next }) => {
  if (at.level === 'class') {
    const teacher = shown(own).values;
    return teachingSettingsProblem({ class: next, teacher }, { class: before, teacher }, nameOf(classSnapshot.data()));
  }
  const problem = teachingSettingsProblem({ teacher: next }, { teacher: before });
  if (problem) return problem;
  // The teacher's own classes in the request's district: a class that names another district is not judged here.
  const mine = (await transaction.get(db.collection('classes').where('teacherOfRecord', '==', email))).docs
    .filter((entry) => entry.data()?.status !== 'archived' && !classOfAnotherDistrict(entry));
  const records = await Promise.all(mine.map((entry) => transaction.get(db.collection(CLASS_TEACHING_SETTINGS).doc(entry.id))));
  return classLeftWithoutSections({ classes: mine.map((entry, index) => ({ name: nameOf(entry.data()), values: shown(records[index]).values })), teacher: next, teacherBefore: before });
};

/** Write the new values and their line in the record. `null` takes a choice away. */
const write = (transaction, { at, email, stored: held, changes, nowMs, undoes = null, how = 'byHand' }) => {
  const record = held.exists ? held.data() || {} : {};
  const values = cleanValues(record);
  changes.forEach(({ id, to }) => { if (to === null) delete values[id]; else values[id] = to; });
  const revision = (Number(record.revision) || 0) + 1;
  const when = new Date(nowMs).toISOString();
  const stamp = districtStamper();
  transaction.set(at.ref, stamp(at.ref, {
    schemaVersion: 1,
    ...(at.level === 'class' ? { classId: at.classId } : { teacherEmail: email }),
    values,
    revision,
    updatedAt: when,
    updatedByEmail: email,
  }, { stored: held }));
  const lineRef = at.ref.collection(TEACHING_SETTINGS_CHANGES).doc(changeId(revision));
  transaction.set(lineRef, stamp(lineRef, {
    schemaVersion: 1, level: at.level, classId: at.classId, revision, at: when, byEmail: email, how, changes, undoes, undoneBy: null,
  }));
  return { values, revision, changeId: lineRef.id };
};

/** What a save may name: settings of the list, each with a value it allows, or null for the level above. */
const checkValues = (values) => {
  if (!isObject(values) || !Object.keys(values).length) fail('invalid-argument', 'Nothing was changed.');
  for (const [id, value] of Object.entries(values)) {
    const entry = teachingSetting(id);
    if (!entry) fail('invalid-argument', 'That is not a setting.');
    if (value !== null && !teachingSettingAllows(id, value)) fail('invalid-argument', `${entry.name}: choose ${teachingSettingAllowedWords(id)}.`);
  }
};
const checkRevision = (baseRevision) => {
  if (!Number.isInteger(baseRevision) || baseRevision < 0) fail('invalid-argument', 'Open the page again, then save.');
};

const CHANGED_SINCE = 'These settings were changed somewhere else after you opened them. Nothing was saved. Here they are now.';
/** What a save would change in one record, or a refusal: someone saved in between, or the values do not go together. */
const judged = async (db, transaction, { at, email, classSnapshot, own, stored, values, baseRevision }) => {
  const before = shown(stored);
  if (before.revision !== baseRevision) fail('aborted', CHANGED_SINCE);
  const changes = TEACHING_SETTINGS_LIST.filter(({ id }) => Object.hasOwn(values, id))
    .map(({ id }) => ({ id, from: before.values[id] ?? null, to: values[id] }))
    .filter(({ from, to }) => from !== to);
  if (!changes.length) return { before, changes };
  const next = { ...before.values };
  changes.forEach(({ id, to }) => { if (to === null) delete next[id]; else next[id] = to; });
  const problem = await refusal(db, transaction, { at, email, classSnapshot, own, before: before.values, next });
  if (problem) fail('failed-precondition', problem);
  return { before, changes };
};

/**
 * Save. `values` is { setting id: value, or null to go back to the level
 * above }. `baseRevision` is the revision the teacher was looking at.
 */
export async function saveTeachingSettings(db, { level, classId, values, baseRevision, teacher = {}, nowMs = Date.now() } = {}) {
  const email = callerEmail(teacher);
  const at = target(db, { level, classId, email });
  checkValues(values);
  checkRevision(baseRevision);
  return db.runTransaction(async (transaction) => {
    // Whose class it is first: a caller who is refused has had nothing else read.
    const classSnapshot = at.classRef && await transaction.get(at.classRef);
    checkClass(at, classSnapshot, email);
    const [stored, own] = await Promise.all([
      transaction.get(at.ref),
      at.level === 'class' ? transaction.get(db.collection(TEACHER_TEACHING_SETTINGS).doc(email)) : null,
    ]);
    const { before, changes } = await judged(db, transaction, { at, email, classSnapshot, own, stored, values, baseRevision });
    if (!changes.length) return { outcome: 'unchanged', ...before };
    return { outcome: 'saved', ...write(transaction, { at, email, stored, changes, nowMs }) };
  });
}

/**
 * Save what the built-in AI proposed and the teacher then chose to make (step
 * 6). `targets` is [{ classId, baseRevision }]: classes, or one with no class
 * for "all my classes". The same check as a save by hand, class by class, in
 * one transaction: every class changes, or none does. A setting about a
 * student's plan is refused, whoever asks. Each class has its own line in the
 * record, marked `withAi`, and is undone like any other.
 */
export async function saveProposedTeachingSettings(db, { targets, values, teacherRevision, teacher = {}, nowMs = Date.now() } = {}) {
  const email = callerEmail(teacher);
  checkValues(values);
  checkRevision(teacherRevision);
  if (Object.keys(values).some((id) => !aiMayPropose(teachingSetting(id)))) fail('invalid-argument', 'That setting can only be changed by hand.');
  const asked = Array.isArray(targets) ? targets : [];
  if (!asked.length || asked.length > TEACHING_SETTINGS_CLASS_LIMIT || !asked.every(isObject)) fail('invalid-argument', 'Choose one class, or all your classes.');
  const places = asked.map(({ classId, baseRevision }) => {
    checkRevision(baseRevision);
    return { baseRevision, at: target(db, { level: classId === null ? 'teacher' : 'class', classId, email }) };
  });
  // One class twice, or "all my classes" beside a class: two answers for one lesson.
  if (new Set(places.map(({ at }) => at.classId)).size !== places.length || (places.length > 1 && places.some(({ at }) => !at.classId))) fail('invalid-argument', 'Choose one class, or all your classes.');
  return db.runTransaction(async (transaction) => {
    const classes = await Promise.all(places.map(({ at }) => at.classRef && transaction.get(at.classRef)));
    places.forEach(({ at }, index) => checkClass(at, classes[index], email));
    const own = await transaction.get(db.collection(TEACHER_TEACHING_SETTINGS).doc(email));
    // A class's "Now" also comes from the teacher's choice for all classes: that must be the one they saw.
    if (shown(own).revision !== teacherRevision) fail('aborted', CHANGED_SINCE);
    const records = await Promise.all(places.map(({ at }) => (at.classRef ? transaction.get(at.ref) : own)));
    const ready = [];
    for (const [index, { at, baseRevision }] of places.entries()) {
      // eslint-disable-next-line no-await-in-loop
      ready.push({ at, stored: records[index], ...await judged(db, transaction, { at, email, classSnapshot: classes[index], own, stored: records[index], values, baseRevision }) });
    }
    const changing = ready.filter(({ changes }) => changes.length);
    if (!changing.length) return { outcome: 'unchanged', saved: [] };
    return { outcome: 'saved', saved: changing.map(({ at, stored, changes }) => ({ classId: at.classId, ...write(transaction, { at, email, stored, changes, nowMs, how: 'withAi' }) })) };
  });
}

/** Put one change's old values back, as a new change. If any of them was changed again since, nothing happens. */
export async function undoTeachingSettings(db, { level, classId, changeId: asked, teacher = {}, nowMs = Date.now() } = {}) {
  const email = callerEmail(teacher);
  const at = target(db, { level, classId, email });
  const id = documentId(asked);
  if (!id) fail('invalid-argument', 'Choose the change to undo.');
  const lineRef = at.ref.collection(TEACHING_SETTINGS_CHANGES).doc(id);
  return db.runTransaction(async (transaction) => {
    const classSnapshot = at.classRef && await transaction.get(at.classRef);
    checkClass(at, classSnapshot, email);
    const [stored, line, own] = await Promise.all([
      transaction.get(at.ref),
      transaction.get(lineRef),
      at.level === 'class' ? transaction.get(db.collection(TEACHER_TEACHING_SETTINGS).doc(email)) : null,
    ]);
    if (!line.exists) fail('not-found', 'That change was not found.');
    const change = line.data() || {};
    if (change.undoneBy) fail('failed-precondition', 'That change was already undone.');
    const now = shown(stored).values;
    const lines = (Array.isArray(change.changes) ? change.changes : []).filter((entry) => teachingSetting(entry?.id));
    if (!lines.length || lines.some((entry) => (now[entry.id] ?? null) !== (entry.to ?? null))) {
      fail('failed-precondition', 'This was changed again since, so it was not undone. Nothing changed.');
    }
    // A value the list no longer allows cannot come back: that setting goes to the level above.
    const changes = lines.map(({ id: setting, from, to }) => ({ id: setting, from: to ?? null, to: from !== null && teachingSettingAllows(setting, from) ? from : null }));
    const next = { ...now };
    changes.forEach(({ id: setting, to }) => { if (to === null) delete next[setting]; else next[setting] = to; });
    const problem = await refusal(db, transaction, { at, email, classSnapshot, own, before: now, next });
    if (problem) fail('failed-precondition', `${problem} Nothing was undone.`);
    const saved = write(transaction, { at, email, stored, changes, nowMs, undoes: id });
    transaction.update(lineRef, { undoneBy: saved.changeId });
    return { outcome: 'undone', ...saved };
  });
}
