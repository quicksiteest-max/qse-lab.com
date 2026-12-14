import { company, documents } from './legal-content.js';
import { languagePath } from './site-pages.mjs';

const labels = {
  en: ['Legal Centre', 'On this page', 'Registered in Estonia · Reg. No.', 'Payment & Refunds', 'Contact'],
  ru: ['Юридический центр', 'На этой странице', 'Зарегистрирована в Эстонии · Рег. код', 'Оплата и возвраты', 'Контакты'],
  et: ['Õigusteave', 'Sellel lehel', 'Registreeritud Eestis · Registrikood', 'Maksed ja tagastused', 'Kontakt']
};
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`;
export const legalMetadata = Object.fromEntries(Object.entries(documents).map(([key, versions]) =>
  ['/'+key, Object.fromEntries(Object.entries(versions).map(([lang, doc]) =>
    [lang, {title: doc.title + ' — QSE Lab', description: doc.subtitle + '. ' + doc.sections.map(s=>s[0].replace(/^\d+\. /,'')).join(' · ')}]))]));

function paragraph(text, key, lang) {
  let html = escape(text).replace(/\{(\w+)\}/g, (_, field) => escape(company[field]));
  for (const [id, versions] of Object.entries(documents)) {
    if (id === key) continue;
    const label = versions[lang].title;
    html = html.replace(escape(label), link(languagePath('/'+id, lang), label));
  }
  for (const [name, href] of [[company.phone, 'tel:'+company.phone.replaceAll(' ','')], [company.email, 'mailto:'+company.email],
      [company.site, company.site], ...['ttja.ee','aki.ee','apps.qse-lab.com'].map(domain=>[domain,'https://'+domain])]) {
    html = html.replace(name, link(href, name));
  }
  return '<p>'+html.replaceAll('|','<br>')+'</p>';
}

export function legalPage(key, lang) {
  const effective = {ru:'Действует с 15 декабря 2026 года', en:'Effective from 15 December 2026', et:'Kehtib alates 15. detsembrist 2026'};
  const [centre, contents] = labels[lang];
  const doc = documents[key][lang];
  const items = doc.sections.map(([title],i)=>link('#section-'+(i+1),title)).join('');
  const sections = doc.sections.map(([title,...body],i)=>
    `<section id="section-${i+1}"><h2>${escape(title)}</h2>${body.map(p=>paragraph(p,key,lang)).join('')}</section>`).join('');
  return `<div class="hero">
    <p class="eyebrow">QSE Lab · ${link(languagePath('/legal',lang),centre)}</p>
    <h1>${escape(doc.title)}</h1>
    <div class="intro"><p>${escape(doc.subtitle)}</p><p><time datetime="2026-12-15">${effective[lang]}</time></p>${doc.intro ? paragraph(doc.intro,key,lang) : ''}</div>
  </div>
  <div class="content">
    <aside class="aside"><p id="contents">${contents}</p><nav aria-labelledby="contents">${items}</nav></aside>
    <article class="prose">${sections}</article>
  </div>`;
}

export const footerStyle = '<link rel="stylesheet" href="/assets/legal-footer.css">';
export function siteFooter(lang) {
  const [centre,,registration,payment,contact] = labels[lang];
  const links = Object.entries(documents).map(([id,versions]) =>
    link(languagePath('/'+id,lang), id==='payment' ? payment : versions[lang].title));
  const icon = (path, solid = false) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${solid ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${solid ? 0 : 2.4}" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const [country,code] = registration.split(' · ');
  return `<footer class="qse-legal-footer"><div>
    <strong>${company.company}</strong>
    <p>${country} · <span>${code} ${company.code}</span></p>
    <div class="qse-quick-links">
      <a href="https://t.me/qse_helepr_bot" target="_blank" rel="noopener noreferrer">${icon('M2 10.2 20.8 2.4c1.4-.6 2.1.1 1.8 1.6l-3.5 16.8c-.2 1.2-1 1.5-2 .8l-5.3-4-2.6 2.6c-.5.5-1 .4-1-.3l.4-5.4 10-9c.4-.4.1-.6-.4-.3L6.1 13 2 11.8c-1.1-.4-1.1-1.1 0-1.6Z',true)}Telegram</a>
      <a href="mailto:${company.email}">${icon('M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Z M3 6l9 7 9-7')}${lang==='et'?'E-post':'Email'}</a>
      <a data-footer-contact href="${languagePath('/contact',lang)}">${icon('M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M1 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2Z M17 3.5a3.7 3.7 0 0 1 0 7.1 M19 14.5q4 1 4 5V21')}${contact}</a>
    </div>
    <nav aria-label="${centre}">${links.join('<span aria-hidden="true">·</span>')}</nav>
    <small>© 2026 QSE Lab</small>
  </div></footer>`;
}

export function privacyNotice(lang) {
  return `<a class="qse-form-privacy" href="${languagePath('/privacy',lang)}" target="_blank" rel="noopener">${documents.privacy[lang].title}</a>`;
}
