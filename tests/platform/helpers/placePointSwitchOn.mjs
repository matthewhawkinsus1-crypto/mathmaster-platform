// Loads functions/shared/placePointSwitch.mjs with the switch ON for every
// import after this one, so a test runs the shipped code as it will be.
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    const loaded = nextLoad(url, context);
    if (!url.endsWith('/functions/shared/placePointSwitch.mjs')) return loaded;
    const source = String(loaded.source);
    const on = source.replace('export const PLACE_A_POINT = false;', 'export const PLACE_A_POINT = true;');
    if (on === source) throw new Error('placePointSwitch.mjs no longer ships off: update this helper.');
    return { ...loaded, source: on };
  },
});
