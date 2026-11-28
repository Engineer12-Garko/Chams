# Activities

## Join and verify

```mermaid
flowchart TD
  start([Open Charms]) --> welcome[Welcome]
  welcome --> role{Role}
  role -->|Farmer| signup[Create account]
  role -->|Buyer| signup
  welcome --> login[Log in]
  signup --> valid{Fields valid?}
  valid -->|No| signup
  valid -->|Yes| verify[Enter 6-digit code]
  verify --> code{Six digits?}
  code -->|No| verify
  code -->|Yes| branch{Role and profile}
  branch -->|New farmer| details[Farmer details]
  branch -->|New buyer| buyer[Buyer details]
  branch -->|Returning| home[Home]
  login --> known{Password matches?}
  known -->|No| login
  known -->|Yes| home
```

## Farmer submission

```mermaid
flowchart TD
  details[Farmer details] --> ok{Required fields and one produce?}
  ok -->|No| details
  ok -->|Yes| docs[Upload documents]
  docs --> files{Required docs and a photo?}
  files -->|No| docs
  files -->|Yes| submitted[Documents submitted]
  submitted --> preview[Preview profile]
  submitted --> fhome[Farmer home]
  preview --> review{Reviewer decision}
  review -->|Approve| verified[Verified farmer]
  review -->|Reject| rejected[Farmer sees the reason]
```

## Buyer discovery

```mermaid
flowchart TD
  bhome[Buyer home] --> rec[Recommended farmers]
  rec --> search[Directory search]
  search --> hit{Any match?}
  hit -->|No| empty[Empty state]
  hit -->|Yes| list[Farm cards]
  list --> profile[Farmer profile]
  profile --> contact[WhatsApp or telephone]
```
