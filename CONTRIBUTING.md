# Contributing

Charms is a demo. Changes should keep the Figma screens intact and the layering described in `docs/architecture.md`.

## Local setup

```bash
npm install
npm run dev
```

The dev server uses the base path `/`. Production builds use `/Chams/`.

## Checks before a pull request

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

Husky runs lint-staged on commit (Prettier and ESLint on the files you staged).

## Commits

Use a Conventional Commit subject:

- `feat:` a screen or behaviour
- `fix:` a bug, including a visual mismatch
- `docs:` specification or notes
- `test:` tests only
- `chore:` tooling, CI, dependencies
- `refactor:` a restructure that does not change behaviour

## Design

Preserve the 412px Figma layout on phones. Desktop breakpoints may arrange content in wider grids while keeping forms readable. Colours, type, radii, and copy come from `docs/design/tokens.md`; check the decoded frame before changing those values.

## Architecture

- Put business rules in `src/domain` or `src/services`.
- Talk to storage only through `CharmsRepository`.
- Do not import `localStorage` from a screen.
- Keep a new screen in its own file and register it as a lazy route.
- Add a Zod schema when you add a form, and a unit test that feeds it a bad value.
- No `dangerouslySetInnerHTML`, no `any`, no secrets.

## Reviews

A change that adds a requirement updates the SRS, the matching user story, the traceability row, and the changelog in the same pull request.
