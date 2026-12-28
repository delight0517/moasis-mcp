import test from 'node:test';
import assert from 'node:assert/strict';
import { serviceStatus } from '../src/status.mjs';

test('reports broken parts, filters unrelated Cloudflare regions, never calls unreadable healthy', async () => {
  const { services } = await serviceStatus(async (url) => {
    if (url.includes('githubstatus')) throw new Error('HTTP 503');
    return {
      status: { indicator: 'minor', description: 'Minor Service Outage' },
      components: [
        { name: 'Workers', status: 'partial_outage' },
        { name: 'Lisbon, Portugal - (LIS)', status: 'under_maintenance' },
        { name: 'Pages', status: 'operational' }
      ]
    };
  });
  assert.equal(services.GitHub.level, 'unknown');
  assert.deepEqual(services.Cloudflare.parts, ['Workers: partial_outage']);
});
