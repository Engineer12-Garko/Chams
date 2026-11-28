# Sequence: farmer onboarding and document submission

```mermaid
sequenceDiagram
  actor Farmer
  participant Details
  participant Docs as Documents
  participant Farm as FarmerService
  participant Repo as Repository
  participant Done as Submitted

  Farmer->>Details: Name, farm, produce
  Details->>Farm: saveDetails(input)
  Farm->>Farm: Zod parse, cap about at 300
  Farm->>Repo: status = documents
  Farm-->>Docs: open upload
  Farmer->>Docs: PDF or JPG files, photos, video
  Docs->>Docs: check type and size in the browser
  Farmer->>Docs: Submit for review
  Docs->>Farm: submit(files)
  alt required slots and one photo present
    Farm->>Repo: status = in_review
    Farm-->>Done: timeline
  else missing required file
    Farm-->>Docs: name the missing rows
  end
```

Files never leave the browser. Only the name, media type, size, and a short image preview are stored.
