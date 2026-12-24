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

test('blockers carry an age and metrics keep one row per day', () => {
  upsertApp('demo', { blockers: [{ what: 'review', since: '2026-01-01', nextAction: 'resubmit' }], metric: { date: '2026-01-02', payments: 0 } });
  upsertApp('demo', { metric: { date: '2026-01-02', payments: 1 } });
  const result = overview();
  assert.ok(result.blocked[0].days > 0);
  assert.equal(result.latestMetrics[0].payments, 1);
});

test('a broken catalog is never overwritten', () => {
  fs.writeFileSync(process.env.MOASIS_CATALOG_PATH, '{oops');
  assert.throws(() => upsertApp('x', { name: 'X' }));
  assert.equal(fs.readFileSync(process.env.MOASIS_CATALOG_PATH, 'utf8'), '{oops');
});
