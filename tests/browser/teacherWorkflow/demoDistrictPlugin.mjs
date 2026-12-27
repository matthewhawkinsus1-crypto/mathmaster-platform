// The Vite plugin that serves the demo district's compiled lessons (demoDistrictLessons.mjs) as
// `virtual:demo-district`. Only demoDistrictPage.js asks for it, on the administrator's page, so nothing is
// compiled, and nothing of the compiler loaded, for any other page or for a server started without one. A
// production build takes in every import it finds, asked for or not, so there it is compiled only for
// `demo:administrator -- --production` (DEMO_DISTRICT=1): the harness's other builds are as they were.
const VIRTUAL = 'virtual:demo-district';
let building = false;
export const demoDistrictPlugin = () => ({
  name: 'mm-demo-district',
  configResolved: (config) => { building = config.command === 'build'; },
  resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
  load: async (id) => {
    if (id !== `\0${VIRTUAL}`) return null;
    if (building && process.env.DEMO_DISTRICT !== '1') return 'export default null;';
    const { demoDistrictData } = await import('./demoDistrictLessons.mjs');
    return `export default JSON.parse(${JSON.stringify(JSON.stringify(await demoDistrictData()))});`;
  },
});
