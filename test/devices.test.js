import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  createPoller,
  deviceExternalId,
  findSubdevice,
  setPlugPower,
} from '../src/devices/index.js';
import { PLUG_STATE_CHANGED_TRIGGER, resetLastSeen } from '../src/devices/plug.js';
import { createService } from '../src/service.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeCloud } from './helpers.js';

const config = normalizeConfig({ username: 'me@example.com', api_key: 'k' });

function setup() {
  const cloud = createFakeCloud();
  const service = createService({ fetchImpl: cloud.fetch });
  service.configure(config);
  return { cloud, service, gladys: createFakeGladys() };
}

beforeEach(() => resetLastSeen());

test('Gladys accepts the discovery payload, with one device per supported sub-device', async () => {
  const { service, gladys } = setup();
  const devices = buildDiscoveredDevices(gladys, await service.refresh());
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 3);
  assert.deepEqual(
    devices.map((d) => d.name),
    ['Lamp', 'Heater', 'Hall light'],
  );
});

test('only the monitor adapters get a power feature', async () => {
  const { service, gladys } = setup();
  const devices = buildDiscoveredDevices(gladys, await service.refresh());
  assert.deepEqual(
    devices.map((d) => d.features.length),
    [1, 2, 1],
  );
});

test('every feature carries the columns Gladys needs to create it', async () => {
  const { service, gladys } = setup();
  for (const device of buildDiscoveredDevices(gladys, await service.refresh())) {
    for (const feature of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
      }
      assert.ok(feature.min <= feature.max);
    }
  }
});

test('external ids are built from the MiHome id, not the label', async () => {
  const { service, gladys, cloud } = setup();
  const [before] = buildDiscoveredDevices(gladys, await service.refresh());
  cloud.subdevices[0].label = 'Renamed';
  const [after] = buildDiscoveredDevices(gladys, await service.refresh({ force: true }));
  assert.equal(after.name, 'Renamed');
  assert.equal(after.external_id, before.external_id);
  assert.match(after.external_id, /:101$/);
});

test('findSubdevice routes an external_id back to its sub-device', async () => {
  const { service, gladys } = setup();
  const subs = await service.refresh();
  assert.equal(findSubdevice(gladys, subs, deviceExternalId(gladys, subs[1])).id, '102');
  assert.equal(findSubdevice(gladys, subs, 'ext:x:plug:nope'), undefined);
});

test('setPlugPower commands the cloud and publishes the state', async () => {
  const { service, gladys, cloud } = setup();
  const [lamp] = await service.refresh();
  await setPlugPower(gladys, service, lamp, true);
  assert.equal(cloud.subdevices[0].power_state, 1);
  assert.equal(service.devices[0].on, true);
  assert.equal(gladys.fake.states.at(-1).state, 1);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'our own command fires no trigger');
});

test('the poller publishes states, and fires plug_state_changed on an outside change', async () => {
  const { service, gladys, cloud } = setup();
  const subs = await service.refresh();
  const device = { external_id: deviceExternalId(gladys, subs[0]) };
  const poll = createPoller();
  const fast = { ...config, poll_frequency: 0 };

  assert.equal(await poll(gladys, service, device, fast), true);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read is no change');

  cloud.subdevices[0].power_state = 1; // someone pressed the button
  await service.refresh({ force: true });
  await poll(gladys, service, device, fast);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, PLUG_STATE_CHANGED_TRIGGER);
  assert.deepEqual(gladys.fake.sceneEvents[0].data, {
    device: device.external_id,
    device_name: 'Lamp',
    state: 'on',
  });

  await poll(gladys, service, device, fast);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'no change, no event');
});

test('the poller honours the refresh interval and retries a failed read', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const { service, gladys, cloud } = setup();
  const subs = await service.refresh();
  const device = { external_id: deviceExternalId(gladys, subs[0]) };
  const poll = createPoller();
  const slow = { ...config, poll_frequency: 300 };

  assert.equal(await poll(gladys, service, device, slow), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, service, device, slow), false, 'not due yet');
  t.mock.timers.tick(250_000);
  cloud.failWith = 500;
  await assert.rejects(poll(gladys, service, device, slow));
  cloud.failWith = null;
  assert.equal(await poll(gladys, service, device, slow), true, 'retried at the next poll');
});

test('one cloud request serves the devices polled together', async () => {
  const { service, gladys, cloud } = setup();
  const subs = await service.refresh();
  const poll = createPoller();
  for (const sub of subs) {
    await poll(gladys, service, { external_id: deviceExternalId(gladys, sub) }, config);
  }
  assert.equal(cloud.requests.filter((r) => r.path === 'subdevices/list').length, 1);
});

test('without credentials the service refuses to talk to the cloud', async () => {
  const service = createService({ fetchImpl: createFakeCloud().fetch });
  service.configure(normalizeConfig());
  assert.equal(service.isConfigured(), false);
  await assert.rejects(service.refresh(), /not configured/);
});
