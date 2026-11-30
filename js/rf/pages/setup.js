import { initPage } from './page.js';
import setupStrings from '../i18n/setup.js';
import { bindSetupMedia } from '../components/youtube.js';
import { setupIntro, setupFeature, setupCategories } from '../components/setup-view.js';

const { html, render, loadDataSafe, onChange } = await initPage([setupStrings]);
const data = await loadDataSafe('setup', { intro: {}, featured: null, categories: [] });

function draw() {
  render('#app', html`
    ${setupIntro(data.intro)}
    ${setupFeature(data.featured)}
    ${setupCategories(data.categories)}
  `);
  bindSetupMedia();
}

draw();
onChange(draw);
