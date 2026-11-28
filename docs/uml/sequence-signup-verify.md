# Sequence: sign up and verify

```mermaid
sequenceDiagram
  actor Visitor
  participant Welcome
  participant SignUp
  participant Auth as AuthService
  participant Repo as Repository
  participant Verify

  Visitor->>Welcome: Choose Farmer or Buyer
  Welcome->>SignUp: Open with role
  Visitor->>SignUp: Phone, passwords, terms
  SignUp->>Auth: beginSignUp(input)
  Auth->>Auth: Zod parse and hash password
  Auth->>Repo: save pending registration
  Auth-->>Verify: route to verify
  Visitor->>Verify: 6-digit code
  Verify->>Auth: confirmCode(code)
  alt code is 6 digits
    Auth->>Repo: create account, open session
    Auth-->>Visitor: farmer details or buyer details
  else code is short or not digits
    Auth-->>Verify: field error
  end
```

The code is not sent anywhere. `confirmCode` accepts any six digits so the demo works offline. The pending registration is dropped if the visitor resets the demo.
