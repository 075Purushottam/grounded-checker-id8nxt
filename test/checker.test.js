'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const { check } = require('../checker');
const cases = require('../examples/cases.json');
const root = path.resolve(__dirname, '..');

for (const example of cases) {
  test(`example: ${example.name}`, () => {
    const results = check(example.reference, example.answer);
    assert.deepEqual(results.map(result => result.verdict), example.expected);
    for (const result of results) assert.ok(result.claim && result.reason);
  });
}

test('flags a matching claim with extra detail as partial', () => {
  const [result] = check('Refunds are available within 30 days.', 'Refunds are available within 30 days automatically.');
  assert.equal(result.verdict, 'PARTIALLY_SUPPORTED');
  assert.equal(result.evidence, 'Refunds are available within 30 days.');
});

test('a changed number is not supported', () => {
  const [result] = check('Refunds are available within 30 days.', 'Refunds are available within 60 days.');
  assert.equal(result.verdict, 'NOT_SUPPORTED');
  assert.match(result.reason, /number/);
});

test('handles non-refundable and contradictory reference statements', () => {
  assert.equal(check('Shipping fees are non-refundable.', 'Shipping fees are refundable.')[0].verdict, 'CONTRADICTED');
  assert.equal(check('Shipping is free. Shipping is not free.', 'Shipping is free.')[0].verdict, 'NOT_SUPPORTED');
});

test('keeps decimal numbers intact and splits semicolons', () => {
  const results = check('The fee is $2.50. Returns are free.', 'The fee is $2.50; Returns are free.');
  assert.deepEqual(results.map(result => result.verdict), ['SUPPORTED', 'SUPPORTED']);
});

test('rejects empty input', () => {
  assert.throws(() => check('', 'An answer.'), TypeError);
  assert.throws(() => check('A policy.', '  '), TypeError);
  assert.throws(() => check('A policy.', '...'), TypeError);
});

test('CLI demo produces machine-readable verdicts', () => {
  const output = execFileSync(process.execPath, ['cli.js', '--demo', '--json'], { cwd: root, encoding: 'utf8' });
  const results = JSON.parse(output);
  assert.equal(results.length, 3);
  assert.deepEqual(results[2].claims.map(claim => claim.verdict), ['SUPPORTED', 'CONTRADICTED']);
});

test('CLI reads custom files and reports invalid arguments', () => {
  const output = execFileSync(process.execPath, ['cli.js', '--reference', 'examples/policy.txt', '--answer', 'examples/answer.txt', '--json'], { cwd: root, encoding: 'utf8' });
  assert.equal(JSON.parse(output)[0].claims[0].verdict, 'SUPPORTED');
  const invalid = spawnSync(process.execPath, ['cli.js', '--reference'], { cwd: root, encoding: 'utf8' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Missing file/);
});
