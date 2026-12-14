import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { deviceExternalId } from '../src/devices/index.js';
import { PLUG_STATE_CHANGED_TRIGGER, publishDeviceStates } from '../src/devices/plug.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { createService } from '../src/service.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeCloud } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);

async function setup() {
  const cloud = createFakeCloud();
  const service = createService({ fetchImpl: cloud.fetch });
  service.configure(normalizeConfig({ username: 'u', api_key: 'k' }));
  const gladys = createFakeGladys();
  const subs = await service.refresh();
  return { cloud, service, gladys, subs };
}

test('set_plug_power switches the plug and returns the declared outputs', async () => {
  const { cloud, service, gladys, subs } = await setup();
  const device = deviceExternalId(gladys, subs[0]);
  const outputs = await SCENE_ACTIONS.set_plug_power(gladys, {
    fields: { device, state: 'on' },
    service,
  });
  assert.deepEqual(outputs, { state: 'on' });
  assert.equal(cloud.subdevices[0].power_state, 1);
  const declared = keysOf(declaration('scene_actions', 'set_plug_power').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key));
  }
});

test('set_plug_power can toggle and turn off', async () => {
  const { cloud, service, gladys, subs } = await setup();
  const device = deviceExternalId(gladys, subs[1]); // the heater is on
  assert.deepEqual(
    await SCENE_ACTIONS.set_plug_power(gladys, { fields: { device, state: 'toggle' }, service }),
    { state: 'off' },
  );
  assert.equal(cloud.subdevices[1].power_state, 0);
  assert.deepEqual(
    await SCENE_ACTIONS.set_plug_power(gladys, { fields: { device, state: 'toggle' }, service }),
    { state: 'on' },
  );
});

test('set_plug_power fails on an unknown device', async () => {
  const { service, gladys } = await setup();
  await assert.rejects(
    SCENE_ACTIONS.set_plug_power(gladys, {
      fields: { device: 'ext:x:plug:9', state: 'on' },
      service,
    }),
    /Unknown MiHome device/,
  );
});

test('refresh_plugs reads the cloud again and counts the devices', async () => {
  const { cloud, service, gladys } = await setup();
  const before = cloud.requests.length;
  const outputs = await SCENE_ACTIONS.refresh_plugs(gladys, { service });
  assert.deepEqual(outputs, { count: 3 });
  assert.equal(cloud.requests.length, before + 1);
});

test('plug_state_changed data only carries keys the trigger declares', async () => {
  const { service, gladys, subs } = await setup();
  await publishDeviceStates(gladys, subs[0]);
  await publishDeviceStates(gladys, { ...subs[0], on: true });
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, PLUG_STATE_CHANGED_TRIGGER);
  const trigger = declaration('scene_triggers', key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} would be dropped by the core`);
    assert.equal(typeof value, 'string');
  }
  const states = trigger.fields.find((f) => f.key === 'state').options.map((o) => o.value);
  assert.ok(states.includes(data.state));
  assert.equal(service.isConfigured(), true);
});

test('the scene action fields match what the handlers read', () => {
  const fields = keysOf(declaration('scene_actions', 'set_plug_power').fields);
  assert.deepEqual(fields, ['device', 'state']);
});
