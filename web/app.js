'use strict';

const byId = id => document.getElementById(id);
const reference = byId('reference');
const answer = byId('answer');
const labels = {
  SUPPORTED: 'Supported',
  PARTIALLY_SUPPORTED: 'Partially supported',
  CONTRADICTED: 'Contradicted',
  NOT_SUPPORTED: 'Not supported'
};
const classes = {
  SUPPORTED: 'supported',
  PARTIALLY_SUPPORTED: 'partial',
  CONTRADICTED: 'contradicted',
  NOT_SUPPORTED: 'unsupported'
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render(results) {
  const counts = Object.fromEntries(Object.keys(labels).map(key => [key, 0]));
  for (const item of results) counts[item.verdict]++;
  byId('result-count').textContent = `${results.length} ${results.length === 1 ? 'claim' : 'claims'}`;
  const summary = byId('summary');
  summary.replaceChildren();
  for (const verdict of Object.keys(labels)) {
    const pill = element('span', `summary-pill ${classes[verdict]}`);
    pill.append(element('strong', '', String(counts[verdict])), document.createTextNode(` ${labels[verdict]}`));
    summary.append(pill);
  }
  const list = byId('claims');
  list.replaceChildren();
  results.forEach((item, index) => {
    const card = element('article', 'claim-card');
    const head = element('div', 'claim-head');
    head.append(element('span', 'claim-number', `CLAIM ${String(index + 1).padStart(2, '0')}`));
    head.append(element('span', `badge ${classes[item.verdict]}`, labels[item.verdict]));
    card.append(head, element('h3', '', item.claim), element('p', 'reason', item.reason));
    if (item.evidence) {
      const evidence = element('div', 'evidence');
      evidence.append(element('span', 'evidence-label', 'REFERENCE EXCERPT'), element('blockquote', '', item.evidence));
      card.append(evidence);
    }
    list.append(card);
  });
}

function run() {
  const error = byId('error');
  try {
    const results = GroundedChecker.check(reference.value, answer.value);
    error.hidden = true;
    render(results);
  } catch (problem) {
    error.textContent = problem.message;
    error.hidden = false;
    byId('result-count').textContent = '';
    byId('summary').replaceChildren();
    byId('claims').replaceChildren();
  }
}

function loadExample(example) {
  reference.value = example.reference;
  answer.value = example.answer;
  run();
}

for (const example of GroundedExamples) {
  const button = element('button', 'example-button', example.name);
  button.type = 'button';
  button.addEventListener('click', () => loadExample(example));
  byId('examples').append(button);
}
byId('check-button').addEventListener('click', run);
loadExample(GroundedExamples[2]);
