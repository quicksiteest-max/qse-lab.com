import { additionalServices, businessStartCopy, comparisonGroups, comparisonValues } from './business-start-copy.mjs';

export const businessStartPath = '/business-start/';
export const businessStartName = 'QSE Business Start';
export const businessStartPlans = [
  { id: 'start', name: 'START', euros: 29 },
  { id: 'business', name: 'BUSINESS', euros: 49 },
  { id: 'ai-business', name: 'AI BUSINESS', euros: 89 }
];

export const businessStartProjectType = plan => `${businessStartName} — ${plan.name}`;

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const rocket = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2M12 15l-3 3-3-3 3-3m3 3c5.8-2.65 8.8-6.65 9-12-5.35.2-9.35 3.2-12 9m3 3v5l-3 2-1-4m1-6H4l-2 3 4 1"></path>
  <circle cx="15.5" cy="8.5" r="1.5"></circle>
</svg>`;
const label = `<p class="qse-start-label">${rocket}<span>QSE BUSINESS START</span></p>`;
const list = (items, className) => `<ul class="${className}">${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
const euro = (value, lang) => lang === 'en' ? `€${value}` : `${value} €`;
const heroIcon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const monitor = heroIcon('<rect x="2.5" y="3.5" width="19" height="13" rx="1.3"/><path d="M12 16.5v4m-4 0h8"/>');
const benefitIcons = [
  heroIcon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18"/>'),
  heroIcon('<path d="M7 18h11a4 4 0 0 0 .4-8A6 6 0 0 0 7 9a4.5 4.5 0 0 0 0 9Z"/>'),
  heroIcon('<path d="M3 14v-2a9 9 0 0 1 18 0v2m-3 5a4 4 0 0 1-4 2h-2"/><rect x="2" y="12" width="4" height="6" rx="1.5"/><rect x="18" y="12" width="4" height="6" rx="1.5"/>')
];
const arrowRight = heroIcon('<path d="M4 12h15m-6-6 6 6-6 6"/>');
const arrowUp = heroIcon('<path d="M6 18 18 6m-8 0h8v8"/>');

export function enhanceBusinessStartHome(document, lang) {
  const ui = businessStartCopy[lang];
  document.querySelector('#ai-solutions').insertAdjacentHTML('beforebegin', `
    <article id="business-start-promo" class="qse-start-promo" aria-labelledby="business-start-promo-title">
      ${label}
      <h3 id="business-start-promo-title">${escape(ui.promoTitle)}</h3>
      <p class="qse-start-promo-description">${escape(ui.promoText)}</p>
      <p class="qse-start-promo-prices"><strong>${escape(ui.upfront)}</strong><span aria-hidden="true">·</span><span>${escape(ui.promoPrice)}</span></p>
      <a class="qse-start-button" href="${businessStartPath}">${escape(ui.explore)} <span aria-hidden="true">→</span></a>
    </article>`);
  const faq = document.querySelector('#faq details');
  for (const [question, answer] of ui.faq) {
    const item = faq.cloneNode(true);
    item.querySelector('summary').firstChild.nodeValue = question;
    item.querySelector('summary span').setAttribute('aria-hidden', 'true');
    item.querySelector('p').textContent = answer;
    faq.parentElement.append(item);
  }
}

function renderComparison(ui, lang) {
  const languageIndex = ['ru', 'en', 'et'].indexOf(lang);
  const columns = businessStartPlans.map(plan => `<th scope="col" class="qse-start-${plan.id}">${plan.name}</th>`).join('');
  const cell = value => {
    if (typeof value === 'boolean') {
      return `<span class="${value ? 'qse-start-included' : 'qse-start-unavailable'}" aria-hidden="true">${value ? '✓' : '—'}</span><span class="qse-start-sr-only">${escape(value ? ui.included : ui.unavailable)}</span>`;
    }
    return escape(comparisonValues[value]?.[languageIndex] ?? value);
  };
  const groups = comparisonGroups.map(([labels, rows]) => `<tbody>
      <tr class="qse-start-group"><th scope="rowgroup" colspan="4">${escape(labels[languageIndex])}</th></tr>
      ${rows.map(([rowLabels, values]) => {
        const cells = businessStartPlans.map((plan, index) => {
          const value = values === 'prices' ? euro(plan.euros, lang) : values === 0 ? euro(0, lang) : Array.isArray(values) ? values[index] : values;
          return `<td>${cell(value)}</td>`;
        });
        return `<tr><th scope="row">${escape(rowLabels[languageIndex])}</th>${cells.join('')}</tr>`;
      }).join('')}
    </tbody>`).join('');
  return `<section class="qse-page-section" aria-labelledby="subscription-comparison">
    <h2 id="subscription-comparison">${escape(ui.comparison)}</h2>
    <div class="qse-start-table-wrap"><table class="qse-start-comparison" aria-labelledby="subscription-comparison">
      <colgroup><col class="qse-start-feature-column"><col span="3"></colgroup>
      <thead><tr><th scope="col">${escape(ui.service)}</th>${columns}</tr></thead>
      ${groups}
    </table></div>
  </section>`;
}

function renderAdditionalServices(ui, lang) {
  const languageIndex = ['ru', 'en', 'et'].indexOf(lang);
  return `<section class="qse-page-section" aria-labelledby="subscription-extras">
    <h2 id="subscription-extras">${escape(ui.extrasTitle)}</h2>
    <div class="qse-start-table-wrap"><table aria-labelledby="subscription-extras">
      <thead><tr><th scope="col">${escape(ui.service)}</th><th scope="col">${escape(ui.price)}</th></tr></thead>
      <tbody>${additionalServices.map(([labels, price, hourly]) => {
        const amount = price === undefined ? ui.quote : `${ui.from} ${euro(price, lang)}${hourly ? '/' + ui.hourly : ''}`;
        return `<tr><th scope="row">${escape(labels[languageIndex])}</th><td>${escape(amount)}</td></tr>`;
      }).join('')}</tbody>
    </table></div>
  </section>`;
}

function renderRequestDialog(ui, lang) {
  const form = ui.form;
  const optional = key => `${escape(form[key])} <small>(${escape(form.optional)})</small>`;
  // Netlify registers these fields through the existing project-request contact form.
  return `<dialog class="qse-start-dialog" id="business-start-request" aria-labelledby="business-start-request-title">
    <div class="qse-start-dialog-heading">
      <h2 id="business-start-request-title">${escape(form.title)}</h2>
      <button type="button" class="qse-start-close" data-start-close aria-label="${escape(form.close)}">×</button>
    </div>
    <form method="post" action="/thank-you" data-start-form data-sending="${escape(form.sending)}">
      <input type="hidden" name="form-name" value="project-request">
      <input type="hidden" name="language" value="${lang.toUpperCase()}">
      <input type="hidden" name="budget">
      <div hidden><input type="text" name="bot-field" tabindex="-1" autocomplete="off"></div>
      <div class="qse-start-request-plan">
        <label>${escape(form.package)}
          <select name="project_type" required>
            <option value="">${escape(form.placeholder)}</option>
            ${businessStartPlans.map(plan => `<option value="${escape(businessStartProjectType(plan))}" data-plan="${plan.id}" data-price="${escape(euro(plan.euros, lang) + '/' + ui.month)}">${plan.name}</option>`).join('')}
          </select>
        </label>
        <div><label for="business-start-monthly-price">${escape(form.price)}</label><output id="business-start-monthly-price" aria-live="polite">—</output></div>
      </div>
      <label>${escape(form.name)}<input name="name" type="text" autocomplete="name" required></label>
      <label>${optional('company')}<input name="company" type="text" autocomplete="organization"></label>
      <label>${escape(form.email)}<input name="email" type="email" autocomplete="email" required></label>
      <label>${optional('phone')}<input name="phone" type="tel" autocomplete="tel"></label>
      <label>${optional('comment')}<textarea name="message" rows="2"></textarea></label>
      <p class="qse-start-form-error" role="alert" hidden>${escape(form.error)}</p>
      <button type="submit" class="qse-start-button">${escape(form.send)}</button>
    </form>
    <p class="qse-start-form-success" tabindex="-1" hidden>${escape(form.success)}</p>
  </dialog>`;
}

export function renderBusinessStart(lang) {
  const ui = businessStartCopy[lang];
  const choose = (plan = '') => `<button type="button" class="qse-start-button${plan ? '' : ' qse-start-hero-cta'}" data-select-start-package="${plan}" aria-haspopup="dialog" aria-controls="business-start-request">${escape(ui.choose)}${plan ? '' : arrowRight}</button>`;
  const { euros } = businessStartPlans[0];
  const heroAmount = lang === 'en' ? euro(euros, lang) : euros;
  const heroPeriod = (lang === 'en' ? '' : ' €') + '/' + ui.pricePeriod;
  return `<section class="qse-start-hero" aria-labelledby="subscription-title">
    <div class="qse-start-hero-inner">
      <div class="qse-start-hero-copy">
        <p class="qse-start-hero-label">QSE BUSINESS START</p>
        <h1 id="subscription-title"><span class="qse-start-hero-title">${escape(ui.title)}</span> <span class="qse-start-hero-rate">${escape(ui.fromPrice)} <strong>${heroAmount}</strong><span>${escape(heroPeriod)}</span></span></h1>
        <p class="qse-start-hero-intro">${escape(ui.intro)}</p>
        <p class="qse-start-upfront">${monitor}<strong>${escape(ui.upfront)}</strong></p>
        <ul class="qse-start-highlights">${ui.benefits.map((benefit, index) => `<li>${benefitIcons[index]}<span>${escape(benefit)}</span></li>`).join('')}</ul>
        <div class="qse-start-hero-actions">
          ${choose()}
          <a class="qse-start-hero-details" href="#subscription-plans">${escape(ui.details)}${arrowUp}</a>
        </div>
      </div>
      <div class="qse-start-hero-visual">
        <img class="qse-start-rocket-art" src="/assets/business-start-rocket.webp" width="1254" height="1254" alt="" role="presentation" fetchpriority="high" decoding="sync">
        <img class="qse-start-rocket-logo" src="/assets/q-mark.svg" width="320" height="320" alt="" role="presentation">
        <p class="qse-start-browser-title">${escape(ui.previewTitle)}</p>
        <div class="qse-start-price-preview">
          <p>Business Start</p>
          <p class="qse-start-preview-price"><strong>${euro(euros, lang)}</strong><span>/${escape(ui.pricePeriod)}</span></p>
          ${list(ui.previewBenefits, 'qse-start-preview-benefits')}
        </div>
      </div>
    </div>
  </section>
  <div class="qse-page qse-start-content">
  <section class="qse-page-section" aria-labelledby="subscription-plans">
    <h2 id="subscription-plans">${escape(ui.plansTitle)}</h2>
    <div class="qse-page-grid qse-page-grid--services">
      ${businessStartPlans.map((plan, index) => {
        const [title, description, features] = ui.plans[index];
        return `<article class="qse-page-card qse-start-plan qse-start-${plan.id}" aria-labelledby="subscription-${plan.id}">
          <h3 id="subscription-${plan.id}">${plan.name}</h3>
          <p class="qse-start-plan-price"><strong>${euro(plan.euros, lang)}</strong><span>/${escape(ui.month)}</span></p>
          <p class="qse-start-plan-title">${escape(title)}</p>
          <p>${escape(description)}</p>
          ${list([ui.freeDevelopment, ...features], 'qse-start-features')}
          ${choose(plan.id)}
        </article>`;
      }).join('')}
    </div>
  </section>
  <section class="qse-page-section qse-start-terms" aria-labelledby="subscription-terms">
    <h2 id="subscription-terms">${escape(ui.termsTitle)}</h2>
    ${list(ui.terms, 'qse-start-terms-list')}
  </section>
  ${renderComparison(ui, lang)}
  <section class="qse-page-section" aria-labelledby="subscription-process">
    <h2 id="subscription-process">${escape(ui.processTitle)}</h2>
    <ol class="qse-start-steps">${ui.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
  </section>
  ${renderAdditionalServices(ui, lang)}
  ${renderRequestDialog(ui, lang)}
  </div>`;
}
