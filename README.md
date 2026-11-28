# Charms

Fresh from the farm, straight to your shop. Charms is a demo of verified farmers and buyers, built to the Figma screens and hosted as a static site.

**Live:** [https://engineer12-garko.github.io/Chams/](https://engineer12-garko.github.io/Chams/)

The live URL starts working after this branch is merged to `main` and GitHub Pages is set to deploy from Actions. If the site is not there yet, the owner enables it under **Settings → Pages → Source: GitHub Actions**.

## Run it locally

```bash
npm install
npm run dev
```

Open the URL Vite prints. Production-shaped preview:

```bash
npm run build
npm run preview
```

The preview is served under `/Chams/`, the same base path as GitHub Pages. Vercel builds use `/` so assets load from the root deployment URL.

## Demo

There is no server and no real SMS.

| Step      | What to do                                                                                         |
| --------- | -------------------------------------------------------------------------------------------------- |
| Join      | Welcome → I am a farmer, or I am a buyer                                                           |
| Code      | Type any 6 digits. `123456` is the example used in the docs                                        |
| Farmer    | Fill the farm form, attach a small PDF or JPG for the three required rows, add a photo, submit     |
| Buyer     | Choose a buyer type and a few products                                                             |
| Log in    | Use the same phone and password. Valid-looking input is enough for a phone that has no account yet |
| Directory | Search by name, town, or produce. Seeded farms are Nigerian examples                               |
| Contact   | Open a profile and use WhatsApp or the phone link                                                  |
| Review    | Reviewer desk can approve or reject a farm you submitted                                           |
| Reset     | Demo reset clears accounts you created and keeps the seeded farms                                  |

Passwords are stored only as a salted SHA-256 digest in `localStorage` (`charms.v1`). That is a demo stand-in, not production authentication.

## Screens

Designed frames: Welcome, Create account, Log in, Verify phone, Farmer sign-up, Documents, Documents submitted, Farmer profile, Buyer sign-up.

Connecting flows: Farmer home, Buyer home, Directory, Contact, Forgot password, Reviewer desk, Terms, Privacy, Demo reset. Desktop screens use wider responsive layouts; phones retain the designed column.

## Tech

React, TypeScript (strict), Vite, React Router (hash), Zod, Vitest, Playwright, ESLint, Prettier. No UI kit. DM Sans is bundled.

## Docs

| Document                                    | Contents                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| [SRS](docs/SRS.md)                          | Requirements, actors, constraints                                       |
| [User stories](docs/user-stories.md)        | Stories and acceptance criteria                                         |
| [Design tokens](docs/design/tokens.md)      | Values decoded from the Figma file                                      |
| [Architecture](docs/architecture.md)        | Layers, routing, ADRs                                                   |
| [UML](docs/uml/use-case.md)                 | Use cases, domain, sequences, activities, state, components, deployment |
| [Test plan](docs/test-plan.md)              | Cases and results                                                       |
| [Traceability](docs/traceability-matrix.md) | Requirement → story → module → test                                     |
| [Changelog](CHANGELOG.md)                   | Release notes                                                           |
| [Contributing](CONTRIBUTING.md)             | Local workflow                                                          |

UML index: [use case](docs/uml/use-case.md), [domain](docs/uml/domain-model.md), [sign-up sequence](docs/uml/sequence-signup-verify.md), [onboarding sequence](docs/uml/sequence-farmer-onboarding.md), [discovery sequence](docs/uml/sequence-buyer-discover.md), [activities](docs/uml/activity-main-flows.md), [verification state](docs/uml/state-verification.md), [components](docs/uml/component.md), [deployment](docs/uml/deployment.md).

## Licence

[MIT](LICENSE). Copyright 2026 Mahfuz Ibrahim / Engineer12-Garko.
