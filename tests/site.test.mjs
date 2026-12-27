import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('base page', () => {
  assert.match(html, /The Yantra Project/);
  assert.match(html, /<title>The Yantra Project<\/title>/);
  assert.match(html, /rel="icon"[^>]*href="\/favicon-32\.png"/);
  assert.doesNotMatch(html, /reverse|decompil|apk|jadx/i);
});

const section = (id) => html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';

test('projects', () => {
  assert.match(html, /RaidOS/);
  assert.match(html, /Sequencer/);
  assert.equal((html.match(/GPL-3\.0/g) ?? []).length, 1);
  const seq = html.match(/<article[^>]*>(?:(?!<\/article>)[\s\S])*Sequencer[\s\S]*?<\/article>/)[0];
  assert.doesNotMatch(seq, /GPL|MIT|Apache|licen[cs]e/i);
});

test('sections', () => {
  for (const id of ['about', 'projects', 'contribute', 'sponsor', 'contact']) {
    assert.notEqual(section(id), '', `missing section ${id}`);
  }
});

test('sponsor is a placeholder without links', () => {
  assert.match(section('sponsor'), /coming soon/i);
  assert.doesNotMatch(section('sponsor'), /<a /);
});

test('contact mailto', () => {
  assert.match(section('contact'), /mailto:yantra-project@googlegroups\.com/);
});

test('no dead links or leaks', () => {
  assert.doesNotMatch(html, /undefined|href="#"|href=""/);
  assert.doesNotMatch(html, /href="https:\/\/github\.com/);
});

test('creative extras', () => {
  assert.match(html, /class="rot"[^>]*data-words/);
  assert.match(html, /class="[^"]*interlude/);
  assert.match(html, /Instrument mode: off/);
});
