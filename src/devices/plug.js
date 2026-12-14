// -----------------------------------------------------------------------------
// Device type: MIHOME PLUG (adapter, monitor adapter or light switch).
//
// One Gladys device per MiHome sub-device, with a binary switch and, for the
// monitoring adapters, a read-only instantaneous power.
//
// The platform id is the MiHome sub-device `id`, never its label (the user can
// rename it in the MiHome app). External ids are forever.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'plug';

// Scene trigger fired when a plug changes state outside of Gladys (physical
// button, MiHome app...). Declared in the manifest `scene_triggers`.
export const PLUG_STATE_CHANGED_TRIGGER = 'plug_state_changed';

export const FEATURE = { ON_OFF: 'on-off', POWER: 'power' };

const POWER_HEARTBEAT_MS = 30 * 60 * 1000;

// 13 A UK socket: 3 kW to 3.68 kW at most.
const MAX_POWER_W = 3680;

export function buildDevice(gladys, sub) {
  const ids = gladys.externalIds(DEVICE_TYPE, sub.id);
  const features = [
    {
      name: 'On/Off',
      external_id: ids.feature(FEATURE.ON_OFF),
      category: DEVICE_FEATURE_CATEGORIES.SWITCH,
      type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
      min: 0,
      max: 1,
      read_only: false,
      has_feedback: true,
      keep_history: true,
    },
  ];
  if (sub.power !== null) {
    features.push({
      name: 'Instantaneous power',
      external_id: ids.feature(FEATURE.POWER),
      category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
      type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.POWER,
      unit: DEVICE_FEATURE_UNITS.WATT,
      min: 0,
      max: MAX_POWER_W,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
  }
  return {
    name: sub.label,
    external_id: ids.device,
    // Polled once a minute at most; the config interval skips polls (index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features,
  };
}

// Last state seen per sub-device id, to tell a change made outside of Gladys.
const lastSeen = new Map();

/** Forget what was seen (new credentials, tests). */
export function resetLastSeen() {
  lastSeen.clear();
}

/** Remember a state we caused ourselves, so it does not fire the trigger. */
export function rememberState(id, on) {
  lastSeen.set(id, on);
}

/**
 * Publish the states of one device and fire `plug_state_changed` when its
 * relay moved since the last read. Resolves `true` when it changed.
 */
export async function publishDeviceStates(gladys, sub) {
  const ids = gladys.externalIds(DEVICE_TYPE, sub.id);
  const previous = lastSeen.get(sub.id);
  lastSeen.set(sub.id, sub.on);

  await gladys.publishState(ids.feature(FEATURE.ON_OFF), sub.on ? 1 : 0);
  if (sub.power !== null) {
    // publishChangedStates only sends a changed value (an idle plug reads 0 W
    // over and over); the heartbeat re-sends it every 30 minutes.
    await gladys.publishChangedStates(
      [{ device_feature_external_id: ids.feature(FEATURE.POWER), state: sub.power }],
      { heartbeat: POWER_HEARTBEAT_MS },
    );
  }

  const changed = previous !== undefined && previous !== sub.on;
  if (changed) {
    // The `device` value is the external_id a `"source": "devices"` filter stores.
    await gladys.publishSceneEvent(PLUG_STATE_CHANGED_TRIGGER, {
      device: ids.device,
      device_name: sub.label,
      state: sub.on ? 'on' : 'off',
    });
  }
  return changed;
}
