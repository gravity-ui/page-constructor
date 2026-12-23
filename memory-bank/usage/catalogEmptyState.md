# CatalogEmptyState Usage

## Overview

This sub-block displays the application's message for empty search results, filters or saved items.

## Usage Graph

```mermaid
graph TD
    catalogConfig --> CatalogEmptyState
```

## Component Details

Import `CatalogEmptyState` from `@gravity-ui/page-constructor/catalog` or register `catalog-empty-state` via `catalogConfig`. Render it in place of the grid and pagination. The application supplies `title` and an optional `description`.
