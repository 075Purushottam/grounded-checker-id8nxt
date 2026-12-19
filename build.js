'use strict';

const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const name of ['index.html', 'styles.css', 'app.js']) {
  fs.copyFileSync(path.join(__dirname, 'web', name), path.join(output, name));
}
fs.copyFileSync(path.join(__dirname, 'checker.js'), path.join(output, 'checker.js'));
const examples = require('./examples/cases.json');
fs.writeFileSync(path.join(output, 'examples.js'), `globalThis.GroundedExamples = ${JSON.stringify(examples)};\n`);
console.log('Built static site in dist/');
