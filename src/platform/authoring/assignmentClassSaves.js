/*
 * A LESSON'S CLASSES, SAVED IN STEPS WHEN ONE SAVE CANNOT CARRY THEM.
 *
 * One save from a browser names a limited number of classes on a lesson: the
 * security rules look each one up, and a request has a fixed number of
 * lookups. A lesson with no class takes MOST_CLASSES_IN_ONE_SAVE at once; a
 * lesson that has some takes MOST_CLASSES_ADDED_IN_ONE_SAVE more at a time.
 * A teacher with more sections than that in one course and level used to
 * need nothing special, so the app must not start refusing them: it saves the
 * first step with everything else in it, then adds the rest a step at a time.
 *
 * Within the limit there is one step, the list as asked, and the save is
 * exactly what it was. Removing a class never needs a step of its own.
 *
 * WHOSE LESSON IT IS goes by its first class (firestore.rules), and only that
 * class's teacher may change which classes a lesson has. So a teacher who
 * takes their own first class off a lesson they share, and adds more than one
 * save carries, must still be its first class's teacher at every step: each
 * step but the last keeps the lesson's stored first class in first place, and
 * the last step, which is the list as asked, takes it off. Without that the
 * first step would hand the lesson to the colleague, every later step would be
 * refused, and so would any try to add the classes again.
 */
export const MOST_CLASSES_IN_ONE_SAVE = 6;
export const MOST_CLASSES_ADDED_IN_ONE_SAVE = 5;

/*
 * A PUBLISH WRITES EVERY VERSION OF A LESSON IN ONE COMMIT (Standard, Honors,
 * each course), and the rules count the lookups of the whole commit as well as
 * of each lesson in it. So the first commit of a publish cannot give every
 * version its six classes once there are several versions: what it can carry
 * is shared between them, and the classes left over go in the later steps a
 * lesson already has.
 *
 * WHAT ONE COMMIT CARRIES. The rules allow 20 lookups in one commit. Counted
 * here at the most the rules can ask: one for each class named, one for each
 * version, and one more for a version with a modeling lab, whose criteria are
 * written in the same commit. The app cannot know which rules are live, so it
 * keeps to that count everywhere, with two in hand: 18.
 * tests/rules/publishFirstCommitFits.test.mjs sends the commits planned here,
 * and every later step, to both rules files.
 */
export const LOOKUPS_ONE_COMMIT_CARRIES = 18;

/**
 * How many classes each version of a lesson names in the first commit of a
 * publish. `versions` are `{ classCount, hasLab }` in the order they are
 * written. Each gets its share in turn, one class at a time, up to
 * MOST_CLASSES_IN_ONE_SAVE and to what it asked for; a version that asked for
 * any always gets one, since a lesson's first class says whose lesson it is.
 * One version, or several that fit together, get what a single save gives:
 * nothing changes for them.
 */
export const publishFirstRooms = (versions) => {
  const list = (Array.isArray(versions) ? versions : []).map((version) => ({
    wanted: Math.min(MOST_CLASSES_IN_ONE_SAVE, Math.max(0, Math.floor(Number(version?.classCount) || 0))),
    hasLab: Boolean(version?.hasLab),
  }));
  const rooms = list.map((version) => Math.min(1, version.wanted));
  let left = LOOKUPS_ONE_COMMIT_CARRIES - list.length - list.filter((version) => version.hasLab).length - rooms.reduce((sum, room) => sum + room, 0);
  for (let gave = true; gave && left > 0;) {
    gave = false;
    for (let at = 0; at < list.length && left > 0; at += 1) {
      if (rooms[at] >= list[at].wanted) continue;
      rooms[at] += 1;
      left -= 1;
      gave = true;
    }
  }
  return rooms;
};

const cleanIds = (ids) => [...new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string' && id))];

/**
 * The class lists to write, in order. Each is the lesson's whole class list
 * after that write; the last is `nextClassIds` itself. One entry when one
 * save can carry the change.
 */
export const classSaveSteps = ({ storedClassIds, nextClassIds, firstRoom = MOST_CLASSES_IN_ONE_SAVE }) => {
  const stored = cleanIds(storedClassIds);
  const next = cleanIds(nextClassIds);
  const added = next.filter((id) => !stored.includes(id));
  // `firstRoom`: what the first save of a NEW lesson may name when it shares its commit with other versions
  // (publishFirstRooms). Never more than one save carries; anything that is not a count of one or more is no share.
  const share = Math.floor(Number(firstRoom));
  let room = stored.length ? MOST_CLASSES_ADDED_IN_ONE_SAVE : (share >= 1 ? Math.min(MOST_CLASSES_IN_ONE_SAVE, share) : MOST_CLASSES_IN_ONE_SAVE);
  if (added.length <= room) return [Array.isArray(nextClassIds) ? nextClassIds : next];
  const steps = [];
  const saved = new Set(next.filter((id) => stored.includes(id)));
  // The stored first class, when the change takes it off: held in first place until the last step.
  const held = stored.length && !next.includes(stored[0]) ? [stored[0]] : [];
  for (let at = 0; at < added.length; at += room, room = MOST_CLASSES_ADDED_IN_ONE_SAVE) {
    added.slice(at, at + room).forEach((id) => saved.add(id));
    const last = at + room >= added.length;
    steps.push(last ? next : [...held, ...next.filter((id) => saved.has(id))]);
  }
  return steps;
};

/** The periods of a class list, in the order the app stores them (each once, as the class records give them). */
export const periodsOfClassIds = (classIds, classes) => [...new Set((Array.isArray(classes) ? classes : [])
  .filter((entry) => classIds.includes(entry?.classId) && entry?.status !== 'archived')
  .map((entry) => entry.period)
  .filter(Boolean))];

/**
 * Run the steps after the first. `write(classIds)` saves one step. Stops at
 * the first step that is refused, and says what was saved and what was not:
 *   { savedClassIds, notSavedClassIds, error }   (error null when every step was saved)
 * A save that stopped also says which classes the teacher took off are still on
 * the lesson (`stillOnClassIds`): the first class is held until the last step.
 */
export const saveLaterClassSteps = async ({ steps, write }) => {
  let savedClassIds = steps[0] || [];
  for (const step of steps.slice(1)) {
    try {
      // One after another on purpose: each step is judged against what the one before saved.
      // eslint-disable-next-line no-await-in-loop
      await write(step);
    } catch (error) {
      const whole = steps.at(-1);
      return {
        savedClassIds,
        notSavedClassIds: whole.filter((id) => !savedClassIds.includes(id)),
        stillOnClassIds: savedClassIds.filter((id) => !whole.includes(id)),
        error,
      };
    }
    savedClassIds = step;
  }
  return { savedClassIds, notSavedClassIds: [], error: null };
};

/** The button that finishes a save that stopped (the owner's yes to Q408). */
export const TRY_THE_REST_AGAIN = 'Try the rest again';

/** Said when a try finds the lesson's classes are no longer what this save last wrote. */
export const CLASSES_CHANGED_MEANWHILE = 'This lesson’s classes were changed while the question was open, so nothing more was saved.';

/**
 * The later steps, and when one is refused the teacher is asked (`ask(outcome)`, answering true to try again).
 * A try writes only the steps that were not saved, from the first of them, with the same `write`: so it is the
 * same lesson, and the rules judge each step as they did. Asked after every refusal; "not now", or no way to
 * ask, gives the stopped save's outcome exactly as saveLaterClassSteps does.
 * Before each try the lesson's stored class list is read again; changed, or unreadable, and nothing is written.
 */
export const saveLaterClassStepsOrAsk = async ({ steps, write, ask, readStored }) => {
  let outcome = await saveLaterClassSteps({ steps, write });
  while (outcome.error && typeof ask === 'function') {
    // eslint-disable-next-line no-await-in-loop
    if (!(await ask(outcome))) break;
    // The question can stand open for minutes, and each step is the lesson's WHOLE class list: written after a
    // colleague changed the list, it would undo their change. So the lesson is read again (`readStored`), and
    // unless it holds exactly what the last saved step wrote, nothing more is written.
    if (typeof readStored === 'function') {
      let stored;
      // eslint-disable-next-line no-await-in-loop
      try { stored = await readStored(); } catch { break; }
      const now = Array.isArray(stored) ? stored : [];
      const wrote = outcome.savedClassIds;
      if (!Array.isArray(stored) || now.length !== wrote.length || now.some((id, index) => id !== wrote[index])) {
        const whole = steps.at(-1);
        const notSavedClassIds = whole.filter((id) => !now.includes(id));
        // The lesson already holds every class asked for and no other (a colleague or a second tab added the
        // rest, or the last step was saved and only its reply was lost): the save is finished, with nothing to say.
        if (!notSavedClassIds.length && new Set(now).size === new Set(whole).size) {
          return { savedClassIds: now, notSavedClassIds: [], error: null };
        }
        return {
          savedClassIds: now,
          notSavedClassIds,
          // Only a class this save was holding: one a colleague put on is theirs, not one to take off.
          stillOnClassIds: (outcome.stillOnClassIds || []).filter((id) => now.includes(id)),
          error: new Error(CLASSES_CHANGED_MEANWHILE),
        };
      }
    }
    // The steps from the last one saved: saveLaterClassSteps takes the first as saved and writes the rest.
    // eslint-disable-next-line no-await-in-loop
    outcome = await saveLaterClassSteps({ steps: steps.slice(Math.max(steps.indexOf(outcome.savedClassIds), 0)), write });
  }
  return outcome;
};

/** Words for the teacher when some classes were not saved. */
export const classesNotSavedMessage = ({ notSavedClassIds, savedClassIds, stillOnClassIds, classes, error }) => {
  const nameOf = (classId) => {
    const entry = (Array.isArray(classes) ? classes : []).find((item) => item?.classId === classId);
    return entry?.name || entry?.period || classId;
  };
  // Both lists by name: the classes that have it can already open it.
  const has = savedClassIds.length ? `These classes have it now: ${savedClassIds.map(nameOf).join(', ')}.` : 'No class has it yet.';
  // A class the teacher took off that is still on the lesson: said, or the removal reads as done.
  const stillOn = (Array.isArray(stillOnClassIds) ? stillOnClassIds : []).map(nameOf);
  const still = !stillOn.length ? ''
    : stillOn.length === 1 ? ` ${stillOn[0]} is still on it. Open Dates & Classes and take it off again.`
      : ` ${stillOn.slice(0, -1).join(', ')} and ${stillOn.at(-1)} are still on it. Open Dates & Classes and take them off again.`;
  const one = notSavedClassIds.length === 1;
  const why = error?.message ? `\n(${error.message})` : '';
  // No class is missing (one is still to come off, or a colleague's class is on it too): nothing to add again,
  // so nothing is said about adding, which would make a second lesson.
  if (!notSavedClassIds.length) return `${has}${still}${why}`;
  // Adding them again there makes a second lesson for them; the teacher is told before they find two.
  return `${has}${still} These do NOT have it: ${notSavedClassIds.map(nameOf).join(', ')}. Open Dates & Classes on this assignment and add ${one ? 'that class' : 'those classes'} again. MathMaster will make a separate copy of this lesson for ${one ? 'it' : 'them'}.${why}`;
};

/**
 * The question put to the teacher when a save stopped and can be tried again. It never sends them to add the
 * classes again, which makes a second lesson (classesNotSavedMessage says that, for a teacher who says not now).
 */
export const classesNotSavedQuestion = ({ notSavedClassIds, savedClassIds, stillOnClassIds, classes, error }) => {
  const nameOf = (classId) => {
    const entry = (Array.isArray(classes) ? classes : []).find((item) => item?.classId === classId);
    return entry?.name || entry?.period || classId;
  };
  const has = savedClassIds.length ? `These classes have it now: ${savedClassIds.map(nameOf).join(', ')}.` : 'No class has it yet.';
  const stillOn = (Array.isArray(stillOnClassIds) ? stillOnClassIds : []).map(nameOf);
  const still = !stillOn.length ? ''
    : stillOn.length === 1 ? ` ${stillOn[0]} is still on it and comes off when the rest is saved.`
      : ` ${stillOn.slice(0, -1).join(', ')} and ${stillOn.at(-1)} are still on it and come off when the rest is saved.`;
  const not = `${notSavedClassIds.length === 1 ? 'This one does' : 'These do'} NOT have it yet: ${notSavedClassIds.map(nameOf).join(', ')}.`;
  return `${has}${still} ${not} Try the rest again? It finishes this same lesson; no copy is made.${error?.message ? `\n(${error.message})` : ''}`;
};
