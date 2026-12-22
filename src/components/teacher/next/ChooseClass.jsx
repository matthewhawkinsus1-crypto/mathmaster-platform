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
      <p className="tn-empty">{all.length ? children : 'No class of yours to show yet. If this stays, ask your administrator to give you a class.'}</p>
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
