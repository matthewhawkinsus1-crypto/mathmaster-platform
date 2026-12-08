// CONNECTORS: one slot per kind of outside system, many implementations.
//
// Core code asks for a slot ("this district's gradebook"), never a vendor.
// The district's profile (districtProfile.mjs) names which implementation
// fills each slot; this file holds the slots' contracts, the registry, and
// the lookup that joins the two.
//
//   CONNECTOR_SLOTS            each slot's contract: the capability flags an
//                              implementation must declare and the operations
//                              it must provide, with what each operation
//                              answers when the district has no such system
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
const word = Object.freeze({ type: 'string', none: 'none' });

/**
 * THE SLOT CONTRACTS.
 *
 *   capabilities  what core code may ask an implementation about itself
 *                 before using it. Every implementation declares every one.
 *   operations    what core code may call. `none` is the operation for a
 *                 district with no such system: always a safe, empty answer
 *                 (nothing to send, no codes, no module), never a throw, so a
 *                 scheduled job that meets a district without the system
 *                 does nothing rather than failing.
 *   also          further implementations the profile's section turns on
 *                 beside the one it names (identity: student ID + PIN).
 */
export const CONNECTOR_SLOTS = Object.freeze({
  identity: Object.freeze({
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
    capabilities: Object.freeze({
      // Classes and enrolments arrive from an outside system on a schedule.
      automaticSync: flag,
      // Records carry the outside system's own ids (OneRoster sourcedId).
      externalIds: flag,
    }),
    operations: Object.freeze({
      /** Who keeps the roster: 'manual', 'sync', or 'none'. */
      rosterAuthority: Object.freeze({ none: () => 'none' }),
    }),
  }),
  gradebook: Object.freeze({
    capabilities: Object.freeze({
      // MathMaster's grades are written into the gradebook.
      gradePassback: flag,
      // The gradebook's own averages are read back for students and teachers.
      gradeReadback: flag,
      // Posted attendance is read from it.
      attendanceRead: flag,
      // It can email a student's family (failing-grade notices).
      familyEmail: flag,
      // How MathMaster reaches it: 'browser-extension', 'api', 'file', 'none'.
      transport: word,
    }),
    operations: Object.freeze({
      /** What this district's gradebook accepts, from its profile section; null with none. */
      defaultCapabilities: Object.freeze({ none: () => null }),
      /** The district's attendance code table, code -> { kind, label }; {} with none. */
      attendanceCodes: Object.freeze({ none: () => Object.freeze({}) }),
      /** The implementation's own modules, loaded on demand; null with none. */
      load: Object.freeze({ none: async () => null }),
    }),
  }),
  messaging: Object.freeze({
    capabilities: Object.freeze({
      // A message to a student's family can be sent through it.
      familyMessages: flag,
      // MathMaster sees whether a message went out.
      deliveryConfirmation: flag,
      transport: word,
    }),
    operations: Object.freeze({
      load: Object.freeze({ none: async () => null }),
    }),
  }),
  lms: Object.freeze({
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
  }),
  lockdown: Object.freeze({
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
