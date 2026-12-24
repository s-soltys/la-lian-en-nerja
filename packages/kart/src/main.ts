import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/patrick-hand/latin-ext-400.css';
import { bootKart } from './boot';

bootKart().catch(e => {
  console.error(e);
  document.querySelector('#loading span')!.textContent = 'Uy… ' + (e?.message ?? e);
});
