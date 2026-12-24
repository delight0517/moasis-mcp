import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadCatalog, upsertApp, overview } from '../src/catalog.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moasis-'));
process.env.MOASIS_CATALOG_PATH = path.join(dir, 'app_catalog.json');

test('upsert keeps untouched fields and new apps default to private', () => {
  upsertApp('demo', { name: 'Demo', reusable: ['mcp'], priority: 1 });
  upsertApp('demo', { status: 'released' });
  const [app] = loadCatalog().apps;
  assert.equal(app.name, 'Demo');
  assert.equal(app.status, 'released');
  assert.equal(app.visibility, 'private');
  assert.deepEqual(overview([{ appId: 'other' }]).releasesNotInCatalog, ['other']);
});

test('a broken catalog is never overwritten', () => {
  fs.writeFileSync(process.env.MOASIS_CATALOG_PATH, '{oops');
  assert.throws(() => upsertApp('x', { name: 'X' }));
  assert.equal(fs.readFileSync(process.env.MOASIS_CATALOG_PATH, 'utf8'), '{oops');
});
