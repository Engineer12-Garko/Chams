# Deployment

```mermaid
flowchart LR
  dev[Developer push to main]
  gha[GitHub Actions]
  build[npm ci and vite build]
  artifact[Pages artifact dist/]
  pages[GitHub Pages]
  browser[Visitor browser]
  store[(localStorage charms.v1)]

  dev --> gha --> build --> artifact --> pages
  browser --> pages
  browser --> store
```

| Piece   | Choice                                                        |
| ------- | ------------------------------------------------------------- |
| Build   | Vite, base path `/Chams/`                                     |
| Publish | `deploy-pages` on push to `main`                              |
| URL     | `https://engineer12-garko.github.io/Chams/`                   |
| Routing | Hash routes, so a refresh never needs a server rewrite        |
| Data    | Stays on the device. Pages has no database                    |
| CI      | Pull requests run lint, typecheck, unit tests, and Playwright |

There is a single static environment. The reviewer desk and the demo reset exist in that same bundle on purpose: this deployment is the demo, not a locked production tenant.
