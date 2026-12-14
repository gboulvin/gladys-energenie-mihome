// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene, declared in the
// manifest `scene_actions` and registered by index.js with `onSceneAction`.
//
// Throwing fails THIS action only (the scene logs it and goes on): a scene
// action is never a condition, the author gates on the declared outputs.
// The scene TRIGGER (`plug_state_changed`) is fired by src/devices/plug.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { findSubdevice, setPlugPower } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Switch a plug on, off, or the other way round.
  async set_plug_power(gladys, { fields, service }) {
    logger.info(`Scene action set_plug_power <- ${fields.device} ${fields.state}`);
    const subdevices = await service.refresh();
    const sub = findSubdevice(gladys, subdevices, fields.device);
    if (!sub) {
      throw new Error(`Unknown MiHome device ${fields.device}`);
    }
    const on = fields.state === 'toggle' ? !sub.on : fields.state === 'on';
    await setPlugPower(gladys, service, sub, on);
    return { state: on ? 'on' : 'off' };
  },

  // Read the cloud now, instead of waiting for the next poll.
  async refresh_plugs(gladys, { service }) {
    const subdevices = await service.refresh({ force: true });
    return { count: subdevices.length };
  },
};
