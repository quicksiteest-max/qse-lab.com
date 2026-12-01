const dialog = document.querySelector('#business-start-request');
const form = dialog.querySelector('[data-start-form]');
const packageSelect = form.elements.project_type;
const price = form.querySelector('output');
const submit = form.querySelector('[type="submit"]');
const close = dialog.querySelector('[data-start-close]');
const success = dialog.querySelector('.qse-start-form-success');
const error = form.querySelector('.qse-start-form-error');
const submitLabel = submit.textContent;

function updatePrice() {
  const monthlyPrice = packageSelect.selectedOptions[0].dataset.price ?? '';
  form.elements.budget.value = monthlyPrice;
  price.textContent = monthlyPrice || '—';
}

for (const button of document.querySelectorAll('[data-select-start-package]')) {
  button.addEventListener('click', () => {
    packageSelect.value = [...packageSelect.options].find(option => option.dataset.plan === button.dataset.selectStartPackage)?.value ?? '';
    updatePrice();
    form.hidden = false;
    success.hidden = true;
    error.hidden = true;
    dialog.showModal();
    (packageSelect.value ? form.elements.name : packageSelect).focus();
  });
}

packageSelect.addEventListener('change', updatePrice);
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('cancel', event => {
  if (submit.disabled) event.preventDefault();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  updatePrice();
  const body = new URLSearchParams(new FormData(form));
  submit.disabled = true;
  close.disabled = true;
  submit.textContent = form.dataset.sending;
  form.setAttribute('aria-busy', 'true');
  error.hidden = true;
  try {
    const response = await fetch(form.action, { method: 'POST', body, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Form submission failed');
    form.reset();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  } catch {
    error.hidden = false;
  } finally {
    form.removeAttribute('aria-busy');
    submit.disabled = false;
    close.disabled = false;
    submit.textContent = submitLabel;
    if (!error.hidden) submit.focus();
  }
});
