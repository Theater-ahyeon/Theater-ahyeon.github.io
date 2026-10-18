import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { profile, projects } from './js/data.js?v=21.12-public11';
import { home, about, works, projectDetail } from './js/components.js?v=21.12-public11';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
for (const content of [home(), about(), html, profile.metaSummary]) {
  for (const text of ['360 集团', 'AI 全栈工程师', 'AI Agent']) assert.ok(content.includes(text), text);
}
assert.equal(projects.length, 6);
assert.equal(new Set(projects.map(project => project.image)).size, projects.length);
const cards = works();
for (const project of projects) {
  assert.match(project.image, /^\.\/assets\/projects\/[a-z-]+\.webp$/);
  const bytes = readFileSync(new URL(project.image, import.meta.url));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.ok(bytes.length < 400_000, 'Cover exceeds 400 KB: ' + project.id);
  for (const surface of [cards, projectDetail(project), html]) {
    assert.ok(surface.includes('src="' + project.image + '"'), project.id + ': missing cover');
    assert.ok(surface.includes(project.imageAlt), project.id + ': missing image description');
  }
  assert.ok(projectDetail(project).includes(project.showcase.source), project.id + ': README link missing');
}
assert.equal((cards.match(/loading="lazy"/g) || []).length, projects.length);
assert.equal((cards.match(/AI 生成概念图 · 非应用截图/g) || []).length, projects.length);
assert.ok(projectDetail({ ...projects[0], image: undefined }).includes('repository-exhibit'));
console.log('PASS: profile, six unique WebP covers, cards, details, static fallback and README links.');
