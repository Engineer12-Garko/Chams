# Use cases

Actors: Farmer, Buyer, Admin reviewer. The system is the Charms demo in the browser.

```mermaid
flowchart LR
  farmer((Farmer))
  buyer((Buyer))
  reviewer((Admin reviewer))

  subgraph charms [Charms]
    uc1([Choose a role])
    uc2([Create an account])
    uc3([Verify phone])
    uc4([Log in])
    uc5([Reset password])
    uc6([Complete farmer details])
    uc7([Submit documents])
    uc8([Preview profile])
    uc9([Complete buyer details])
    uc10([Browse recommendations])
    uc11([Search the directory])
    uc12([Contact a farmer])
    uc13([Review a submission])
    uc14([Reset the demo])
  end

  farmer --> uc1
  farmer --> uc2
  farmer --> uc3
  farmer --> uc4
  farmer --> uc5
  farmer --> uc6
  farmer --> uc7
  farmer --> uc8
  buyer --> uc1
  buyer --> uc2
  buyer --> uc3
  buyer --> uc4
  buyer --> uc5
  buyer --> uc9
  buyer --> uc10
  buyer --> uc11
  buyer --> uc12
  reviewer --> uc13
  farmer --> uc14
  buyer --> uc14
```

| Use case                | Main success path                                                     |
| ----------------------- | --------------------------------------------------------------------- |
| Choose a role           | Welcome → Farmer or Buyer card                                        |
| Create an account       | Phone, role, passwords, terms → Send code                             |
| Verify phone            | Six digits → continue to the role form or home                        |
| Log in                  | Phone and password → home, or onboarding if the profile is unfinished |
| Reset password          | Forgot password → code → new password                                 |
| Complete farmer details | Identity, farm, produce → documents                                   |
| Submit documents        | Required files and a photo → submitted timeline                       |
| Preview profile         | Submitted → profile                                                   |
| Complete buyer details  | Identity, addresses, type, products → buyer home                      |
| Browse recommendations  | Buyer home shows farmers that overlap the buyer’s products            |
| Search the directory    | Query filters the seeded list                                         |
| Contact a farmer        | Profile → WhatsApp or telephone                                       |
| Review a submission     | Reviewer desk → approve or reject                                     |
| Reset the demo          | Confirm → welcome, seed data kept                                     |
