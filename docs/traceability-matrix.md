# Traceability

| Requirement | Story        | Module                                                                       | Test                            |
| ----------- | ------------ | ---------------------------------------------------------------------------- | ------------------------------- |
| FR-01       | US-01        | `ui/screens/WelcomeScreen.tsx`                                               | TC-11                           |
| FR-02       | US-01, US-08 | `ui/screens/SignUpScreen.tsx`                                                | TC-12, TC-13                    |
| FR-03       | US-02        | `domain/schemas.ts`, `SignUpScreen`                                          | TC-01, TC-02, TC-12             |
| FR-04       | US-02        | `services/auth-service.ts`                                                   | TC-10, TC-12                    |
| FR-05       | US-12        | `ui/screens/LoginScreen.tsx`, `AuthService`                                  | TC-10, TC-14                    |
| FR-06       | US-12        | `ui/screens/ForgotPasswordScreen.tsx`, `ResetPasswordScreen.tsx`             | TC-10                           |
| FR-07       | US-03        | `ui/screens/VerifyScreen.tsx`                                                | TC-12                           |
| FR-08       | US-03        | `AuthService`, `hooks/useCountdown.ts`                                       | TC-10, TC-12                    |
| FR-09       | US-03        | `app/router.tsx`, `AuthService`                                              | TC-12, TC-13                    |
| FR-10       | US-04        | `domain/schemas.ts`, `FarmerDetailsScreen.tsx`                               | TC-03, TC-04, TC-12             |
| FR-11       | US-04        | `ui/components/Chip.tsx`, `domain/produce.ts`                                | TC-04, TC-12                    |
| FR-12       | US-04        | `FarmerService`, `ProgressTrack.tsx`                                         | TC-12                           |
| FR-13       | US-05        | `FarmerDocumentsScreen.tsx`                                                  | TC-12                           |
| FR-14       | US-05        | `domain/files.ts`                                                            | TC-05                           |
| FR-15       | US-05        | `domain/files.ts`, `FarmerDocumentsScreen.tsx`                               | TC-12                           |
| FR-16       | US-05        | `services/farmer-service.ts`                                                 | TC-06, TC-12                    |
| FR-17       | US-05, US-06 | `SubmittedScreen.tsx`                                                        | TC-12                           |
| FR-18       | US-06, US-10 | `ProfileScreen.tsx`                                                          | TC-15                           |
| FR-19       | US-10        | `ContactScreen.tsx`, `domain/phone.ts`                                       | TC-15                           |
| FR-20       | US-08        | `BuyerDetailsScreen.tsx`                                                     | TC-13                           |
| FR-21       | US-08        | `domain/produce.ts`                                                          | TC-13                           |
| FR-22       | US-09        | `services/catalog-service.ts`, `BuyerHomeScreen.tsx`                         | TC-08, TC-13                    |
| FR-23       | US-09        | `DirectoryScreen.tsx`, `CatalogService`                                      | TC-07, TC-15                    |
| FR-24       | US-07        | `FarmerHomeScreen.tsx`                                                       | TC-12                           |
| FR-25       | US-11        | `ReviewScreen.tsx`, `domain/verification.ts`                                 | TC-06                           |
| FR-26       | US-13        | `ResetDemoScreen.tsx`, `data/snapshot-repository.ts`                         | TC-16, TC-20                    |
| FR-27       | US-02        | `domain/schemas.ts`                                                          | TC-01–TC-04                     |
| FR-28       | US-07        | `data/snapshot-repository.ts`, `hooks/useSession.tsx`                        | TC-09, TC-20                    |
| FR-29       | US-14        | `LegalScreen.tsx`                                                            | TC-12 (link present)            |
| FR-30       | —            | `app/router.tsx`                                                             | TC-18                           |
| NFR-01      | —            | `app/router.tsx` lazy routes                                                 | Build output                    |
| NFR-02      | —            | `ui/components/*`                                                            | TC-11, TC-21, axe in E2E        |
| NFR-03      | —            | `ui/styles/global.css`                                                       | TC-17                           |
| NFR-04      | —            | `index.html` CSP, `domain/sanitize.ts`, `domain/files.ts`, `domain/phone.ts` | TC-05, TC-19, TC-24, audit      |
| NFR-05      | —            | `app/ErrorBoundary.tsx`, `hooks/useSession.tsx`                              | TC-09, TC-20, TC-21             |
| NFR-06      | —            | `vite.config.ts` coverage thresholds                                         | TC-23, lint, typecheck          |
| NFR-07      | —            | `vite.config.ts`                                                             | production build base `/Chams/` |
