# Grounded Checker

A small, offline checker for support answers against a policy. It returns a verdict and a matching policy excerpt for each sentence or semicolon-separated claim. Built with Node.js 18 or newer and no dependencies.

Try the [live Cloudflare Pages site](https://grounded-checker-id8nxt.pages.dev/).

## Run

From the project directory, run the three examples with one command.

```sh
node cli.js
```

Run the tests.

```sh
npm test
```

Check your own UTF-8 files. Example inputs are included.

```sh
node cli.js --reference examples/policy.txt --answer examples/answer.txt
```

Add `--json` for machine-readable output. Use `node cli.js --help` for options. No install, API key or network access is needed. A nonzero exit code indicates an input or command error. Verdicts are returned in the output.

## Web interface

Run `npm run dev` and open the local address printed in the terminal. The browser interface uses the same checker as the CLI. Text is processed on the device.

## Cloudflare Pages

Run `npm run build` to create the static site in `dist/`. In Pages, import the GitHub repository and choose the production branch `main`. Set the build command to `npm run build` and the build output directory to `dist`. No environment variables are required.

The live site uses Pages Direct Upload. After changes, rebuild and upload the contents of `dist/` again. A Direct Upload project cannot later switch to Git integration. See the [Cloudflare Pages documentation](https://developers.cloudflare.com/pages/get-started/direct-upload/).

## Use as a function

```js
const { check } = require('./checker');
const results = check('Shipping is not free.', 'Shipping is free.');
console.log(results);
```

Each result has `claim`, `verdict`, `evidence` and `reason`. Evidence is a policy excerpt or `null` when no match was found.

## How it works

1. Split the policy and answer at sentence, line and semicolon boundaries.
2. Normalize case, articles, a small set of inflections and common negations.
3. Compare each answer claim to each policy statement in word order. An exact normalized match is `SUPPORTED`. Opposite negation is `CONTRADICTED`. A changed number is `NOT_SUPPORTED`.
4. Ordered word overlap can suggest `PARTIALLY_SUPPORTED`. Unmatched claims are `NOT_SUPPORTED`. Conflicting exact policy statements are also marked `NOT_SUPPORTED` for review.

The three authored examples cover a supported answer, an unsupported addition and a mixed answer. The sample text files demonstrate a contradiction and an unsupported addition. Tests cover examples, partial matches, negation, numbers, input validation and the CLI.

## Limits

This is a lexical baseline for short English statements. It can miss paraphrases, implied restrictions, pronouns and claims joined in one sentence. Overlap can be misleading, and a sentence with several facts receives one verdict. `PARTIALLY_SUPPORTED` is a review hint, not proof that a particular fact is true. Review evidence before relying on a verdict.

## One improvement

Add a small labeled set of real policy and answer pairs, then evaluate a sentence-entailment model against this baseline. This would reveal where paraphrases and qualifiers need better handling.

## Submission notes

**What did you build?** A browser interface, Node.js CLI and function that check answer claims against a policy and show supporting excerpts. The static interface runs on Cloudflare Pages and processes text on the device.

**How did you use the coding agent?** Codex was asked to build and test the checker, document its rules and package the project. The final design uses deterministic matching and leaves model-based inference for future work.

**What would you change with more time?** Build a labeled evaluation set to measure errors on paraphrases and exceptions.
