import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const section = (id) => html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';

test('base page', () => {
  assert.match(html, /<title>The Yantra Project<\/title>/);
  assert.match(html, /rel="icon"[^>]*href="\/favicon-32\.png"/);
  assert.match(html, /alt="The Yantra Project"/);
  assert.doesNotMatch(html, /reverse[- ]engineer|decompil|\bapk\b|jadx/i);
});

test('sections', () => {
  for (const id of ['hero', 'about', 'projects', 'contribute', 'sponsor', 'contact']) {
    assert.notEqual(section(id), '', `missing section ${id}`);
  }
});

test('projects are the real ones', () => {
  const p = section('projects');
  assert.match(p, /RaidOS/);
  assert.match(p, /Sequencer/);
  assert.match(p, /TVS Raider 125/);
  assert.match(p, /todo\.txt/);
  const seq = p.match(/<article[^>]*>(?:(?!<\/article>)[\s\S])*Sequencer[\s\S]*?<\/article>/)[0];
  assert.doesNotMatch(seq, /GPL|MIT|Apache|licen[cs]e/i);
  assert.match(seq, /Repository coming soon/);
  const specs = JSON.parse(html.match(/id="project-specs">([\s\S]*?)<\/script>/)[1]);
  assert.equal(specs.sequencer.url, null);
  assert.doesNotMatch(JSON.stringify(specs.sequencer), /GPL|licen[cs]e/i);
});

test('no invented claims', () => {
  assert.doesNotMatch(html, /hello@yantra\.project|\$10\b|\$50\b|\$250|make test|Vendor Lock|github\.com\/sponsors|Message received/i);
});

test('sponsor is a placeholder', () => {
  const s = section('sponsor');
  assert.match(s, /coming soon/i);
  assert.doesNotMatch(s, /https?:\/\//);
});

test('contact uses the real email', () => {
  assert.match(section('contact'), /mailto:yantra-project@googlegroups\.com/);
});

test('no dead links or leaks', () => {
  assert.doesNotMatch(html, /undefined|href="#"|href=""/);
});

test('theme toggle and modal present', () => {
  assert.match(html, /id="theme-toggle"/);
  assert.match(html, /id="project-modal"/);
});
