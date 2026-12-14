import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { PLUGS_OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createService } from '../src/service.js';
import { normalizeConfig } from '../src/config.js';
import { createFakeCloud } from './helpers.js';

const widget = WIDGETS[PLUGS_OVERVIEW_WIDGET];

function setup(credentials = { username: 'u', api_key: 'k' }) {
  const cloud = createFakeCloud();
  const service = createService({ fetchImpl: cloud.fetch });
  service.configure(normalizeConfig(credentials));
  return { cloud, service, gladys: createFakeGladys() };
}

const get = (gladys, service) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', service });

test('the content lists every plug and is rendered exactly as sent', async () => {
  const { gladys, service } = setup();
  const content = await get(gladys, service);
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.deepEqual(
    status.items.map((i) => [i.label, i.color]),
    [
      ['Lamp', 'neutral'],
      ['Heater', 'success'],
      ['Hall light', 'neutral'],
    ],
  );
});

test('not configured and cloud failure are shown, with valid content', async () => {
  const empty = setup({});
  const notConfigured = await get(empty.gladys, empty.service);
  assert.deepEqual(validateWidgetContent(notConfigured), []);
  assert.equal(notConfigured.components[0].items[0].value.en, 'Not configured');

  const down = setup();
  await down.service.refresh();
  down.cloud.failWith = 500;
  down.service.configure(normalizeConfig({ username: 'u', api_key: 'k' }));
  const content = await get(down.gladys, down.service);
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('every button action is handled and answers a short toast', async () => {
  const { gladys, service, cloud } = setup();
  const buttons = (await get(gladys, service)).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 2);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: {},
      settings: {},
      service,
    });
    assert.ok(message.en && message.en.length <= 200);
  }
  assert.ok(
    cloud.subdevices.every((s) => s.power_state === 0),
    'all_off turned the heater off',
  );
});

test('an unknown widget action fails, so the user sees the error', async () => {
  const { gladys, service } = setup();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, service }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
