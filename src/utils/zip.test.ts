import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crc32, makeZip } from './zip.ts';

test('crc32 matches the standard check value', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('makeZip output can be listed and extracted by unzip', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zip-'));
  const file = path.join(dir, 'a.zip');
  fs.writeFileSync(file, makeZip([{ name: 'Test01/BAI.INP', content: '3\n1 2 3\n' }, { name: 'Test01/BAI.OUT', content: '6\n' }]));
  try {
    const out = execFileSync('unzip', ['-p', file, 'Test01/BAI.INP']).toString();
    assert.equal(out, '3\n1 2 3\n');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') t.skip('unzip not installed');
    else throw err;
  }
});
