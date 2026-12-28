# CatalogCard Usage

## Overview

Themed item preview with a link, tags, metadata and an optional bookmark.

## Usage Graph

```mermaid
graph TD
    catalogConfig --> CatalogCard
    CatalogGrid --> CatalogCard
```

## Component Details

The default layout places the themed logo above a 16:9 cover. The cover has a 20 px inset. For `logoPosition="overlay"`, the inset is 4 px by default and zero with `inset={false}`, including when the logo is hidden. The image component reports the natural logo size for proportional scaling. The target area is 3840 px², with a height of 24–40 px and a maximum width of 160 px.

The optional controlled save button sits outside the link. Providing only `saveCount` displays a read-only count. The application supplies the metadata entries and handles saving. Storybook exposes Default, Long Content and Logo Sizes. Visibility switches are example controls only.

Source in `src/catalog/sub-blocks/CatalogCard/CatalogCard.tsx`. Import from `@gravity-ui/page-constructor/catalog` or pass `catalogConfig` to `PageConstructor.custom`.
