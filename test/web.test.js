'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { check } = require('../checker');
const cases = require('../examples/cases.json');
const root = path.resolve(__dirname, '..');

test('static build exposes the same checker and examples to the browser', () => {
  execFileSync(process.execPath, ['build.js'], { cwd: root });
  const dist = path.join(root, 'dist');
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  for (const asset of ['styles.css', 'checker.js', 'examples.js', 'app.js']) {
    assert.ok(html.includes(asset));
    assert.ok(fs.existsSync(path.join(dist, asset)));
  }
  const browser = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(dist, 'checker.js'), 'utf8'), browser);
  vm.runInContext(fs.readFileSync(path.join(dist, 'examples.js'), 'utf8'), browser);
  assert.equal(browser.GroundedExamples.length, cases.length);
  for (const example of cases) {
    const actual = browser.GroundedChecker.check(example.reference, example.answer);
    assert.equal(JSON.stringify(actual), JSON.stringify(check(example.reference, example.answer)));
  }
});
