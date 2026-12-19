'use strict';

// Deliberately small, auditable rules for short English policy statements.
const FORMS = new Map(Object.entries({
  refunds: 'refund', refunded: 'refund', returning: 'return', returned: 'return',
  returns: 'return', items: 'item', customers: 'customer', orders: 'order',
  fees: 'fee', labels: 'label', days: 'day', weeks: 'week', months: 'month',
  hours: 'hour', may: 'can'
}));
const OMIT = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'of']);

function claims(text) {
  // Sentence, line and semicolon boundaries keep the original wording for display.
  return (text.match(/(?:[^.!?;\n]|\.(?=\d))+(?:[.!?;]+|(?=\n|$))/g) || [])
    .map(part => part.trim()).filter(part => /[\p{L}\p{N}]/u.test(part));
}

function tokens(text) {
  const normalized = text.toLowerCase().replace(/[’‘]/g, "'")
    .replace(/\bnon[-\s]+refundable\b/g, 'not refundable')
    .replace(/\bcannot\b|\bcan't\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\b(\w+)n't\b/g, '$1 not');
  return (normalized.match(/[$£€]|\d+(?:\.\d+)?|[\p{L}]+/gu) || [])
    .filter(word => !OMIT.has(word)).map(word => FORMS.get(word) || word);
}

const equal = (a, b) => a.length === b.length && a.every((word, i) => word === b[i]);
const number = word => /^\d+(?:\.\d+)?$/.test(word);

function similarity(a, b) {
  // Ordered overlap is used only to suggest evidence for a partial match.
  const row = Array(b.length + 1).fill(0);
  for (const x of a) {
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const previous = row[j];
      row[j] = x === b[j - 1] ? diagonal + 1 : Math.max(row[j], row[j - 1]);
      diagonal = previous;
    }
  }
  return row[b.length];
}

function compare(answer, reference) {
  if (!answer.length || !reference.length) return null;
  if (equal(answer, reference)) return { verdict: 'SUPPORTED', reason: 'Matches a reference statement.' };
  const withoutNot = words => words.filter(word => word !== 'not');
  const notCount = words => words.filter(word => word === 'not').length;
  if (Math.abs(notCount(answer) - notCount(reference)) === 1 &&
      equal(withoutNot(answer), withoutNot(reference))) {
    return { verdict: 'CONTRADICTED', reason: 'The matching statement has opposite negation.' };
  }
  if (answer.length === reference.length && answer.some((word, i) => word !== reference[i]) &&
      answer.every((word, i) => word === reference[i] || (number(word) && number(reference[i])))) {
    return { verdict: 'NOT_SUPPORTED', reason: 'The matching statement uses a different number.' };
  }
  const shared = similarity(answer, reference);
  const coverage = shared / answer.length;
  if (shared >= 2 && coverage >= 0.5) {
    return { verdict: 'PARTIALLY_SUPPORTED', reason: 'Some wording matches, but the whole claim does not.', score: coverage };
  }
  return null;
}

/** Return one verdict and, when available, a reference excerpt per claim. */
function check(reference, answer) {
  if (typeof reference !== 'string' || !reference.trim() || typeof answer !== 'string' || !answer.trim()) {
    throw new TypeError('Reference and answer must be non-empty strings.');
  }
  const statements = claims(reference).map(text => ({ text, words: tokens(text) }));
  const results = claims(answer).map(claim => {
    const words = tokens(claim);
    const matches = statements.map(statement => {
      const result = compare(words, statement.words);
      return result && { ...result, evidence: statement.text };
    }).filter(Boolean);
    const rank = { SUPPORTED: 4, CONTRADICTED: 3, NOT_SUPPORTED: 2, PARTIALLY_SUPPORTED: 1 };
    matches.sort((a, b) => rank[b.verdict] - rank[a.verdict] || (b.score || 0) - (a.score || 0));
    if (matches.some(m => m.verdict === 'SUPPORTED') && matches.some(m => m.verdict === 'CONTRADICTED')) {
      return { claim, verdict: 'NOT_SUPPORTED', evidence: null, reason: 'The reference contains conflicting statements.' };
    }
    const best = matches[0];
    return best ? { claim, verdict: best.verdict, evidence: best.evidence, reason: best.reason }
      : { claim, verdict: 'NOT_SUPPORTED', evidence: null, reason: 'No matching reference statement found.' };
  });
  if (!results.length || !statements.length) throw new TypeError('Reference and answer must contain words or numbers.');
  return results;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { check };
else globalThis.GroundedChecker = { check };
