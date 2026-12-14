// -----------------------------------------------------------------------------
// Device registry: turns the MiHome sub-devices into Gladys devices and routes
// the Gladys calls (poll, command, scene action...) back to a sub-device.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { buildDevice, DEVICE_TYPE, FEATURE, publishDeviceStates, rememberState } from './plug.js';

/** The discovery payload for Gladys, one device per MiHome sub-device. */
export function buildDiscoveredDevices(gladys, subdevices) {
  return subdevices.map((sub) => buildDevice(gladys, sub));
}

/** Find the sub-device behind a Gladys device external_id. */
export function findSubdevice(gladys, subdevices, externalId) {
  return subdevices.find((sub) => gladys.externalIds(DEVICE_TYPE, sub.id).device === externalId);
}

/** The external_id of a sub-device. */
export function deviceExternalId(gladys, sub) {
  return gladys.externalIds(DEVICE_TYPE, sub.id).device;
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher. Gladys polls at most once a minute; the
 * refresh interval the user chose (`poll_frequency`, seconds) is applied by
 * skipping the polls in between. Resolves `true` when the device was read,
 * `false` when skipped or unknown. A read that throws is retried at the next
 * poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, service, device, config) {
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    // One cloud request serves every device polled in the same minute.
    const subdevices = await service.refresh();
    const sub = findSubdevice(gladys, subdevices, device.external_id);
    if (!sub) {
      return false;
    }
    await publishDeviceStates(gladys, sub);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/**
 * Switch a plug: send the command, then publish the new state. The state is
 * remembered first so the change we caused does not fire `plug_state_changed`.
 */
export async function setPlugPower(gladys, service, sub, on) {
  await service.setPower(sub.id, on);
  rememberState(sub.id, on);
  await gladys.publishState(
    gladys.externalIds(DEVICE_TYPE, sub.id).feature(FEATURE.ON_OFF),
    on ? 1 : 0,
  );
}
