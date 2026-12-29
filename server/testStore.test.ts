import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { TestStore } from './testStore.ts';

const DIR = path.join(import.meta.dirname, '..', 'src', 'data');

test('TestStore returns exactly the tests stored in every JSON file', () => {
  const files = fs.readdirSync(DIR).filter((f) => /^codeProblemTests\d*\.json$/.test(f)).map((f) => path.join(DIR, f));
  const store = new TestStore(files);
  const last = new Map<string, string>();
  for (const f of files) {
    const all = JSON.parse(fs.readFileSync(f, 'utf-8')) as Array<{ id: string; tests: unknown[] }>;
    const one = new TestStore([f]);
    for (const p of all) {
      assert.ok(p.tests.length > 0 && one.has(p.id), p.id);
      assert.ok(JSON.stringify(one.get(p.id)) === JSON.stringify(p.tests), p.id);
      last.set(p.id, f);
    }
  }
  for (const id of last.keys()) assert.ok(store.has(id));
  assert.deepEqual(store.get('no-such-problem'), []);
  store.set('mine', [{ stdin: '1', expectedOutput: '1' }]);
  assert.equal(store.has('mine'), true);
  store.delete('mine');
  assert.equal(store.has('mine'), false);
});
