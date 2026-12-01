(() => {
  const kind = document.body.dataset.page;
  const copy = window.qseLegal[kind];
  const labels = { ru: { home: 'На главную', contents: 'На этой странице', terms: 'Условия сотрудничества', warranty: 'Техническая гарантия', eyebrow: 'QSE LAB · ИНФОРМАЦИЯ' }, en: { home: 'Back to home', contents: 'On this page', terms: 'Terms of cooperation', warranty: 'Technical warranty', eyebrow: 'QSE LAB · INFORMATION' }, et: { home: 'Avalehele', contents: 'Sellel lehel', terms: 'Koostöötingimused', warranty: 'Tehniline garantii', eyebrow: 'QSE LAB · TEAVE' } };
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const rich = s => escape(s).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  const render = lang => {
    const data = copy[lang], ui = labels[lang];
    document.documentElement.lang = lang;
    document.title = globalThis.qseSeo.pages['/' + kind][lang].title;
    document.querySelector('meta[name="description"]').content = globalThis.qseSeo.pages['/' + kind][lang].description;
    document.querySelectorAll('[data-home]').forEach(a => { a.textContent = ui.home; });
    document.querySelector('[data-eyebrow]').textContent = ui.eyebrow;
    document.querySelector('[data-title]').textContent = data.title;
    document.querySelector('[data-intro]').innerHTML = data.intro.map(p => `<p>${rich(p)}</p>`).join('');
    document.querySelector('[data-contents-label]').textContent = ui.contents;
    document.querySelector('[data-contents]').innerHTML = data.sections.map((s, i) => `<a href="#section-${i+1}">${escape(s[0])}</a>`).join('');
    document.querySelector('[data-sections]').innerHTML = data.sections.map((s, i) => `<section id="section-${i+1}"><h2>${escape(s[0])}</h2>${s.slice(1).map(p => `<p>${rich(p)}</p>`).join('')}</section>`).join('') + `<div class="ending"><p>${rich(data.ending)}</p></div>`;
    document.querySelectorAll('[data-terms-link]').forEach(a => { a.textContent = ui.terms; });
    document.querySelectorAll('[data-warranty-link]').forEach(a => { a.textContent = ui.warranty; });
    document.querySelectorAll('[data-language]').forEach(b => { b.title = {ru:'Русский',en:'English',et:'Eesti'}[b.dataset.language]; });
  };
  render(document.documentElement.lang);
})();
