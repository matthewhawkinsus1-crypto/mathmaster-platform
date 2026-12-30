// The shared sealed rig's browser, and nothing else: RIG=<the rig's folder>, at 8590bdb9345e.
export const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
