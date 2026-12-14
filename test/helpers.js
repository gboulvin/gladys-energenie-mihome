// Fake MiHome cloud: a fetch implementation backed by an in-memory account.
export function createFakeCloud(initial) {
  const cloud = {
    subdevices: initial ?? [
      { id: 101, label: 'Lamp', device_type: 'control', power_state: 0 },
      { id: 102, label: 'Heater', device_type: 'monitor', power_state: 1, real_power: 1500 },
      { id: 103, label: 'Hall light', device_type: 'light', power_state: 0 },
      { id: 104, label: 'Door sensor', device_type: 'open', power_state: 0 },
    ],
    requests: [],
    failWith: null,
    async fetch(url, options) {
      const path = url.replace('https://mihome4u.co.uk/api/v1/', '');
      const body = JSON.parse(options.body);
      cloud.requests.push({ path, body, authorization: options.headers.Authorization });
      const reply = (status, payload) => ({
        status,
        ok: status < 400,
        json: async () => payload,
      });
      if (cloud.failWith) {
        return reply(cloud.failWith, { status: 'error', message: 'nope' });
      }
      if (path === 'subdevices/list') {
        return reply(200, { status: 'success', data: cloud.subdevices });
      }
      const target = cloud.subdevices.find((s) => s.id === body.id);
      if (!target) {
        return reply(200, { status: 'error', message: 'unknown device' });
      }
      target.power_state = path === 'subdevices/power_on' ? 1 : 0;
      return reply(200, { status: 'success', data: target });
    },
  };
  return cloud;
}
