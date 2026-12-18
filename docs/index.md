# Overview

Welcome to the **WISE Monorepo** documentation.

## Running Docs Locally

From the repository root:

```bash
yarn install
yarn docs
```

To build and preview the static site:

```bash
yarn docs:build
yarn docs:preview
```

## Writing Docs

Drop `.md` files or folders anywhere under `docs/` — the sidebar is generated automatically from folders and sorted by:

1. Frontmatter `order:` (or `nav_order:`)
2. Leading number in the file/folder name (e.g. `01-intro.md`, `02-setup/`)
3. Alphabetical by title

Optional frontmatter you can use at the top of any `.md` file:

```yaml
---
title: Custom Sidebar Title # defaults to first # Heading, then filename
order: 1 # or nav_order (overrides filename number)
sidebar: false # hide this page (or folder via index.md)
collapsed: true # on a folder's index.md, start collapsed
---
```
