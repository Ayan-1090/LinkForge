import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/server.js';

async function start(t) {
  const server = createApp().listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  return (path, options) => fetch(origin + path, { redirect: 'manual', ...options });
}

function post(request, body) {
  return request('/api/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

async function checkError(response, status) {
  assert.equal(response.status, status);
  const body = await response.json();
  assert.deepEqual(Object.keys(body), ['error']);
  assert.match(body.error, /\S/);
}

test('short links preserve the destination and count redirects only', async t => {
  const request = await start(t);
  const url = 'https://example.com/a%20path?q=one&sort=asc#part';
  const response = await post(request, { url });
  assert.equal(response.status, 201);
  const { data } = await response.json();
  assert.match(data.code, /^[A-Za-z0-9_-]+$/);
  assert.equal(data.url, url);
  assert.equal(data.clicks, 0);
  assert.ok(Number.isFinite(Date.parse(data.createdAt)));
  const path = new URL(data.shortUrl).pathname;
  assert.equal(path, '/s/' + data.code);

  for (let clicks = 0; clicks <= 2; clicks++) {
    const info = await request('/api/links/' + data.code);
    assert.equal(info.status, 200);
    assert.deepEqual(await info.json(), { data: { ...data, clicks } });
    if (clicks === 2) break;
    const redirect = await request(path);
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get('location'), url);
  }
});

test('different destinations receive different codes', async t => {
  const request = await start(t);
  const [first, second] = await Promise.all(
    ['http://example.com/a', 'https://example.com/b'].map(async url => {
      const response = await post(request, { url });
      assert.equal(response.status, 201);
      return (await response.json()).data;
    })
  );
  assert.notEqual(first.code, second.code);
});

test('rejects missing, malformed, unsupported and credentialed URLs', async t => {
  const request = await start(t);
  for (const url of [undefined, null, 42, '', 'relative/path', 'https://',
    'ftp://example.com/', 'javascript:alert(1)', 'https://user:pass@example.com/']) {
    await checkError(await post(request, { url }), 400);
  }
});

test('unknown codes return JSON errors on both routes', async t => {
  const request = await start(t);
  await checkError(await request('/api/links/missing'), 404);
  await checkError(await request('/s/missing'), 404);
});
