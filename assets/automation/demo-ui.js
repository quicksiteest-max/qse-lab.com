import { QSE_DEMO } from './demo-data.js';
import { QSEEngine } from './demo-engine.js';
import { icon } from './icons.js';

const root = document.querySelector('#qse-automation-demo');
const $ = selector => root.querySelector(selector);
const d = QSE_DEMO[document.documentElement.lang];
let state = QSEEngine.fresh();
let timer;
const phases = {idle:d.ready, running:d.running, paused:d.paused, done:d.done};

function node(tag, name, text) {
  const item = document.createElement(tag);
  item.className = name;
  item.textContent = text;
  return item;
}

function heading(symbol, title) {
  const head = node('div', 'qd-card-head', '');
  head.innerHTML = icon(symbol);
  head.append(node('span', '', title));
  return head;
}

function renderScenario() {
  const [, , symbol, title, sender, message, , , , , , , , , benefit] = scenario();
  $('.qd-input').replaceChildren(heading(symbol, title),
    node('div', 'qd-sender', sender), node('p', 'qd-message', message));
  $('.qd-benefit p').textContent = benefit;
  for (const tab of selectors) {
    tab.setAttribute('aria-pressed', String((tab.dataset.scenario ?? tab.dataset.feature) === state.id));
  }
}

function scenario() {
  return d.scenarios.find(([id]) => id === state.id);
}

function renderResult(data) {
  const record = $('.qd-record');
  if (state.step < 3) {
    record.replaceChildren(node('div', 'qd-placeholder', d.waiting));
    return;
  }
  const card = node('div', 'qd-card', '');
  const list = document.createElement('dl');
  card.append(heading('record', data[6]), node('div', 'qd-id', data[7]), list);
  for (let i = 8; i < (state.step === 4 ? 14 : 12); i += 2) {
    const row = document.createElement('div');
    row.append(node('dt', '', data[i]), node('dd', '', data[i+1]));
    list.append(row);
  }
  if (state.id === 'assistant') card.append(node('p', 'qd-message', data[20]));
  if (state.step === 4) card.append(node('div', 'qd-notice', data[22]));
  record.replaceChildren(card);
}

function render() {
  const {step, phase} = state;
  const active = phase === 'running' || phase === 'paused';
  const data = scenario();
  $('.qd-status').textContent = phases[phase] + ' · ' + step + '/4';
  $('.qd-status').dataset.phase = phase;
  $('.qd-progress i').style.width = step * 25 + '%';
  $('.qd-primary').textContent = phase === 'done' ? d.again : d.run;
  $('.qd-primary').disabled = active;
  $('.qd-pause').textContent = phase === 'paused' ? d.resume : d.pause;
  $('.qd-pause').disabled = !active;
  $('.qd-reset').disabled = phase === 'idle';

  const steps = $('.qd-steps');
  steps.replaceChildren();
  for (let i = 0; i < 4; i++) {
    const item = node('li', 'qd-step', '');
    const complete = i < step;
    const current = i === step && active;
    item.dataset.state = complete ? 'complete' : current ? 'active' : 'waiting';
    if (current) item.setAttribute('aria-current', 'step');
    const mark = node('span', 'qd-step-icon', complete ? '✓' : i+1);
    mark.setAttribute('aria-hidden', 'true');
    const text = document.createElement('div');
    text.append(node('strong', '', data[15+2*i]));
    if (complete) text.append(node('small', '', data[16+2*i]));
    item.append(mark, text);
    steps.append(item);
  }
}

function dispatch(action, id) {
  clearTimeout(timer);
  const previous = state;
  state = QSEEngine.reduce(state, action, id);
  if (action === 'select') renderScenario();
  if (previous.step !== state.step || action === 'select') renderResult(scenario());
  render();
  if (state.phase === 'running') timer = setTimeout(() => dispatch('tick'), 1100);
}

const selectors = root.querySelectorAll('.qd-tab, .qd-feature');
for (const tab of selectors) {
  tab.addEventListener('click', () => dispatch('select', tab.dataset.scenario ?? tab.dataset.feature));
}
$('.qd-primary').addEventListener('click', () => dispatch('run'));
$('.qd-pause').addEventListener('click', () => dispatch(state.phase === 'paused' ? 'resume' : 'pause'));
$('.qd-reset').addEventListener('click', () => dispatch('reset'));
window.addEventListener('pagehide', () => {
  if (state.phase === 'running') dispatch('pause');
});
dispatch('select', state.id);
$('[data-interactive]').hidden = false;
