// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration (Energenie MiHome, cloud).
//
// This file only wires the SDK to the modules: handlers are registered BEFORE
// connect(). The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN and
// GLADYS_INTEGRATION_SELECTOR from the environment.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import {
  buildDiscoveredDevices,
  createPoller,
  findSubdevice,
  setPlugPower,
} from './src/devices/index.js';
import { resetLastSeen } from './src/devices/plug.js';
import { createService } from './src/service.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { TEXT } from './src/text.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const service = createService();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

function applyConfig(raw) {
  config = normalizeConfig(raw);
  service.configure(config);
  resetLastSeen();
}

// Read the cloud and (re)publish the devices; reflect the outcome in Gladys.
async function syncDevices() {
  if (!service.isConfigured()) {
    await gladys.setConnectionStatus(false, TEXT.missingCredentials);
    return;
  }
  try {
    const subdevices = await service.refresh({ force: true });
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, subdevices));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error(`MiHome synchronisation failed: ${err.message}`);
    await gladys.setConnectionStatus(false, TEXT.initFailed).catch(() => {});
  }
  refreshWidgets(gladys);
}

// --- Discovery -----------------------------------------------------------------
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the MiHome account');
  const subdevices = await service.refresh({ force: true });
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, subdevices));
});

// --- Command: the user switches a plug ---------------------------------------
gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  const subdevices = service.devices.length > 0 ? service.devices : await service.refresh();
  const sub = findSubdevice(gladys, subdevices, device.external_id);
  if (!sub) {
    // Throw: the SDK sends a success:false acknowledgement to Gladys.
    throw new Error(`No MiHome device for ${device.external_id}`);
  }
  await setPlugPower(gladys, service, sub, value === 1);
  refreshWidgets(gladys);
});

// --- Polling (the interval of the config is applied by the poller) -----------
const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  if (await pollDevice(gladys, service, device, config)) {
    refreshWidgets(gladys);
  }
});

// --- Manifest action: "Test the connection" button -----------------------------
gladys.onAction('test_connection', async () => {
  if (!service.isConfigured()) {
    return TEXT.missingCredentials;
  }
  const subdevices = await service.refresh({ force: true });
  return TEXT.connectionOk(subdevices.length);
});

// --- Scene actions and dashboard widgets -------------------------------------
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, service }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, service }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, service }),
  );
}

// --- Configuration updated by the user ---------------------------------------
gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  applyConfig(newConfig);
  await syncDevices();
});

// --- Connection lifecycle ----------------------------------------------------
gladys.on('connected', async () => {
  try {
    applyConfig(await gladys.getConfig());
    await syncDevices();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys.setConnectionStatus(false, TEXT.initFailed).catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Energenie MiHome integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
