/*
 * THE LESSON AS A CLASS WAS GIVEN IT, for the server and a teacher's screens:
 * classRules.mjs, asked with the one reader of the rules on a lesson. With
 * CLASS_RULES off, or today's rules, it answers the same object it was given.
 */
import { withRulesLaidUnder } from './classRules.mjs';
import { TODAY_RULES, lessonRulesFor } from './lessonRules.mjs';
import { classRulesOn } from './teachingSettingsSwitch.mjs';

export const withClassRules = (assignment, classId) => {
  if (!assignment || !classId || !classRulesOn()) return assignment;
  const rules = lessonRulesFor(assignment, classId);
  return rules === TODAY_RULES ? assignment : withRulesLaidUnder(assignment, rules);
};

/** The same, put on the caller's own copy in memory of a lesson just read. Never stored. */
export const layClassRules = (assignment, classId) => { Object.assign(assignment, withClassRules(assignment, classId)); };
