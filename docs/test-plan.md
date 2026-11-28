# Test plan

## 1. Strategy

| Layer         | Tool                                          | What it proves                                                                                                    |
| ------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Unit          | Vitest                                        | Schemas, verification transitions, phone and text rules, password digest, catalogue search, repository round-trip |
| Integration   | Vitest + Testing Library                      | A screen renders its labels and a service error reaches the field                                                 |
| End to end    | Playwright (Chromium)                         | The farmer path, the buyer path, log-in, directory, contact links, and demo reset, at 375px and 1280px            |
| Build         | `tsc` and `vite build`                        | Strict types and a static bundle with base `/Chams/`                                                              |
| Lint          | ESLint + Prettier                             | The rules in the repository, including no explicit `any`                                                          |
| Manual visual | Playwright screenshots in `docs/screenshots/` | Each screen beside the decoded frame metrics                                                                      |

E2E runs against `vite preview` of the production build so the base path and the CSP are the ones Pages will serve.

Out of scope: real SMS, visual pixel-diff of every vector, Lighthouse on every route, and multi-browser farms beyond Chromium in CI. A local Lighthouse run on welcome is recorded in the results section when it has been executed.

## 2. Cases

| Case  | Requirement                       | Layer | Expectation                                                                                   |
| ----- | --------------------------------- | ----- | --------------------------------------------------------------------------------------------- |
| TC-01 | FR-27                             | Unit  | A phone without `+234` fails with the friendly message                                        |
| TC-02 | FR-27                             | Unit  | Password under 8 characters fails; mismatch fails                                             |
| TC-03 | FR-10                             | Unit  | About text over 300 characters fails                                                          |
| TC-04 | FR-11                             | Unit  | Farmer form with no produce fails                                                             |
| TC-05 | FR-14                             | Unit  | A GIF or a 6 MB file is rejected; a small PDF is accepted                                     |
| TC-06 | FR-25                             | Unit  | `in_review` can become `verified` or `rejected`; `details` cannot jump to `verified`          |
| TC-07 | FR-23                             | Unit  | Search “kaduna” returns Yusuf Family Farm; “zzzz” returns none                                |
| TC-08 | FR-22                             | Unit  | A buyer who wants eggs is recommended a farm that sells eggs                                  |
| TC-09 | FR-28                             | Unit  | Memory repository saves and reloads a session                                                 |
| TC-10 | FR-05, FR-06                      | Unit  | Auth service signs up, rejects a bad code, accepts `123456`, logs in, and replaces a password |
| TC-11 | FR-01                             | E2E   | Welcome shows the designed headlines and both role cards                                      |
| TC-12 | FR-03, FR-08, FR-10, FR-16, FR-17 | E2E   | Farmer can sign up, verify, fill details, attach files, and see the timeline                  |
| TC-13 | FR-20, FR-22                      | E2E   | Buyer can register and see a recommendation                                                   |
| TC-14 | FR-05                             | E2E   | Log in with the password just created opens home; a wrong password does not                   |
| TC-15 | FR-23, FR-19                      | E2E   | Directory search and contact links                                                            |
| TC-16 | FR-26                             | E2E   | Demo reset returns to welcome                                                                 |
| TC-17 | NFR-03                            | E2E   | At 1280px the column is centred and at most 412px wide                                        |
| TC-18 | FR-30                             | Build | Reloading a hashed route still renders the app                                                |

## 3. Results

Recorded from the local run that produced this commit. CI on the pull request repeats lint, typecheck, unit tests, and Playwright.

| Check                | Result                                                        | Notes                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and integration | pass                                                          | 14 tests, 3 files (`npm test`)                                                                                                                                       |
| Coverage             | 51% statements, 36% branches                                  | `npm run test:coverage` on `src/domain`, `src/services`, and `src/data`                                                                                              |
| E2E                  | pass                                                          | 4 flow tests plus a screenshot pass, Chromium at 375px (`npm run test:e2e`)                                                                                          |
| Lint                 | pass                                                          | `npm run lint`                                                                                                                                                       |
| Typecheck            | pass                                                          | `npm run typecheck` (`strict: true`)                                                                                                                                 |
| Lighthouse           | performance 99, accessibility 100, best-practices 96, SEO 100 | Welcome, headless Chromium, production preview. The remaining best-practices points are unused JavaScript from the route split and source maps, not a console error. |

Screenshots from that pass are in `docs/screenshots/`, at 375px and 1280px.

## 4. Visual check

Screenshots are saved under `docs/screenshots/` after the browser pass at 375×812 and 1280×800. Comparison is against the decoded frames in `docs/design/tokens.md`: paints, type sizes, 21px inset, 13px fields, 15px buttons, pill chips, and the copy strings. Differences found in that pass are fixed before the pull request is marked ready.
