// CONNECTORS: one slot per kind of outside system, many implementations.
//
// Core code asks for a slot ("this district's gradebook"), never a vendor.
// The district's profile (districtProfile.mjs) names which implementation
// fills each slot; this file holds the slots' contracts, the registry, and
// the lookup that joins the two.
//
//   CONNECTOR_SLOTS            each slot's contract: its version, the
//                              capability flags an implementation must
//                              declare, the operations it must provide (with
//                              what each answers when the district has no
//                              such system), and which capability each
//                              optional feature rides on
//   createConnectorRegistry()  register(connector), get(slot, id),
//                              forDistrict(slot, profile)
//   'none'                     registered for every slot by the registry
//                              itself: valid, supports no feature, so every
//                              screen that needs the slot is hidden
//
// EVERYTHING HERE FAILS CLOSED. An unknown slot, an implementation nobody
// registered, an implementation that does not meet its slot's contract, a
// second registration of the same id: each throws. Nothing falls back to
// another vendor, because "the gradebook connector was misspelt, so grades
// went to the default one" is the failure this exists to prevent.
//
// The implementations that exist today are registered in
// districtConnectorCatalog.mjs. This file knows no vendor.
//
// Pure and shared (Cloud Functions and the browser). No Firestore, no React.

import {
  DISTRICT_FEATURES, DISTRICT_SLOTS, NO_CONNECTOR, districtConnectorId, resolveDistrictProfile,
} from './districtProfile.mjs';

export class ConnectorError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConnectorError';
  }
}
const refuse = (message) => { throw new ConnectorError(message); };

const flag = Object.freeze({ type: 'boolean', none: false });
// How MathMaster reaches an outside system. A closed list: a connector that
// invents a word here is refused, so core code can rely on the four.
export const CONNECTOR_TRANSPORTS = Object.freeze(['browser-extension', 'api', 'file', 'none']);
const transport = Object.freeze({ type: 'string', none: 'none', oneOf: CONNECTOR_TRANSPORTS });

/**
 * THE SLOT CONTRACTS.
 *
 *   version       the contract's version. It goes up when a capability or
 *                 an operation is added, removed or changes meaning, so a
 *                 document (or one day a partner) can say which contract a
 *                 connector was written for.
 *   capabilities  what core code may ask an implementation about itself
 *                 before using it. Every implementation declares every one.
 *   operations    what core code may call. `none` is the operation for a
 *                 district with no such system: always a safe, empty answer
 *                 (nothing to send, no codes, no module), never a throw, so a
 *                 scheduled job that meets a district without the system
 *                 does nothing rather than failing.
 *   needs         feature switch -> the capability it rides on. A
 *                 connector may list a feature in `supports` only if it
 *                 declares that capability true: "students see their
 *                 gradebook average" cannot be claimed by a connector that
 *                 reads nothing back. Every feature that depends on a slot
 *                 is listed in that slot's `needs` (registration refuses a
 *                 feature the slot has not tied to a capability).
 *   also          further implementations the profile's section turns on
 *                 beside the one it names (identity: student ID + PIN).
 *   sectionProblems  rules about a district's section of the profile that
 *                 hold whichever connector fills the slot (rostering: only a
 *                 connector that can apply changes may be asked to).
 *
 * KEEP A CONTRACT TO WHAT EVERY IMPLEMENTATION CAN ANSWER IN THE SAME SHAPE.
 * The gradebook contract once held "what this district's gradebook accepts",
 * whose answer was one vendor's own list; the second gradebook connector
 * showed it was not common, and it went back into that vendor's code
 * (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 2).
 */
export const CONNECTOR_SLOTS = Object.freeze({
  identity: Object.freeze({
    version: 1,
    capabilities: Object.freeze({
      // The person proves who they are to an outside provider, in a browser.
      externalProvider: flag,
      // The provider gives MathMaster a verified email address.
      verifiedEmail: flag,
      // Staff can sign in with it (not only students).
      staffSignIn: flag,
    }),
    operations: Object.freeze({
      /** How a person signs in: { id, label, callable } or null. */
      signInMethod: Object.freeze({ none: () => null }),
    }),
    also: (section) => (section.pinSignInEnabled ? ['id-pin'] : []),
  }),
  rostering: Object.freeze({
    // 2 (2026-12-10): the contract in the rostering standard's own terms
    // (OneRoster). readRoster and canApply added. A connector does one job:
    // read its source and hand back a roster snapshot (rosterContract.mjs).
    // The comparison with MathMaster's records is core's, the same for every
    // connector (rosterReport.mjs).
    version: 2,
    capabilities: Object.freeze({
      // Classes and enrolments arrive from an outside system on a schedule,
      // with nobody pressing a button.
      automaticSync: flag,
      // Records carry the outside system's own ids (OneRoster sourcedId).
      externalIds: flag,
      // What it reports can be turned into changes to MathMaster's records.
      // False: it reports only.
      canApply: flag,
    }),
    operations: Object.freeze({
      /**
       * Who keeps the roster, (section) -> 'manual' (people, in MathMaster's
       * own screens), 'sync' (an outside system, whose changes are applied)
       * or 'none'.
       */
      rosterAuthority: Object.freeze({ none: () => 'none' }),
      /**
       * The roster as the outside source states it: (input, section) ->
       * { snapshot, problems }, the snapshot in the standard's terms
       * (rosterContract.mjs buildRosterSnapshot). Null when there is no
       * outside source to read. May answer with a promise: a connector that
       * calls a web service does.
       */
      readRoster: Object.freeze({ none: () => null }),
    }),
    /** What is wrong with a district's rostering section whatever connector fills the slot, as sentences. */
    sectionProblems: (section, connector) => {
      const problems = [];
      if (section.mode === 'apply' && connector.capabilities.canApply !== true) {
        problems.push(`rostering.mode is "apply", but the rostering connector "${connector.id}" can only report what would change.`);
      }
      // Our own label for whoever issued the roster's ids (outsideIds.mjs); left out, the connector's id.
      if ('system' in section && section.system !== '' && !(typeof section.system === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.system) && section.system.length <= 40)) {
        problems.push('rostering.system must be one of our own labels: lowercase letters, digits and hyphens, at most 40 characters.');
      }
      return problems;
    },
  }),
  gradebook: Object.freeze({
    // 2 (2026-12-10): gradeFiles and gradeFile added; defaultCapabilities
    // removed (it was one vendor's); features tied to capabilities; transport
    // a closed list.
    version: 2,
    capabilities: Object.freeze({
      // MathMaster makes grade files in the form this gradebook takes, for a
      // person to carry.
      gradeFiles: flag,
      // MathMaster ITSELF writes its grades into the gradebook (not a person
      // with a file).
      gradePassback: flag,
      // The gradebook's own averages are read back for students and teachers.
      gradeReadback: flag,
      // Posted attendance is read from it.
      attendanceRead: flag,
      // It can email a student's family (failing-grade notices).
      familyEmail: flag,
      // How MathMaster reaches it: one of CONNECTOR_TRANSPORTS.
      transport,
    }),
    operations: Object.freeze({
      /**
       * One file of final grades: (rows, section) -> { text, extension,
       * mediaType }. A row is { sisStudentId, grade }: the district's student
       * number and a whole number from 0 to 100. Null with none.
       */
      gradeFile: Object.freeze({ none: () => null }),
      /** The district's attendance code table, code -> { kind, label }; {} with none. */
      attendanceCodes: Object.freeze({ none: () => Object.freeze({}) }),
      /** The implementation's own modules, for the code written for that vendor; null with none. */
      load: Object.freeze({ none: async () => null }),
    }),
    needs: Object.freeze({
      gradebookSync: 'gradePassback',
      studentGradebookView: 'gradeReadback',
      attendanceMirror: 'attendanceRead',
      failureNotices: 'familyEmail',
    }),
  }),
  messaging: Object.freeze({
    version: 1,
    capabilities: Object.freeze({
      // A message to a student's family can be sent through it.
      familyMessages: flag,
      // MathMaster sees whether a message went out.
      deliveryConfirmation: flag,
      transport,
    }),
    operations: Object.freeze({
      load: Object.freeze({ none: async () => null }),
    }),
    needs: Object.freeze({ familyMessaging: 'familyMessages' }),
  }),
  lms: Object.freeze({
    version: 1,
    capabilities: Object.freeze({
      // An assignment is published into the LMS as a link back to MathMaster.
      assignmentPublish: flag,
      // A grade is written to the LMS's own grade column.
      gradePassback: flag,
      // Students are matched to the LMS's class list.
      rosterLink: flag,
      // Each teacher authorizes their own account (not one district key).
      perTeacherAuthorization: flag,
    }),
    operations: Object.freeze({
      /** Where a student's launch comes from: { launchParam } or null. */
      launch: Object.freeze({ none: () => null }),
    }),
    // Publishing to and syncing with the district's LMS rides on being able
    // to publish an assignment into it: an LMS that cannot is not one a
    // district can turn the switch on for.
    needs: Object.freeze({ lmsSync: 'assignmentPublish' }),
  }),
  lockdown: Object.freeze({
    version: 1,
    capabilities: Object.freeze({
      // An outside tool holds the device (kiosk app, locked browser).
      deviceLock: flag,
    }),
    operations: Object.freeze({
      /** What a secure test must check before it opens; null with none. */
      requirement: Object.freeze({ none: () => null }),
    }),
  }),
});

const slotContract = (slot) => {
  const contract = CONNECTOR_SLOTS[slot];
  if (!contract || !DISTRICT_SLOTS[slot]) refuse(`Unknown connector slot "${slot}".`);
  return contract;
};

/** The 'none' implementation of a slot, built from the slot's own contract. */
const noneConnector = (slot) => {
  const contract = slotContract(slot);
  return Object.freeze({
    slot,
    id: NO_CONNECTOR,
    label: `No ${DISTRICT_SLOTS[slot].label.toLowerCase()} connector`,
    capabilities: Object.freeze(Object.fromEntries(Object.entries(contract.capabilities).map(([name, spec]) => [name, spec.none]))),
    supports: Object.freeze([]),
    entryPoints: Object.freeze({ callables: Object.freeze([]), modules: Object.freeze([]), extensions: Object.freeze([]) }),
    operations: Object.freeze(Object.fromEntries(Object.entries(contract.operations).map(([name, spec]) => [name, spec.none]))),
    sectionProblems: () => [],
  });
};

const list = (value) => (Array.isArray(value) ? value : []);

/** A connector as the registry keeps it, or a ConnectorError saying what its contract lacks. */
const checkedConnector = (connector) => {
  const slot = connector?.slot;
  const contract = slotContract(slot);
  const id = String(connector?.id ?? '');
  const named = `${slot} connector "${id}"`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) refuse(`A ${slot} connector needs an id (lowercase letters, digits and hyphens).`);
  if (id === NO_CONNECTOR) refuse(`"${NO_CONNECTOR}" is registered by the registry itself and cannot be replaced.`);

  const capabilities = connector.capabilities && typeof connector.capabilities === 'object' ? connector.capabilities : {};
  Object.entries(contract.capabilities).forEach(([name, spec]) => {
    if (typeof capabilities[name] !== spec.type) refuse(`The ${named} must declare capability "${name}" (${spec.type}).`);
    if (spec.oneOf && !spec.oneOf.includes(capabilities[name])) refuse(`The ${named} declares capability "${name}" as "${capabilities[name]}"; it must be one of: ${spec.oneOf.join(', ')}.`);
  });
  Object.keys(capabilities).filter((name) => !contract.capabilities[name])
    .forEach((name) => refuse(`The ${named} declares capability "${name}", which the ${slot} slot does not define.`));

  const operations = connector.operations && typeof connector.operations === 'object' ? connector.operations : {};
  Object.keys(contract.operations).forEach((name) => {
    if (typeof operations[name] !== 'function') refuse(`The ${named} must provide operation "${name}".`);
  });
  Object.keys(operations).filter((name) => !contract.operations[name])
    .forEach((name) => refuse(`The ${named} provides operation "${name}", which the ${slot} slot does not define.`));

  const supports = list(connector.supports);
  supports.forEach((feature) => {
    if (!DISTRICT_FEATURES[feature]) refuse(`The ${named} supports "${feature}", which is not a feature switch.`);
    if (DISTRICT_FEATURES[feature].requires !== slot) refuse(`The ${named} cannot support "${feature}": that feature does not depend on the ${slot} slot.`);
    const needed = contract.needs?.[feature];
    if (!needed) refuse(`The ${named} cannot support "${feature}": the ${slot} slot does not say which capability that feature rides on (add it to the slot's \`needs\`).`);
    if (capabilities[needed] !== true) refuse(`The ${named} cannot support "${feature}": that feature needs the capability "${needed}", which the connector does not have.`);
  });

  const entryPoints = connector.entryPoints || {};
  return Object.freeze({
    slot,
    id,
    label: String(connector.label || id),
    capabilities: Object.freeze({ ...capabilities }),
    supports: Object.freeze([...supports]),
    // The existing code this connector wraps, by name: for the inventory and
    // for a test that each one still exists.
    entryPoints: Object.freeze({
      callables: Object.freeze([...list(entryPoints.callables)]),
      modules: Object.freeze([...list(entryPoints.modules)]),
      extensions: Object.freeze([...list(entryPoints.extensions)]),
    }),
    operations: Object.freeze({ ...operations }),
    sectionProblems: typeof connector.sectionProblems === 'function' ? connector.sectionProblems : () => [],
  });
};

export const createConnectorRegistry = () => {
  const connectors = new Map(Object.keys(CONNECTOR_SLOTS).map((slot) => [slot, new Map([[NO_CONNECTOR, noneConnector(slot)]])]));

  const register = (connector) => {
    const checked = checkedConnector(connector);
    const slot = connectors.get(checked.slot);
    if (slot.has(checked.id)) refuse(`A ${checked.slot} connector "${checked.id}" is already registered.`);
    slot.set(checked.id, checked);
    return checked;
  };

  /** One implementation of a slot. Unknown slot or id throws. */
  const get = (slot, id) => {
    slotContract(slot);
    const found = connectors.get(slot).get(String(id ?? ''));
    if (!found) refuse(`No ${slot} connector "${id}" is registered. A district profile may only name a registered connector, or "${NO_CONNECTOR}".`);
    return found;
  };

  const ids = (slot) => { slotContract(slot); return [...connectors.get(slot).keys()]; };

  /** The implementation a district's profile names for a slot. */
  const forDistrict = (slot, profile = resolveDistrictProfile()) => get(slot, districtConnectorId(slot, profile));

  /**
   * Every implementation a district has for a slot: the one its profile
   * names, then any its section turns on beside it (identity: ID + PIN).
   * 'none' is left out, so a district with no system gets [].
   */
  const allForDistrict = (slot, profile = resolveDistrictProfile()) => {
    const contract = slotContract(slot);
    const chosen = [districtConnectorId(slot, profile), ...(contract.also ? contract.also(profile[slot]) : [])];
    return [...new Set(chosen)].filter((id) => id !== NO_CONNECTOR).map((id) => get(slot, id));
  };

  /**
   * Everything wrong between a (valid) profile and the registry, as
   * sentences: a connector nobody registered, a section the connector does
   * not accept, a feature switched on that the district's connector cannot
   * carry.
   */
  const districtProblems = (profile = resolveDistrictProfile()) => {
    const problems = [];
    Object.keys(CONNECTOR_SLOTS).forEach((slot) => {
      let chosen = [];
      try {
        chosen = [forDistrict(slot, profile), ...allForDistrict(slot, profile)];
      } catch (error) {
        if (!(error instanceof ConnectorError)) throw error;
        problems.push(error.message);
        return;
      }
      problems.push(...list(chosen[0].sectionProblems(profile[slot])));
      problems.push(...list(CONNECTOR_SLOTS[slot].sectionProblems?.(profile[slot], chosen[0])));
      Object.entries(DISTRICT_FEATURES).forEach(([feature, { requires }]) => {
        if (requires === slot && profile.features[feature] === true && !chosen[0].supports.includes(feature)) {
          problems.push(`features.${feature} is on, but the ${slot} connector "${chosen[0].id}" does not support it.`);
        }
      });
    });
    return problems;
  };

  /** The profile, or a ConnectorError listing every problem. */
  const validateDistrict = (profile = resolveDistrictProfile()) => {
    const problems = districtProblems(profile);
    if (problems.length) refuse(`District "${profile.id}" does not fit the registered connectors: ${problems.join(' ')}`);
    return profile;
  };

  /**
   * Whether a feature's screens exist for a district: its switch is on AND,
   * when it depends on a slot, the district's connector for that slot
   * supports it. With 'none' in the slot this is false whatever the switch
   * says.
   */
  const featureAvailable = (feature, profile = resolveDistrictProfile()) => {
    const definition = DISTRICT_FEATURES[feature];
    if (!definition) refuse(`Unknown feature switch "${feature}".`);
    if (profile.features[feature] !== true) return false;
    return !definition.requires || forDistrict(definition.requires, profile).supports.includes(feature);
  };

  return Object.freeze({ register, get, ids, forDistrict, allForDistrict, districtProblems, validateDistrict, featureAvailable });
};
