# CatalogPagination Usage

## Overview

Page navigation with an optional append action.

## Usage Graph

```mermaid
graph TD
    CatalogPage --> CatalogPagination
```

## Component Details

`onChange` replaces the page and `onShowMore` requests the next page. The owner supplies counts and loading state.

Source in `src/catalog/components/CatalogPagination/CatalogPagination.tsx`. Configure through the `pagination` prop of `CatalogPage`.
