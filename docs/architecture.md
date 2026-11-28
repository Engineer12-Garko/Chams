# Architecture

Charms is a static React application. The Figma file was decoded (see `docs/design/tokens.md`) and the screens follow those measurements. This note records how the code is split and why.

## 1. Shape

```
src/
  app/            router, providers, error boundary
  domain/         types, Zod schemas, verification rules, sanitising
  data/           repository interface, localStorage adapter, seed farms
  services/       auth, farmer onboarding, catalogue
  ui/styles/      tokens and global CSS
  ui/components/  small controls
  ui/screens/     one screen per route, lazy-loaded
  hooks/          session and the resend countdown
```

Dependency direction is inward. `ui` may call `services` and read `domain` types. `services` may call `domain` and the `CharmsRepository` interface. `domain` imports neither React nor the browser. `data` implements the interface and is the only folder that touches `localStorage`.

## 2. Routing

Hash routing (`#/farmers/Billyaminu`) so GitHub Pages can host the app without a 404 rewrite. GitHub Pages builds use the `/Chams/` asset base; Vercel builds use `/` for its root deployment URL. Development also uses `/`.

| Hash                    | Screen                    |
| ----------------------- | ------------------------- |
| `#/`                    | Welcome                   |
| `#/signup`              | Create account            |
| `#/login`               | Log in                    |
| `#/forgot`              | Forgot password           |
| `#/reset-password`      | New password after a code |
| `#/verify`              | 6-digit code              |
| `#/farmer/details`      | Farmer sign-up            |
| `#/farmer/documents`    | Document upload           |
| `#/farmer/submitted`    | Timeline                  |
| `#/farmer/home`         | Farmer home               |
| `#/buyer/details`       | Buyer sign-up             |
| `#/buyer/home`          | Buyer home                |
| `#/farmers`             | Directory                 |
| `#/farmers/:id`         | Profile                   |
| `#/farmers/:id/contact` | Contact                   |
| `#/review`              | Reviewer desk             |
| `#/terms`               | Terms                     |
| `#/privacy`             | Privacy                   |
| `#/reset-demo`          | Demo reset                |

## 3. State

One React context holds the repository snapshot and the service methods screens call. There is no second store. The snapshot is a single JSON document, key `charms.v1`:

- `accounts` — phone, role, salt, password digest
- `farmers` and `buyers` — profiles keyed by account id
- `session` — account id and role, or null
- `pending` — a registration or password reset that has not been confirmed yet

Seeded farms are not in that document. They live in code and are merged at read time, so a demo reset cannot delete them.

## 4. Validation

Zod schemas in `src/domain/schemas.ts` are the only definition of a valid phone, password, farmer form, buyer form, and file metadata. Services parse with those schemas. Form components print `ZodError` issues next to fields. The same functions are unit-tested without rendering.

## 5. Design tokens

CSS variables in `src/ui/styles/global.css` copy the decoded paints, type scale, radii, and the 21px inset. The phone layout is `min(100%, 412px)`; from 640px the shell expands into a centered workspace, and at 768px+ directories and dashboards use responsive grids. Safe-area insets pad the column on notched devices. A fake status time (`9:41`) is rendered on phone layouts because it is part of every frame; it is `aria-hidden` so it is not announced as the real time. Seeded contact numbers are fictional and never open live `tel:` / `wa.me` links.

DM Sans is self-hosted with `@fontsource/dm-sans` so the production Content-Security-Policy does not need a font host.

## 6. Decisions

### ADR-001 Static demo, no backend

The brief forbids a server. Accounts, files, and reviews stay on the device. A later API replaces `LocalRepository` only.

### ADR-002 Hash router

`BrowserRouter` needs every path to return `index.html`. GitHub Pages does not do that unless a `404.html` trick is maintained. Hash URLs work on the first deploy. The cost is an uglier URL, which is acceptable for a demo shared on WhatsApp.

### ADR-003 Repository interface

Screens and services depend on `CharmsRepository`. `LocalRepository` wraps a tiny `KeyValueStore` so a quota error or a disabled storage becomes a thrown `StorageError` the provider can show, instead of an uncaught exception. Tests use an in-memory store.

### ADR-004 Zod as the shared schema

One schema serves the form, the service, and the tests. Hand-written validators would drift. Zod is the only runtime validation dependency.

### ADR-005 Tokens come from the decoded file

Paints, type, and radii are taken from `canvas.fig` (version 106), not from the thumbnail. The unused internal swatches (`#2e7d32` and friends) are documented and not applied. Farmer details was drawn at 390px inside the 412 frame; controls use the 412-frame metrics so the app has one input and one button.

### ADR-006 Responsive phone and desktop layouts

Phone widths preserve the decoded 412px design. Wider viewports use an expanded workspace, multi-column directories and dashboards, and readable maximum widths for forms. This keeps the visual design consistent while making desktop use practical.

### ADR-007 Demo password digest

Passwords are salted SHA-256 digests via Web Crypto. That avoids storing the raw password and is still not a login system: there is no slow hash, no lockout, and no server. The security notes in NFR-04 say what a real successor must add. The reviewer desk is intentionally open in this demo.

### ADR-008 Production CSP, relaxed dev CSP

Vite’s dev server injects inline scripts for refresh. The production `index.html` gets a strict policy (self for scripts, styles, and fonts; images allow `data:` and `blob:` for local previews; `object-src 'none'`). `frame-ancestors` is not in that meta tag, because browsers ignore it there and log an error. A server header is the right place for it. The dev server does not use the production policy.

### ADR-009 Route-level code splitting

Each screen is `React.lazy`. The welcome path does not download the document uploader.

### ADR-010 File checks before preview

Type and size are checked before `FileReader` runs. Videos also need a duration of at most 60 seconds, read from a `<video>` element. Previews are data URLs only for images under 400 KB so a few photos do not exhaust `localStorage`. Larger accepted files keep their name and size without the bytes.

## 7. Error handling

- The provider catches `StorageError` and renders a banner; the visitor can still read the seeded directory.
- An error boundary wraps the router outlet.
- Directory and recommendation lists have an empty state.
- The first read of storage shows a short loading state, not a blank page.

## 8. Accessibility

Controls are native `button`, `input`, `textarea`, and `a` elements. Errors are tied to fields with `aria-describedby` and `aria-invalid`. The resend timer is an `aria-live` polite region. Focus styles use the hero green. `prefers-reduced-motion` turns off the only transition (the timer does not animate).
