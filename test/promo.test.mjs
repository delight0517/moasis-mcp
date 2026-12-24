import test from 'node:test';
import assert from 'node:assert/strict';
import { promoDrafts, CHANNELS } from '../src/promo.mjs';

test('drafts only public apps with a pitch and an https link', () => {
  const promo = { pitch: '설명', link: 'https://example.com/', free: true };
  const drafts = promoDrafts({ apps: [
    { id: 'a', name: 'A', visibility: 'public', promo },
    { id: 'b', name: 'B', visibility: 'hidden', promo },
    { id: 'c', name: 'C', visibility: 'private', promo },
    { id: 'd', name: 'D', visibility: 'public' },
  ] });
  assert.equal(drafts.length, CHANNELS.length);
  assert.ok(drafts.every((d) => d.appId === 'a' && d.status === '승인 대기' && d.text.includes(promo.link)));
  assert.ok(!promoDrafts({ apps: [{ id: 'e', name: 'E', visibility: 'public', promo: { ...promo, free: false } }] })[0].text.includes('무료'));
});
