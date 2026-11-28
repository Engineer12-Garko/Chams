# Components

```mermaid
flowchart TB
  subgraph ui [UI]
    screens[Route screens]
    kit[Shared controls]
    session[Session provider]
  end

  subgraph application [Application services]
    auth[AuthService]
    farmer[FarmerService]
    catalog[CatalogService]
  end

  subgraph domain [Domain]
    schemas[Zod schemas]
    machine[Verification transitions]
    phone[Phone and text rules]
  end

  subgraph data [Data]
    port[CharmsRepository]
    local[LocalRepository]
    memory[MemoryRepository]
    seed[Seed catalogue]
    storage[KeyValueStore]
  end

  screens --> kit
  screens --> session
  session --> auth
  session --> farmer
  session --> catalog
  auth --> schemas
  auth --> port
  farmer --> schemas
  farmer --> machine
  farmer --> port
  catalog --> seed
  catalog --> port
  local --> storage
  memory --> storage
  port -.-> local
  port -.-> memory
```

The dashed lines are the two implementations of one interface. Tests bind `MemoryRepository`. The browser binds `LocalRepository`. Screens never import either class.

| UI piece                     | Responsibility                                                     |
| ---------------------------- | ------------------------------------------------------------------ |
| `Screen`                     | Responsive shell, phone status bar, optional back title and footer |
| `TextField`, `PasswordField` | Label, hint, error, described-by                                   |
| `Chip`                       | Toggle a produce or buyer type                                     |
| `Button`                     | Primary, secondary, and text actions                               |
| Route screens                | One folder per flow, lazy-loaded                                   |
