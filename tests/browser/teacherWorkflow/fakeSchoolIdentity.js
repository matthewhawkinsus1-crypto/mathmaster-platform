// In place of src/platform/admin/schoolIdentity.js: the demo school (`&demo=1`) has a name, invented,
// and says it is a demo. Every other page of the harness has none, as a real school has none today.
import { DEMO_ADMINISTRATOR_PAGE, DEMO_SCHOOLS } from './demoDistrict.js';

const DEMO = new URLSearchParams(window.location.search).get('demo') === '1';

export const schoolIdentity = () => (DEMO ? { name: DEMO_ADMINISTRATOR_PAGE ? DEMO_SCHOOLS['Juniper Ridge'] : 'Bluebonnet Ridge High School', demo: true } : { name: null, demo: false });
