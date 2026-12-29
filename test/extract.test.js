import test from 'node:test'; import assert from 'node:assert/strict'; import { extractSkills } from '../src/extract.js';
test('aliases map to canonical skills',()=>{const f=extractSkills('ReactJS with Node and Postgres');assert.equal(f.get('React').mentions,1);assert.equal(f.get('Node.js').mentions,1);assert.equal(f.get('PostgreSQL').mentions,1);});
test('word boundaries prevent false matches',()=>assert.equal(extractSkills('reaction').has('React'),false));

test('extracts modern Angular separately from legacy AngularJS', () => {
  const modern = extractSkills('Requirements:\nExperience with Angular and TypeScript.');
  assert.equal(modern.get('Angular').mentions, 1);
  assert.equal(modern.get('Angular').requirementMentions, 1);
  assert.equal(modern.has('AngularJS'), false);
  const legacy = extractSkills('Maintain AngularJS applications.');
  assert.equal(legacy.get('AngularJS').mentions, 1);
  assert.equal(legacy.has('Angular'), false);
});
