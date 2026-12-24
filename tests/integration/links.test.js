import assert from 'node:assert/strict';
import test from 'node:test';

test('live API creates a working redirect', {
  skip: process.env.RUN_INTEGRATION !== '1'
}, async () => {
  const origin = process.env.TEST_ORIGIN || 'http://localhost:3000';
  const url = 'https://example.com/linkforge-test';
  const response = await fetch(new URL('/api/links', origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  assert.equal(response.status, 201);
  const { data } = await response.json();
  const path = '/s/' + data.code;
  assert.equal(new URL(data.shortUrl).pathname, path);
  const redirect = await fetch(new URL(path, origin), { redirect: 'manual' });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), url);
});
