// -----------------------------------------------------------------------------
// Dashboard widget: the state of the MiHome plugs, with two shortcuts.
//
// The content is DECLARATIVE (status rows, buttons): the core renders it with
// its own theme and translations. Each WIDGETS entry is keyed by the manifest
// widget `key`, and exposes get() and action() (see index.js).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { setPlugPower } from './devices/index.js';
import { TEXT } from './text.js';

const logger = createLogger({ name: 'widgets' });

export const PLUGS_OVERVIEW_WIDGET = 'plugs_overview';

const ACTIONS = { ALL_OFF: 'all_off', REFRESH: 'refresh' };

// A status component lists a bounded number of rows.
const MAX_ROWS = 12;

async function readDevices(service) {
  if (!service.isConfigured()) {
    return { devices: [], error: TEXT.notConfigured };
  }
  try {
    return { devices: await service.refresh(), error: null };
  } catch (err) {
    logger.warn(`Widget read failed: ${err.message}`);
    // Show the last known states rather than nothing.
    return { devices: service.devices, error: TEXT.cloudError };
  }
}

export const WIDGETS = {
  [PLUGS_OVERVIEW_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${PLUGS_OVERVIEW_WIDGET}`);
      const { devices, error } = await readDevices(service);
      const items = devices.slice(0, MAX_ROWS).map((sub) => ({
        label: sub.label,
        icon: 'zap',
        value: sub.on ? TEXT.on : TEXT.off,
        color: sub.on ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
      }));
      if (error) {
        items.unshift({
          label: 'MiHome',
          icon: 'cloud',
          value: error,
          color: WIDGET_COLORS.DANGER,
        });
      } else if (items.length === 0) {
        items.push({
          label: 'MiHome',
          icon: 'cloud',
          value: TEXT.noDevice,
          color: WIDGET_COLORS.WARNING,
        });
      }
      return {
        ttl_seconds: 60,
        components: [
          { type: 'status', items },
          {
            type: 'button',
            label: {
              en: 'Turn all off',
              fr: 'Tout éteindre',
              de: 'Alle ausschalten',
              es: 'Apagar todo',
            },
            icon: 'power',
            style: 'secondary',
            action: { key: ACTIONS.ALL_OFF },
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    // The core refetches the content after a successful action.
    async action(gladys, { actionKey, service }) {
      logger.info(`onWidgetAction <- ${PLUGS_OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await service.refresh({ force: true });
        return TEXT.refreshed;
      }
      if (actionKey === ACTIONS.ALL_OFF) {
        const devices = await service.refresh({ force: true });
        for (const sub of devices.filter((device) => device.on)) {
          await setPlugPower(gladys, service, sub, false);
        }
        return TEXT.allOff;
      }
      // Throwing acks the action as failed: the message reaches the user.
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/**
 * Freshness nudge: ask the core to re-pull every widget now instead of waiting
 * for the TTL (rate-limited core-side, dropped while disconnected).
 */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
