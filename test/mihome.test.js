import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMihomeClient, normalizeSubdevice, MihomeError } from '../src/mihome.js';
import { createFakeCloud } from './helpers.js';

const make = (cloud) =>
  createMihomeClient({ username: 'me@example.com', apiKey: 'secret', fetchImpl: cloud.fetch });

test('listSubdevices keeps the controllable devices and normalizes them', async () => {
  const cloud = createFakeCloud();
  const list = await make(cloud).listSubdevices();
  assert.deepEqual(
    list.map((s) => [s.id, s.kind, s.on, s.power]),
    [
      ['101', 'control', false, null],
      ['102', 'monitor', true, 1500],
      ['103', 'light', false, null],
    ],
  );
});

test('requests are authenticated with HTTP Basic', async () => {
  const cloud = createFakeCloud();
  await make(cloud).listSubdevices();
  const expected = `Basic ${Buffer.from('me@example.com:secret').toString('base64')}`;
  assert.equal(cloud.requests[0].authorization, expected);
});

test('setPower calls power_on / power_off with the numeric id', async () => {
  const cloud = createFakeCloud();
  const client = make(cloud);
  await client.setPower('101', true);
  await client.setPower('101', false);
  assert.deepEqual(
    cloud.requests.map((r) => [r.path, r.body]),
    [
      ['subdevices/power_on', { id: 101 }],
      ['subdevices/power_off', { id: 101 }],
    ],
  );
});

test('a refused credential and an API error are explained, without the secrets', async () => {
  const cloud = createFakeCloud();
  cloud.failWith = 401;
  await assert.rejects(make(cloud).listSubdevices(), (err) => {
    assert.ok(err instanceof MihomeError);
    assert.match(err.message, /refused the credentials/);
    assert.ok(!err.message.includes('secret'));
    return true;
  });
  cloud.failWith = 500;
  await assert.rejects(make(cloud).listSubdevices(), /MiHome error: nope/);
});

test('a network failure becomes a MihomeError', async () => {
  const client = createMihomeClient({
    username: 'a',
    apiKey: 'b',
    fetchImpl: async () => {
      throw new Error('ECONNREFUSED');
    },
  });
  await assert.rejects(client.listSubdevices(), /unreachable: ECONNREFUSED/);
});

test('normalizeSubdevice names an unlabelled device after its id', () => {
  assert.equal(normalizeSubdevice({ id: 7, device_type: 'control', label: ' ' }).label, 'MiHome 7');
  assert.equal(normalizeSubdevice({ id: 7, device_type: 'thermostat' }), null);
});
