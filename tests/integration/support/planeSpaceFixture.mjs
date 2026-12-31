/*
 * One stored assignment with a Build it and a Turn the planes question, for
 * the Plane Space emulator suites (planeSpaceServerGrading.test.mjs with the
 * switch on, planeSpaceServerHeldWhileOff.test.mjs with it off). Made-up
 * content; the class id is the harness's own.
 */
export const PLANE_SPACE_ASSIGNMENT_ID = 'canonpersist-plane-space';
// As a stored question holds them: named, because Firestore holds no list inside a list.
export const BUILD_START = Object.freeze({ A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] });
export const TURN_SYSTEM = Object.freeze({ A: [2, 3, -1, 9], B: [3, -2, 2, -3], C: [1, 4, 3, 6] });

export const planeSpaceAssignment = (classId) => ({
  title: 'Plane Space on the emulator',
  assignedClassIds: [classId],
  releaseAt: new Date(Date.now() - 86_400_000).toISOString(),
  dueAt: new Date(Date.now() + 86_400_000).toISOString(),
  lateDueAt: new Date(Date.now() + 172_800_000).toISOString(),
  schemaVersion: 5,
  sections: [{
    id: 'canonpersist-plane-space-classwork',
    role: 'classwork',
    title: 'Classwork',
    questions: [
      { questionId: 'canonpersist-planes-build', id: 'canonpersist-planes-build', type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'onePoint', activityRole: 'classwork', prompt: 'Tilt the planes until all three meet in exactly one point.', startPlanes: { A: [...BUILD_START.A], B: [...BUILD_START.B], C: [...BUILD_START.C] } },
      { questionId: 'canonpersist-planes-turn', id: 'canonpersist-planes-turn', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', activityRole: 'classwork', prompt: 'Turn the planes until x, y and z each stand alone.', system: { A: [...TURN_SYSTEM.A], B: [...TURN_SYSTEM.B], C: [...TURN_SYSTEM.C] } },
    ],
  }],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
});
