import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePage } from '../src/index.js';

test('empty metadata produces actionable warnings', () => {
  const result = analyzePage({ title: '', description: '', h1: [] });
  assert.equal(result.score, 0);
  assert.equal(result.findings.length, 4);
  assert.ok(result.findings.every(finding => finding.level === 'warning'));
});

test('complete metadata passes all rules', () => {
  const result = analyzePage({ title: 'A practical guide to gardening', description: 'A practical guide to growing herbs in small spaces throughout the year.', h1: ['Gardening guide'], canonical: 'https://example.com/guide' });
  assert.equal(result.score, 100);
});

test('blank headings do not count and multiple headings are flagged', () => {
  const result = analyzePage({ title: '', description: '', h1: [' ', 'First', 'Second'] });
  assert.equal(result.findings.find(finding => finding.id === 'h1')?.level, 'warning');
});
