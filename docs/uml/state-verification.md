# State: farmer verification

```mermaid
stateDiagram-v2
  [*] --> Details: phone verified as farmer
  Details --> Documents: details saved
  Documents --> Details: back, edits kept
  Documents --> InReview: required documents and a photo submitted
  InReview --> Verified: reviewer approves
  InReview --> Rejected: reviewer rejects
  Rejected --> Documents: farmer replaces documents
  Verified --> [*]
```

| State     | What the farmer sees                             | Public directory |
| --------- | ------------------------------------------------ | ---------------- |
| Details   | Farmer sign-up form                              | Hidden           |
| Documents | Upload screen, earlier answers kept              | Hidden           |
| InReview  | Timeline, “Review in progress”                   | Hidden           |
| Rejected  | Home shows the reason and a link to upload again | Hidden           |
| Verified  | “Verified farmer” pill                           | Listed           |

Seeded profiles are created already in `Verified`. They have no account and cannot be rejected from the reviewer desk.

Buyer accounts have no verification state. They are usable as soon as the buyer form is saved.
