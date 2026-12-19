'use strict';

const fs = require('node:fs');
const { check } = require('./checker');
const cases = require('./examples/cases.json');

const usage = `Usage:
  node cli.js                       Run the three example cases
  node cli.js --demo [--json]       Run examples, optionally as JSON
  node cli.js --reference FILE --answer FILE [--json]
  node cli.js --help

Files must be UTF-8 text. Verdicts do not affect the exit code.`;

function main(args) {
  if (args.includes('--help') || args.includes('-h')) { console.log(usage); return; }
  let reference, answer, json = false, demo = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') json = true;
    else if (arg === '--demo') demo = true;
    else if (arg === '--reference' || arg === '--answer') {
      const value = args[++i];
      if (!value || value.startsWith('--')) throw new Error(`Missing file after ${arg}.`);
      if (arg === '--reference') reference = value; else answer = value;
    } else throw new Error(`Unknown option: ${arg}`);
  }
  if ((reference || answer) && (demo || !reference || !answer)) {
    throw new Error('Provide both --reference and --answer, or use --demo.');
  }
  const results = reference ? [{ name: 'Input', claims: check(fs.readFileSync(reference, 'utf8'), fs.readFileSync(answer, 'utf8')) }]
    : cases.map(item => ({ name: item.name, claims: check(item.reference, item.answer) }));
  if (json) console.log(JSON.stringify(results, null, 2));
  else for (const result of results) {
    console.log(`\n${result.name}`);
    for (const item of result.claims) {
      console.log(`  ${item.verdict}  ${item.claim}`);
      console.log(`    ${item.reason}`);
      if (item.evidence) console.log(`    Reference: ${item.evidence}`);
    }
  }
}

try { main(process.argv.slice(2)); }
catch (error) { console.error(`Error: ${error.message}\n${usage}`); process.exitCode = 1; }
