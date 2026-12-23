# CatalogGrid Usage

## Overview

Responsive grid of catalog cards.

## Usage Graph

```mermaid
graph TD
    CatalogPage --> CatalogGrid
```

## Component Details

Uses the existing 12-column grid. Cards span 12 columns by default and 6 at sm. At lg, `columns` sets the number of items per row to 1, 2 or 3 (default). The owner chooses which items to render.

Source in `src/catalog/components/CatalogGrid/CatalogGrid.tsx`. Configure through the `grid` prop of `CatalogPage`.
