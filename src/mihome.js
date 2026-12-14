// -----------------------------------------------------------------------------
// Client of the Energenie MiHome cloud API (https://mihome4u.co.uk/api/v1).
//
// Every call is a POST with a JSON body, authenticated with HTTP Basic: the
// MiHome account e-mail and the API key shown in the account settings. The API
// answers `{ status: "success", data }` or `{ status: "error", message }`.
//
// The `fetch` implementation is injectable so the tests never touch the network.
// -----------------------------------------------------------------------------

export const MIHOME_API_URL = 'https://mihome4u.co.uk/api/v1';

const REQUEST_TIMEOUT_MS = 10_000;

// MiHome `device_type` values this integration turns into Gladys devices:
// a remote-controlled adapter ("control"), a power-monitoring adapter
// ("monitor") and a light switch ("light"). Sensors, thermostats... are ignored.
export const SUPPORTED_KINDS = ['control', 'monitor', 'light'];

export class MihomeError extends Error {}

/**
 * Turn one raw `subdevices/list` entry into the shape the integration uses,
 * or `null` for a device type it does not drive.
 * @param {Record<string, unknown>} raw
 */
export function normalizeSubdevice(raw) {
  const kind = String(raw?.device_type ?? '');
  if (raw?.id === undefined || raw.id === null || !SUPPORTED_KINDS.includes(kind)) {
    return null;
  }
  const id = String(raw.id);
  const power = Number(raw.real_power);
  return {
    id,
    label: String(raw.label ?? '').trim() || `MiHome ${id}`,
    kind,
    on: Number(raw.power_state) === 1 || raw.power_state === true,
    // Only the monitor adapters measure a power; a null hides the feature.
    power: kind === 'monitor' && raw.real_power != null && Number.isFinite(power) ? power : null,
  };
}

export function createMihomeClient({ username, apiKey, fetchImpl = globalThis.fetch }) {
  const authorization = `Basic ${Buffer.from(`${username}:${apiKey}`).toString('base64')}`;

  async function call(path, body = {}) {
    let response;
    try {
      response = await fetchImpl(`${MIHOME_API_URL}/${path}`, {
        method: 'POST',
        headers: { Authorization: authorization, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      // Never include the request (credentials) in the message.
      throw new MihomeError(`MiHome cloud unreachable: ${err.message}`);
    }
    if (response.status === 401 || response.status === 403) {
      throw new MihomeError('MiHome refused the credentials (check the e-mail and the API key)');
    }
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new MihomeError(`MiHome answered an unreadable response (HTTP ${response.status})`);
    }
    if (!response.ok || payload?.status !== 'success') {
      throw new MihomeError(`MiHome error: ${payload?.message ?? `HTTP ${response.status}`}`);
    }
    return payload.data;
  }

  return {
    /** All the supported sub-devices of the account. */
    async listSubdevices() {
      const data = await call('subdevices/list');
      return (Array.isArray(data) ? data : []).map(normalizeSubdevice).filter(Boolean);
    },
    async setPower(id, on) {
      await call(on ? 'subdevices/power_on' : 'subdevices/power_off', { id: Number(id) });
    },
  };
}
