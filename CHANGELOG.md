# Changelog

All notable changes to Charms are recorded here. The format is based on Keep a Changelog, and versions follow Semantic Versioning.

## [Unreleased]

### Added

- Required farm address on farmer details; shown on the public profile and used in directory search.
- Directory crop filter chips and a welcome “Browse farmers” link.
- Login return-to path after a gated deep link.
- Playwright projects for Pixel 7 (412×915) and desktop 1440×900.
- Responsive desktop layouts while preserving the designed mobile experience.
- Software requirements, user stories, UML, architecture notes, test plan, and traceability matrix.
- Design tokens decoded from the Figma `fig-kiwi` file (version 106).
- Static Charms demo: welcome, accounts, phone check, farmer and buyer onboarding, directory, profiles, contact, reviewer desk, and demo reset.
- GitHub Actions for lint, types, tests, and Pages at `/Chams/`.
- Screen captures in `docs/screenshots/`.

### Fixed

- Seeded farm contact uses a fictional `+234 800 000 0000` number and disables live WhatsApp / Call so the demo cannot dial a stranger.
- Error boundary recovery remounts the app instead of leaving the visitor stuck.
- Back from a cold deep link stays inside Charms instead of exiting to a blank history entry.
- Primary actions are real links or buttons, not nested `<button>` inside `<a>`.
- Form inputs use 16px type to avoid mobile zoom-on-focus; chips, checkbox, and icon buttons meet a 48px tap target.
- Safe-area insets and `viewport-fit=cover` for notched phones.
- Panel helper and placeholder contrast meet AA; axe no longer disables contrast on welcome.
- Reviewer reject reasons are tracked per farm.
- Focus moves to main after navigation and to the first invalid field after a failed submit.
- Non-`data:image/` preview URLs are stripped when reading storage.
- Production asset paths now match the GitHub Pages subpath or Vercel root deployment.
- Production CSP no longer blocks screen layout styles; inline style attributes are replaced with stylesheet classes.
- Demo reset leaves the saved document in place when the browser refuses the wipe, instead of showing an empty session that comes back on reload.
- Upload names keep only the file name, with control characters removed.
- WhatsApp and telephone links are built only for a Nigerian number.

### Changed

- Expanded workspace starts at 640px; desktop grids remain at 768px+.
- Unit coverage for domain, services, data, hooks, and shared controls is gated in CI at 80% statements and 70% branches.
