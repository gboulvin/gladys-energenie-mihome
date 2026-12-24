# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- Energenie MiHome cloud integration: plugs, power-monitoring adapters and light switches of a MiHome account are discovered, switched from Gladys, and polled (the monitors report their power in watts).
- Scene trigger `plug_state_changed`, scene actions `set_plug_power` and `refresh_plugs`, dashboard widget `plugs_overview`, and a "Test the connection" button.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Changed

- Checked `@gladysassistant/integration-sdk`: `0.16.1` is already the latest version.

### Removed

- The template demonstration devices, the Open-Meteo example and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-energenie-mihome/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-energenie-mihome/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-energenie-mihome/releases/tag/v1.1.0
