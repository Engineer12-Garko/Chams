# Software Requirements Specification

**Product:** Charms
**Document:** SRS-1.0
**Style:** IEEE 830 / ISO/IEC/IEEE 29148 (adapted for a single demo release)
**Status:** Baseline for the public demo

## 1. Purpose

Charms introduces verified farmers to buyers who want produce straight from the farm. This release is a public demo of the mobile screens designed in Figma. It lets a visitor walk through sign-up, phone verification, farmer or buyer onboarding, discovery, and contact without a server.

The specification is the agreement for that demo: what the software does, who it is for, and the qualities it must hold. It is not a contract for a production marketplace.

## 2. Scope

### 2.1 In scope

- The nine designed screens, plus the smallest set of connecting screens needed to make those flows real: farmer home, buyer home, farmer directory, contact, password reset, terms, privacy, reviewer desk, and demo reset.
- A static single-page application that runs on GitHub Pages.
- Client-side validation, mock verification, and persistence in the browser.
- An admin reviewer path that can approve or reject a submitted farm, because that actor is part of the domain even though there is no back office.

### 2.2 Out of scope

- Real SMS, real identity checks, payments, orders, chat, maps, and push notifications.
- A backend, database, or authenticated API.
- Native iOS or Android shells. The frame size is the mobile web column.
- Editing another farmer’s data, or any multi-user sync.

### 2.3 Product perspective

Charms sits in the browser. The designed mobile frame is 412 × 917. On phones the app keeps its compact column; wider screens use an expanded layout with responsive content grids. Data lives in `localStorage` behind a repository interface so a later API can replace it without rewriting screens.

## 3. Definitions

| Term         | Meaning                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| Farmer       | A person who lists a farm and produce.                                   |
| Buyer        | A person who looks for farmers and produce.                              |
| Reviewer     | A demo admin who approves or rejects submitted farms.                    |
| Verification | The farmer lifecycle from phone check through document review.           |
| Demo code    | Any 6-digit code. `123456` is the code quoted in the README.             |
| Produce      | A crop or animal product the farmer sells (Tomatoes, Pepper, and so on). |

## 4. Stakeholders and actors

| Stakeholder            | Interest                                                     |
| ---------------------- | ------------------------------------------------------------ |
| Farmer                 | Get a profile in front of buyers after a short check.        |
| Buyer                  | Find a trusted farm and start a conversation.                |
| Admin reviewer         | See submitted packs and move them to verified or rejected.   |
| Owner (Mahfuz Ibrahim) | A shareable demo that matches the Figma file.                |
| Future engineer        | Swap the mock repository for an API without touching the UI. |

Actors interact only through the browser. There is no external system in this release.

## 5. Assumptions and constraints

| Id  | Statement                                                                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-1 | Visitors have a current Chrome, Firefox, Safari, or Edge.                                                                                                              |
| A-2 | JavaScript and `localStorage` are available. If storage throws, the visit still renders and the UI explains that nothing will be kept.                                 |
| A-3 | “Verification” is simulated. Any 6-digit code passes. Document files are previewed locally and are never uploaded.                                                     |
| A-4 | Seeded farmers are fictional Nigerian examples, not real people. Their contact number is the reserved fictional `+234 800 000 0000` and outbound dialling is disabled. |
| C-1 | No backend, no secrets, no third-party analytics.                                                                                                                      |
| C-2 | Hosting is static GitHub Pages at `https://engineer12-garko.github.io/Chams/`.                                                                                         |
| C-3 | The visual design is fixed by the decoded Figma frames (see `docs/design/tokens.md`). Behaviour may be improved. The look may not.                                     |
| C-4 | Passwords are hashed in the browser for the demo. That is not production authentication.                                                                               |

## 6. Functional requirements

Priority is High unless noted.

### 6.1 Welcome and accounts

| Id    | Requirement                                                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-01 | The welcome screen shows the wordmark, the two headlines, the supporting line, “I am a farmer”, “I am a buyer”, and “Already have an account? Log in”.                                                                   |
| FR-02 | Choosing a role opens account creation with that role selected. The visitor can switch role before sending the code.                                                                                                     |
| FR-03 | Account creation collects a Nigerian-style phone number, a password, a confirmation, and acceptance of the terms. It explains that a 6-digit code will be sent.                                                          |
| FR-04 | “Send code” stores a pending registration and opens phone verification. Invalid fields show a friendly error beside the field.                                                                                           |
| FR-05 | Log in collects phone and password. It accepts a known account whose password matches, and it accepts valid-looking input for a phone that is not stored yet (the demo then opens onboarding for a default farmer role). |
| FR-06 | “Forgot password?” collects the phone, sends the visitor through the same 6-digit check, then lets them set a new password.                                                                                              |
| FR-07 | Phone verification shows six cells, the number the code was “sent” to, “Wrong number?”, a resend timer that starts at 0:45, and “Verify and continue”.                                                                   |
| FR-08 | A complete 6-digit code continues the flow. Anything else stays on the screen with an error. After the timer reaches 0:00, Resend is available and restarts the timer.                                                   |
| FR-09 | After a new farmer verifies, the app opens farmer details. After a new buyer verifies, it opens buyer details. A returning verified user opens their home.                                                               |

### 6.2 Farmer onboarding

| Id    | Requirement                                                                                                                                                                                                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-10 | Farmer details collect full name, phone, email, farm name, farm address, an “about” text of at most 300 characters, at least one produce chip, and an optional note.                                                                             |
| FR-11 | Produce chips are Tomatoes, Pepper, Yam, Cassava, Maize, Poultry, Eggs, Fish, plus “+ Add” for a custom name. Selected chips use the hero fill and white type.                                                                                 |
| FR-12 | “Continue” validates and opens document upload. A three-segment progress track shows step 2 of 3 as current on details and step 3 on documents.                                                                                                |
| FR-13 | Document upload lists National ID or passport (required), Proof of land (required), Farm or business registration (required), Association letter (optional), and Other document (optional). Each row states its hint and Required or Optional. |
| FR-14 | A document file must be PDF, JPG, or PNG and at most 5 MB. The row then shows the file name. A rejected file shows an error and is not stored.                                                                                                 |
| FR-15 | The farmer can add up to 3 farm photos (JPG, PNG, or WebP, 5 MB each) and one video of at most 60 seconds. The photo caption reads “Photos (n of 3 added)”.                                                                                    |
| FR-16 | “Submit for review” requires the three required documents and at least one photo. It records the submission and opens the submitted screen.                                                                                                    |
| FR-17 | The submitted screen shows the four-step timeline (details saved, documents uploaded, review in progress, profile goes live), the “1 to 2 working days” copy, the text-message note, “Preview my profile”, and “Back to home”.                 |

### 6.3 Profiles, buyers, discovery

| Id    | Requirement                                                                                                                                                                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-18 | A farmer profile shows initials, name, verification pill, farm name, farm address, about text, produce, photo tiles, farm tour video when one exists, the documents that were checked, and “Contact farmer”.                                                         |
| FR-19 | “Contact farmer” offers a short message the visitor can copy. Seeded farms use a fictional number and a demo-only notice with WhatsApp / Call disabled. Verified demo farms the visitor created offer WhatsApp and `tel:` links built only from that farm’s digits. |
| FR-20 | Buyer registration collects full name, phone, ID number (NIN, voter card, or passport), home address, optional shop address, one buyer type, and at least one recommended product.                                                                                  |
| FR-21 | Buyer types are Household, Restaurant, Retail shop, Wholesaler, Processor, and Institution. Product chips add Rice and Leafy greens to the farmer list.                                                                                                             |
| FR-22 | Buyer home lists recommended farmers and produce drawn from the seeded directory, filtered by the buyer’s selected products when they have any.                                                                                                                     |
| FR-23 | The directory lists seeded farmers plus any demo farmer the reviewer has verified. Search matches name, farm, location, or produce. An empty result has its own message.                                                                                            |
| FR-24 | Farmer home shows the farm name, verification status, produce, and links to the profile, documents (when still editable), and the directory.                                                                                                                        |
| FR-25 | The reviewer desk lists farms in review. Approve moves one to verified. Reject moves it to rejected and stores a short reason the farmer can read.                                                                                                                  |
| FR-26 | Demo reset clears saved accounts, the session, and uploads, then returns to welcome. Seeded farmers remain.                                                                                                                                                         |

### 6.4 Integrity

| Id    | Requirement                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------- |
| FR-27 | Every form uses the shared Zod schemas. Messages are specific (“Enter a phone number starting with +234”, not “Invalid”). |
| FR-28 | The session and profiles survive a reload. A failed `localStorage` write does not crash the page.                         |
| FR-29 | Terms and Privacy are real short pages linked from account creation, not placeholder text.                                |
| FR-30 | Routes survive a refresh on static hosting (hash URLs).                                                                   |

## 7. Non-functional requirements

| Id     | Category                                        | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-01 | Performance                                     | Route screens are loaded on demand. The production bundle is split. A Lighthouse pass on the welcome screen is recorded in `docs/test-plan.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| NFR-02 | Accessibility                                   | WCAG 2.2 AA: labelled controls, visible focus, status messages that are not colour-only, `prefers-reduced-motion` respected, and text contrast of at least 4.5:1 for body copy. Form controls use at least 16px text. Primary tap targets aim for 48px.                                                                                                                                                                                                                                                                                                                                                                                                 |
| NFR-03 | Responsiveness                                  | Mobile first. At phone widths the app fits the viewport without horizontal scrolling and preserves the 412px design frame, with `viewport-fit=cover` and safe-area padding. From 640px screens expand into a centered workspace; at 768px+ forms stay readable and directories/dashboards use responsive grids.                                                                                                                                                                                                                                                                                                                                         |
| NFR-04 | Security (demo, and notes for a real successor) | No `dangerouslySetInnerHTML`. User text is stripped of control characters and length-limited before it is stored. File type and size are checked before a preview is kept. External links that open a new tab use `rel="noopener noreferrer"`. A Content-Security-Policy is present on the production HTML. No secrets are committed. Dependencies are audited. Passwords are stored as salted SHA-256 digests, which is a demo stand-in: a real release needs a server, a slow password hash, SMS or a passkey, session expiry, and authorisation on every request. The reviewer desk is not access-controlled in the demo and must not ship that way. |
| NFR-05 | Resilience                                      | An error boundary catches render failures. Lists have an empty state. The first paint has a calm loading state while storage is read.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| NFR-06 | Maintainability                                 | UI, domain, and data are separate. Screens depend on services. Services depend on a repository interface. Strict TypeScript, no `any`. ESLint and Prettier are part of the workflow.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| NFR-07 | Portability                                     | `npm run build` emits a static `dist/` that GitHub Pages can host with the base path `/Chams/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## 8. External interfaces

- **User interface:** the screens in section 6, English copy taken from the Figma frames.
- **Storage:** one JSON document under the key `charms.v1`.
- **Outbound links:** `https://wa.me/{digits}` and `tel:+{digits}` only.

## 9. Verification

Acceptance is the test plan (`docs/test-plan.md`) and the traceability matrix (`docs/traceability-matrix.md`). A requirement is met when its mapped tests pass and the screen still matches the tokens in `docs/design/tokens.md`.
