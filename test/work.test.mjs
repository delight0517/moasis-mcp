import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addWork } from '../src/work.mjs';

test('adds and replaces drafts by id and rejects unknown kinds', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'work-'));
  process.env.MOASIS_CATALOG_PATH = path.join(dir, 'app_catalog.json');
  addWork({ id: '1', kind: 'mail', target: 'a@example.com', text: 'a' });
  assert.equal(addWork({ id: '1', kind: 'mail', target: 'a@example.com', text: 'b' }).count, 1);
  assert.throws(() => addWork({ id: '2', kind: 'run', target: 'x', text: 'y' }));
});
