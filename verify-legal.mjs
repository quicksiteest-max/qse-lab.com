import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import pages from './netlify/edge-functions/generated/pages.js';
import edge, { config } from './netlify/edge-functions/social-preview.js';
import { languagePath } from './site-pages.mjs';
import { legalMetadata } from './legal-page.js';

const routes = Object.keys(legalMetadata);
const origin = 'https://qse-lab.com';
let count = 0;
for (const lang of ['ru', 'en', 'et']) {
  const links = routes.map(route => languagePath(route, lang));
  for (const [route, versions] of Object.entries(pages)) {
    const { document } = parseHTML(versions[lang]);
    if (document.querySelector('.qse-demo-navigation')) continue;
    const hrefs = selector => [...document.querySelectorAll(selector)].map(a => a.href);
    assert.deepEqual(hrefs('.qse-legal-footer nav a'), links, route + ' ' + lang);
    assert.equal(document.querySelectorAll('.qse-quick-links').length, 1);
    assert.deepEqual(hrefs('.qse-legal-footer .qse-quick-links a'), [
      'https://t.me/qse_helepr_bot', 'mailto:quicksite.est@gmail.com',
      languagePath('/contact', lang)
    ]);
    assert.equal(document.querySelectorAll('footer a').length, 7);
    assert.ok(hrefs('.qse-site-nav a').includes(languagePath('/business-start/', lang)));
    if (route === '/business-start/') {
      const terms = document.querySelectorAll('.qse-start-terms-list li');
      assert.match(terms[1].textContent, /12/);
      assert.ok(parseHTML(pages['/payment'][lang]).document.querySelector('#section-2').textContent.includes(terms[4].textContent));
    }
    if (['/contact', '/business-start/'].includes(route)) {
      assert.deepEqual(hrefs('form a.qse-form-privacy'), [languagePath('/privacy', lang)]);
    }
    if (routes.includes(route)) {
      assert.ok(config.path.includes(route));
      assert.ok(!/Для Кракена|Внутренняя страница|\{\w+\}/.test(document.querySelector('main').textContent));
      for (const id of hrefs('.aside a')) assert.ok(document.querySelector(id));
      if (route !== '/legal') assert.ok(hrefs('article a').includes(languagePath('/legal', lang)));
      else for (const href of links.slice(1)) assert.ok(hrefs('article a').includes(href));
      for (const code of ['ru','et','en']) {
        assert.equal(document.querySelector('[data-language="'+code+'"]').href, languagePath(route,code));
      }
    }
    count++;
  }
  for (const alias of ['/warranty','/warranty.html','/warranty/']) {
    const response = await edge(new Request(origin + languagePath(alias,lang)));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), origin + languagePath('/terms',lang) + '#section-5');
    assert.ok(pages['/terms'][lang].includes('id="section-5"'));
  }
}
console.log('Legal links and footer verified on',count,'localized pages.');
