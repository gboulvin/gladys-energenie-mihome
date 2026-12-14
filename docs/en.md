# Energenie MiHome

Control your Energenie MiHome plugs, adapters and light switches from Gladys through the MiHome cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Energenie MiHome** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **MiHome e-mail**: the e-mail of your account on [mihome4u.co.uk](https://mihome4u.co.uk/);
- **API key**: shown in your MiHome account settings (kept secret by Gladys);
- **Refresh interval**: how often the cloud is read, one minute at least.

Save, then use **Test the connection**: the integration tells how many devices it found. The service is cloud only: your Gladys needs Internet access.

## Usage

Every plug (_control_), power monitor (_monitor_) and light switch (_light_) of your account is discovered; other MiHome device types are ignored. Add them from the Discovery tab: each gets an On/Off switch, and the monitors also report their instantaneous power in watts. The states are read at the configured interval; a command from Gladys goes to the cloud right away.

## Scenes and dashboards

- **Trigger: Plug switched**: fired when a plug changes state outside of Gladys (button, MiHome app). Filter on a plug and on the new state; variables: plug name and state.
- **Action: Switch a plug**: on, off or toggle. Output: the resulting state.
- **Action: Refresh the plugs**: reads the cloud now. Output: number of devices.
- **Widget: MiHome plugs**: state of every plug, with buttons to turn everything off or refresh.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-energenie-mihome/issues).
