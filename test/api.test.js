const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const profiles = require('../models/profileModel');
let server, base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api/profiles';
});
after(() => server.close());

async function request(method, path, status, body) {
  const response = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type'), /application\/json/);
  const data = await response.json();
  if (status >= 400) assert.ok(data.error);
  return data;
}

const input = { name: 'Miras', email: 'miras@example.com', title: 'Student', biography: 'Learning Node.js' };

test('Profile CRUD protects IDs and trims strings', async () => {
  const p = await request('POST', '', 201, { ...input, name: ' Miras ', id: -1, skills: [1] });
  assert.ok(p.id > 0);
  assert.deepEqual(p, { ...input, id: p.id, skills: [] });
  const path = '/' + p.id;
  assert.deepEqual(await request('GET', path, 200), p);
  assert.ok((await request('GET', '', 200)).some(item => item.id === p.id));
  await request('PUT', path, 400, { ...input, name: ' ' });
  assert.deepEqual(await request('GET', path, 200), p);
  const updated = await request('PUT', path, 200, { ...input, title: 'Developer' });
  assert.equal(updated.title, 'Developer');
  await request('DELETE', path, 200);
  await request('GET', path, 404);
});

test('Skills belong to one profile and survive a profile update', async () => {
  const a = '/' + (await request('POST', '', 201, input)).id;
  const b = '/' + (await request('POST', '', 201, input)).id;
  const skill = await request('POST', a + '/skills', 201, { name: 'JS', level: 'Basic' });
  const path = '/skills/' + skill.id;
  await request('GET', b + path, 404);
  await request('DELETE', b + path, 404);
  assert.deepEqual(await request('GET', a + path, 200), skill);
  const updated = await request('PUT', a + path, 200, { name: 'JS', level: 'Advanced' });
  assert.equal(updated.level, 'Advanced');
  assert.deepEqual((await request('PUT', a, 200, input)).skills, [updated]);
  await request('DELETE', a + path, 200);
  assert.deepEqual(await request('GET', a + '/skills', 200), []);
  await request('DELETE', a, 200);
  await request('DELETE', b, 200);
});

test('Invalid fields, malformed JSON, invalid IDs and unknown routes', async () => {
  for (const field of Object.keys(input)) {
    await request('POST', '', 400, { ...input, [field]: null });
  }
  await request('POST', '', 400, { ...input, email: 'bad' });
  await request('POST', '', 400, '{');
  await request('GET', '/abc', 400);
  await request('GET', '/1/unknown', 404);
});

test('Unexpected model failure returns a safe JSON error', async t => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(profiles, 'findAll', () => { throw new Error('private details'); });
  assert.deepEqual(await request('GET', '', 500), { error: 'Internal server error' });
});
