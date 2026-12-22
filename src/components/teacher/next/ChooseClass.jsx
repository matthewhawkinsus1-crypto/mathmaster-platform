/*
 * A SCREEN FOR ONE CLASS, WITH "ALL CLASSES" CHOSEN (a visitor's first clicks:
 * Class grid and Attendance opened blank, with a sentence sending them to the
 * top bar, while Points & passes had the class buttons on the page).
 *
 * The teacher's classes as buttons, in the top bar's order. Pressing one
 * chooses it in the top bar too, so there is one chosen class.
 */
import { classChoice, orderClassesForChooser } from '../../../platform/teacher/nextView/teacherPlaces.js';

export default function ChooseClass({ classes = [], onSelectClass, children }) {
  const ordered = orderClassesForChooser(classes);
  const all = [...ordered.classes, ...ordered.testClasses];
  return (
    <>
      {/* A read of the classes that failed arrives as none, so this does not say that none exist. */}
      <p className="tn-empty">{all.length ? children : 'No classes to show. If you should have one, reload this page. If it is still not here, ask your administrator.'}</p>
      {all.length > 0 && (
        <div className="tw-row" role="group" aria-label="Choose a class">
          {all.map((entry) => (
            <button key={entry.classId} type="button" className="tw-chip" onClick={() => onSelectClass(classChoice(entry))}>
              {entry.name || entry.period}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
