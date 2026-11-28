# Changelog

All notable changes to Charms are recorded here. The format is based on Keep a Changelog, and versions follow Semantic Versioning.

## [Unreleased]

### Added

- Responsive desktop layouts while preserving the designed mobile experience.
- Software requirements, user stories, UML, architecture notes, test plan, and traceability matrix.
- Design tokens decoded from the Figma `fig-kiwi` file (version 106).
- Static Charms demo: welcome, accounts, phone check, farmer and buyer onboarding, directory, profiles, contact, reviewer desk, and demo reset.
- GitHub Actions for lint, types, tests, and Pages at `/Chams/`.
- Screen captures in `docs/screenshots/`.

### Fixed

- Production asset paths now match the GitHub Pages subpath or Vercel root deployment.
- Production CSP no longer blocks screen layout styles; inline style attributes are replaced with stylesheet classes.
- Demo reset leaves the saved document in place when the browser refuses the wipe, instead of showing an empty session that comes back on reload.
- Upload names keep only the file name, with control characters removed.
- WhatsApp and telephone links are built only for a Nigerian number.

### Changed

- Unit coverage for domain, services, data, hooks, and shared controls is gated in CI at 80% statements and 70% branches.
