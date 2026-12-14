// -----------------------------------------------------------------------------
// Shared state of the integration: the MiHome client built from the config and
// a short-lived cache of the sub-devices.
//
// Gladys polls every device on its own, but the cloud returns ALL the devices
// in one call: the cache (and the shared in-flight request) turns N polls into
// one request, which keeps the integration polite with the MiHome servers.
// -----------------------------------------------------------------------------

import { createMihomeClient, MihomeError } from './mihome.js';

const CACHE_MAX_AGE_MS = 15_000;

export function createService({ fetchImpl } = {}) {
  let client = null;
  let devices = [];
  let fetchedAt = 0;
  let inflight = null;

  return {
    /** (Re)build the client from the config; drops the cached devices. */
    configure(config) {
      devices = [];
      fetchedAt = 0;
      inflight = null;
      client =
        config.username && config.api_key
          ? createMihomeClient({ username: config.username, apiKey: config.api_key, fetchImpl })
          : null;
    },

    isConfigured() {
      return client !== null;
    },

    /** Last known devices, without any request. */
    get devices() {
      return devices;
    },

    /** The devices, read from the cloud unless the cache is fresh. */
    async refresh({ force = false } = {}) {
      if (!client) {
        throw new MihomeError('MiHome credentials are not configured');
      }
      if (!force && Date.now() - fetchedAt < CACHE_MAX_AGE_MS) {
        return devices;
      }
      if (!inflight) {
        const current = client;
        inflight = current
          .listSubdevices()
          .then((list) => {
            // A configure() during the request makes this answer stale.
            if (current === client) {
              devices = list;
              fetchedAt = Date.now();
            }
            return list;
          })
          .finally(() => {
            inflight = null;
          });
      }
      return inflight;
    },

    /** Switch a device and mirror it in the cache. */
    async setPower(id, on) {
      if (!client) {
        throw new MihomeError('MiHome credentials are not configured');
      }
      await client.setPower(id, on);
      devices = devices.map((device) => (device.id === id ? { ...device, on } : device));
    },
  };
}
