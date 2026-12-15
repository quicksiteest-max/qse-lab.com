import { copy } from './site-pages-copy.mjs';
import { businessStartCopy } from './business-start-copy.mjs';
import { businessStartPath, enhanceBusinessStartHome, renderBusinessStart } from './business-start.mjs';

const businessStartStyles = '<link rel="stylesheet" href="/assets/business-start.css">';
export const siteHeaderAssets = '<link rel="stylesheet" href="/assets/site-pages.css"><script src="/assets/site-pages.js" defer></script>';

export const servicePaths = {
  wordpress: '/services/wordpress-development',
  crm: '/services/custom-crm-ai',
  quiz: '/services/quizzes-calculators'
};

export const projectOptions = {
  ru: { wordpress: 'WordPress', crm: 'CRM и AI-автоматизация', quiz: 'Квиз или калькулятор', chooseBudget: 'Выберите бюджет', discuss: 'Нужно обсудить' },
  en: { wordpress: 'WordPress', crm: 'CRM and AI automation', quiz: 'Quiz or calculator', chooseBudget: 'Select a budget', discuss: 'Let’s discuss' },
  et: { wordpress: 'WordPress', crm: 'CRM ja AI-automatiseerimine', quiz: 'Küsimustik või kalkulaator', chooseBudget: 'Valige eelarve', discuss: 'Vajab arutamist' }
};

const landingPages = {
  '/services': 'services',
  '/portfolio': 'portfolio',
  '/contact': 'contact',
  ...Object.fromEntries(Object.entries(servicePaths).map(([key, route]) => [route, key]))
};

export const pageMetadata = Object.fromEntries(Object.entries(landingPages).map(([route, key]) => [
  route,
  Object.fromEntries(Object.entries(copy).map(([lang, ui]) => [
    lang, {
      title: (ui[key].title ?? ui[key]) + ' — QSE Lab',
      description: ui[key].description ?? ui[key + 'Description']
    }
  ]))
]));
pageMetadata[businessStartPath] = Object.fromEntries(Object.entries(businessStartCopy).map(([lang, ui]) => [
  lang, { title: ui.metaTitle + ' — QSE Business Start | QSE Lab', description: ui.metaDescription }
]));

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = (href, label, className = '') => `<a${className ? ` class="${className}"` : ''} href="${escape(href)}">${escape(label)}</a>`;
const formDemo = (lang, from) => `/demos/digital-agency/${lang === 'ru' ? 'ru/' : ''}?from=${from}&lang=${lang}`;
const quizDemo = lang => '/demos/ai-business-audit/?lang=' + lang;
const contacts = project => '/contact' + (project ? '?project=' + project : '');

export const languagePath = (route, lang) => lang === 'ru' ? '/ru' + route : lang !== 'et' ? route : route + '?lang=' + lang;

export function siteHeader(route, lang) {
  const ui = copy[lang];
  const navLink = (href, label) =>
    `<a class="qse-nav-link" href="${languagePath(href, lang)}"${href === route ? ' aria-current="page"' : ''}>${escape(label)}</a>`;
  return `<div class="qse-header"><header class="qse-site-header">
    <a class="qse-brand" href="${languagePath('/', lang)}"><span aria-hidden="true"></span>QSE Lab</a>
    <button class="qse-menu-toggle" type="button" aria-label="${ui.nav}" aria-expanded="false" aria-controls="qse-navigation">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
    </button>
    <nav id="qse-navigation" class="qse-site-nav" aria-label="${ui.nav}">
      ${navLink('/', ui.home)}
      <details class="qse-site-services">
        <summary class="qse-nav-link"${route === '/services' || route.startsWith('/services/') ? ' aria-current="true"' : ''}>${ui.services} <span aria-hidden="true"></span></summary>
        <div class="qse-service-menu">
          ${navLink('/services', ui.allServices)}
          ${Object.entries(servicePaths).map(([key, href]) => navLink(href, ui[key].title)).join('')}
        </div>
      </details>
      ${navLink(businessStartPath, 'Business Start')}
      ${navLink('/portfolio', ui.portfolio)}
      ${navLink('/contact', ui.contact)}
      <a class="qse-nav-link qse-apps-link" href="https://apps.qse-lab.com/">
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="#d78bff"><path d="M1 7 12 1l11 6-11 6zM1 12l3-1.6 8 4.4 8-4.4 3 1.6-11 6zM1 17l3-1.6 8 4.4 8-4.4 3 1.6-11 6z"/></svg>
        QSE Apps <span aria-hidden="true">↗</span>
      </a>
    </nav>
    <div class="language-switcher" role="group" aria-label="${ui.language}">
      ${['en', 'et', 'ru'].map(code => `<a data-language="${code}" href="${route === '/thank-you' ? route + '?lang=' + code : languagePath(route, code)}" hreflang="${code}" lang="${code}"${code === lang ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`).join('')}
    </div>
  </header></div>`;
}

const media = '/assets/project-media/';
const images = {
  wordpress: ['/assets/form-first-screen.webp', 1409, 884],
  editor: [media + 'form-gutenberg.jpg', 1600, 1200],
  crm: [media + 'qse-clients-nikita.png', 1600, 1200],
  quiz: [media + 'ai-business-audit.png', 1600, 1200],
  beauty: ['/assets/beauty-hero.webp', 1023, 1537],
  consultant: ['/assets/consultant-max-orlov.jpg', 1024, 1536],
  clinic: ['/assets/clinic-hero.jpg', 1774, 887]
};
const image = (key, alt) => {
  const [src, width, height] = images[key];
  return `<img src="${src}" width="${width}" height="${height}" alt="${escape(alt)}" loading="lazy">`;
};
const video = (file, poster, label) =>
  `<video class="qse-project-video" controls playsinline preload="none" poster="${images[poster][0]}" aria-label="${escape(label)}"><source src="${media}${file}.mp4" type="video/mp4"></video>`;

function servicesPage(ui, extras) {
  return `<div class="qse-page-grid qse-page-grid--services">${Object.entries(servicePaths).map(([key, route]) =>
    `<article class="qse-page-card qse-service-card qse-accent-${key}">
      <h2>${escape(ui[key].title)}</h2><p>${escape(ui[key].intro)}</p>
      ${link(route, ui.more, 'qse-page-link')}
    </article>`).join('')}</div>
    ${extras}
    <div class="qse-page-actions">${link('/#services', ui.pricing, 'qse-page-button')}${link('/contact', ui.discuss, 'qse-page-button qse-page-button--primary')}</div>`;
}

import { QSE_DEMO } from './assets/automation/demo-data.js';
const scenarioDescriptions = {
  orders: ['От письма до заказа без ручного ввода.', 'Turn emails into orders without retyping.', 'E-kirjast tellimuseks käsitsi sisestamata.'],
  booking: ['Запись в календаре и подтверждение клиенту.', 'Book a time and confirm it with the customer.', 'Aeg kalendrisse ja kinnitus kliendile.'],
  crm: ['Заявки и этапы продаж в одном месте.', 'Track enquiries and sales stages in one place.', 'Päringud ja müügietapid ühes kohas.'],
  assistant: ['Ответы на вопросы и помощь с выбором.', 'Answer questions and help customers choose.', 'Vastused küsimustele ja abi valiku tegemisel.'],
  office: ['Задачи, сроки и напоминания для команды.', 'Tasks, deadlines and reminders for the team.', 'Tiimi ülesanded, tähtajad ja meeldetuletused.']
};

function automationDemo(lang) {
  const d = QSE_DEMO[lang];
  const process = {ru:'Как это работает', en:'How it works', et:'Kuidas see töötab'}[lang];
  const cards = d.scenarios.map(([id,label]) =>
    `<button type="button" class="qd-feature" data-feature="${id}" aria-pressed="${id==='orders'}" aria-controls="qd-workspace">
      <img src="/assets/automation/${id}.svg" width="100" height="80" alt="" role="presentation">
      <strong>${escape(label)}</strong>
      <small>${escape(scenarioDescriptions[id][['ru','en','et'].indexOf(lang)])}</small>
    </button>`).join('');
  const hint = {
    ru: 'Выберите карточку, чтобы посмотреть соответствующий сценарий ниже',
    en: 'Select a card to view the corresponding scenario below.',
    et: 'Vali kaart, et näha allpool vastavat stsenaariumi.'
  };
  const tabs = d.scenarios.map(([id,label]) =>
    `<button type="button" class="qd-tab" data-scenario="${id}" aria-pressed="${id==='orders'}">${escape(label)}</button>`).join('');
  return `<section class="qse-demo" id="qse-automation-demo" aria-labelledby="qd-title">
    <div class="qd-heading"><h2 id="qd-title">${escape({ru:'Решения в действии',en:'Solutions in Action',et:'Lahendused praktikas'}[lang])}</h2>
    </div>
    <p class="qd-tagline">${escape(d.title)}</p>
    <p class="qd-intro">${escape(d.intro)}</p>
    <div data-interactive hidden>
      <p class="qd-hint" id="qd-hint">${hint[lang]}</p>
      <div class="qd-features" role="group" aria-labelledby="qd-hint">${cards}</div>
      <div class="qd-workspace" id="qd-workspace">
        <div class="qd-top">
          <div><h3>${escape(d.demo)}</h3><div class="qd-meta">${escape(d.example)}</div></div>
          <div class="qd-status" role="status"></div>
        </div>
        <div class="qd-tabs" role="group" aria-label="${escape(d.choose)}">${tabs}</div>
        <div class="qd-progress" aria-hidden="true"><i></i></div>
        <div class="qd-actions">
          <button type="button" class="qd-primary"></button>
          <button type="button" class="qd-secondary qd-pause"></button>
          <button type="button" class="qd-secondary qd-reset">${escape(d.reset)}</button>
        </div>
        <div class="qd-columns">
          <div class="qd-column"><span class="qd-label">${escape(d.incoming)}</span><div class="qd-card qd-input"></div></div>
          <div class="qd-column"><span class="qd-label">${process}</span><ol class="qd-steps"></ol></div>
          <div class="qd-column"><span class="qd-label">${escape(d.result)}</span><div class="qd-record" aria-live="polite"></div></div>
        </div>
      </div>
      <div class="qd-benefit"><span class="qd-label">${escape(d.benefit)}</span><p></p></div>
    </div>
    <div class="qd-bottom">
      <div><h3>${escape(d.ctaTitle)}</h3><p>${escape(d.ctaBody)}</p></div>
      ${link(contacts('crm'),d.cta,'qd-cta')}
    </div>
  </section>`;
}

function servicePage(key, lang) {
  const ui = copy[lang];
  const service = ui[key];
  const mediaLabel = ui.watchDemo + ' · ' + service.example;
  const actions = [link(contacts(key), service.cta, 'qse-page-button qse-page-button--primary')];
  const topActions = key === 'crm' ? [link('#demo', ui.watchDemo, 'qse-page-button')] : [];
  let demo;
  if (key === 'wordpress') {
    actions.unshift(link(formDemo(lang, 'wordpress'), ui.formDemo, 'qse-page-button'));
    demo = `<div class="qse-page-grid qse-page-grid--pair qse-project-figures">
      <figure>${image('wordpress', service.siteView)}<figcaption>${escape(service.siteView)}</figcaption></figure>
      <figure>${image('editor', service.editorView)}<figcaption>${escape(service.editorView)}</figcaption></figure>
    </div>
    ${video('form', 'wordpress', mediaLabel)}`;
  } else if (key === 'crm') {
    demo = video('qse-clients-nikita', 'crm', mediaLabel);
  } else {
    actions.unshift(link(quizDemo(lang), ui.quizDemo, 'qse-page-button'));
    demo = video('ai-business-audit', 'quiz', mediaLabel);
  }
  const buttons = `<div class="qse-page-actions qse-page-actions--top">${topActions.concat(actions).join('')}</div>`;
  const hero = key === 'crm' ? `<div class="crm-hero">
    <div class="qse-page-heading">
      ${link('/services', '‹ ' + ui.allServices, 'qse-back')}
      <h1>${escape(service.title)}</h1><p>${escape(service.intro)}</p>${buttons}
    </div>
    <img src="/assets/automation/hero.svg" width="580" height="320" fetchpriority="high" alt="" role="presentation">
  </div>` : buttons;
  return `${hero}
    <div class="qse-page-grid qse-page-grid--pair">${service.details.map(([title, body]) =>
      `<section class="qse-page-card qse-service-card qse-accent-${key}"><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('')}</div>
    ${key === 'crm' ? automationDemo(lang) : ''}<section id="demo" class="qse-page-section qse-case-study">
      <h2>${escape(service.example)}</h2>
      <p>${escape(service.exampleText)}</p>
      ${service.result ? `<p>${escape(service.result)}</p>` : ''}
      ${key === 'wordpress' ? `<p class="qse-media-note">${ui.formLanguage}</p>` : ''}
      ${service.mediaNote ? `<p class="qse-media-note">${service.mediaNote}</p>` : ''}
      ${demo}
      <div class="qse-page-actions">${actions.join('')}</div>
    </section>
    <nav class="qse-related" aria-label="${ui.related}">${Object.entries(servicePaths).filter(([other]) => other !== key).map(([other, href]) => link(href, ui[other].title)).join('')}
      ${link('/portfolio', ui.seeWork)}
    </nav>`;
}

function portfolioPage(lang) {
  const ui = copy[lang];
  const projects = [
    ['crm', [[servicePaths.crm + '#demo', ui.watchDemo]]],
    ['quiz', [[quizDemo(lang), ui.quizDemo], [servicePaths.quiz + '#demo', ui.watchDemo]]],
    ['wordpress', [[formDemo(lang, 'portfolio'), ui.openDemo], [servicePaths.wordpress + '#demo', ui.watchDemo]], lang === 'et' ? ui.formLanguage : ''],
    ['beauty', [['/beauty', ui.openDemo]]],
    ['consultant', [['/consultant-demo', ui.openDemo]]],
    ['clinic', [['/clinic-demo', ui.openDemo]]]
  ];
  const cards = projects.map(([key, links, note], index) => {
    const [title, text] = ui.projects[index];
    return `<article class="qse-page-card qse-project-card qse-project-card--${key}">
      <div class="qse-project-image">${image(key, title)}</div>
      <div class="qse-project-content"><h3>${escape(title)}</h3><p>${escape(text)}</p>
        ${note ? `<p class="qse-media-note">${note}</p>` : ''}
        <div class="qse-project-links">${links.map(([href, label]) => link(href, label, 'qse-page-link')).join('')}</div>
      </div>
    </article>`;
  });
  return `<section class="qse-page-section"><h2>${ui.live}</h2><div class="qse-page-grid qse-page-grid--pair">${cards.slice(0, 2).join('')}</div></section>
    <section class="qse-page-section"><h2>${ui.demos}</h2><div class="qse-page-grid qse-page-grid--portfolio">${cards.slice(2).join('')}</div></section>
    <div class="qse-page-actions">${link('/services', ui.allServices, 'qse-page-button')}${link('/contact', ui.discuss, 'qse-page-button qse-page-button--primary')}</div>`;
}

export function renderSitePage(route, lang, { form, footer, extras }) {
  const ui = copy[lang];
  const key = landingPages[route];
  const isBusinessStart = route === businessStartPath;
  const isService = Object.hasOwn(servicePaths, key);
  const title = isService ? ui[key].title : ui[key];
  const intro = isService ? ui[key].intro : ui[key === 'contact' ? 'contactsIntro' : key + 'Intro'];
  const body = isBusinessStart ? renderBusinessStart(lang) : isService ? servicePage(key, lang)
    : key === 'services' ? servicesPage(ui, extras)
    : key === 'portfolio' ? portfolioPage(lang) : form;
  return `<!doctype html><html lang="${lang}"><head>
    <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#020617">
    <meta property="og:image" content="https://qse-lab.com/assets/qse-lab-social-1200x630.jpg">
    <link rel="icon" href="/assets/favicon.svg"><link rel="canonical">
    ${siteHeaderAssets}${key === 'crm' ? '<link rel="stylesheet" href="/assets/automation/demo.css"><script type="module" src="/assets/automation/demo-ui.js"></script>' : ''}
    ${route === '/contact' ? '<script type="module" src="/assets/project-request.js"></script>' : ''}
    ${isBusinessStart ? `${businessStartStyles}<script type="module" src="/assets/business-start.js"></script>
      <meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
      <meta name="twitter:image" content="https://qse-lab.com/assets/qse-lab-social-1200x630.jpg">` : ''}
    <title></title>
  </head><body class="qse-subpage">
    ${siteHeader(route, lang)}
    <main class="${isBusinessStart ? 'qse-start-page' : 'qse-page qse-accent-' + key}${key === 'contact' ? ' qse-contact-page' : ''}">
      ${isBusinessStart || key === 'crm' ? '' : `<div class="qse-page-heading">
        ${isService ? link('/services', '‹ ' + ui.allServices, 'qse-back') : ''}
        <h1>${escape(title)}</h1><p>${escape(intro)}</p>
      </div>`}
      ${body}
    </main>
    ${footer}
  </body></html>`;
}

export function enhanceHome(document, lang) {
  const ui = copy[lang];
  document.querySelector('.apps-caption').textContent = {
    ru: 'Наши цифровые приложения и сервисы',
    en: 'Our digital apps and services',
    et: 'Meie digirakendused ja teenused'
  }[lang];
  const header = document.querySelector('header[data-site-header]');
  header.outerHTML = siteHeader('/', lang);
  document.querySelector('head').insertAdjacentHTML('beforeend', siteHeaderAssets + businessStartStyles);
  document.querySelector('#services-title').insertAdjacentHTML('afterend',
    `<div class="qse-home-page-link">${link('/services', ui.allServices, 'qse-page-button')}</div>`);
  enhanceBusinessStartHome(document, lang);
}
