# Sequence: buyer discovers and contacts a farmer

```mermaid
sequenceDiagram
  actor Buyer
  participant Home as Buyer home
  participant Catalog as CatalogService
  participant Directory
  participant Profile
  participant Contact

  Buyer->>Home: Open home
  Home->>Catalog: recommend(products)
  Catalog-->>Home: seeded farmers that overlap
  Buyer->>Directory: Search "Billy"
  Directory->>Catalog: search(query)
  Catalog-->>Directory: matching farms
  Buyer->>Profile: Open Billy Fields
  Profile-->>Buyer: Bio, produce, documents checked
  Buyer->>Contact: Contact farmer
  Contact-->>Buyer: wa.me link and tel link
```

The catalogue merges seeded farms with demo farmers whose status is `verified`. A farm still in review does not appear in the public directory.
