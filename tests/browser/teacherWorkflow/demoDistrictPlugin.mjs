// The Vite plugin that serves the demo district's compiled lessons (demoDistrictLessons.mjs) as
// `virtual:demo-district`. Only demoDistrictPage.js asks for it, on the administrator's page, so nothing is
// compiled, and nothing of the compiler loaded, for any other page or for a server started without one.
const VIRTUAL = 'virtual:demo-district';
export const demoDistrictPlugin = () => ({
  name: 'mm-demo-district',
  resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
  load: async (id) => {
    if (id !== `\0${VIRTUAL}`) return null;
    const { demoDistrictData } = await import('./demoDistrictLessons.mjs');
    return `export default JSON.parse(${JSON.stringify(JSON.stringify(await demoDistrictData()))});`;
  },
});
