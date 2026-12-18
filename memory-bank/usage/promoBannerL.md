# PromoBannerL Usage

## Overview

`PromoBannerL` is a public promotional component in the `PromoBanner` family. Two equal desktop columns with text on the left and a required image on the right. No production consumers inside this repository yet.

## Usage Graph

```mermaid
graph TD
    PromoBannerL --> Content
    PromoBannerL --> Image
    PromoBannerL --> Button
```

## Component Details

- **File**: `src/components/PromoBanner/PromoBannerL.tsx`.
- **Implementation**: Owns its markup and all styles in `PromoBannerL.scss`, scoped to the L banner class. Shares only types and utility functions with M.
- **Props**: `PromoBannerLProps` in the shared `types.ts`. Image is required. The top-level `position` accepts `default` (default) or `reverse`. `contentSize` supports XL/L/M/S; there is no public `size` prop. `theme` accepts `default` (default), `light`, or `dark`, resolving explicit overrides like Hero for content and themed sources.
- **Storybook**: `Components/Banners/PromoBanner/PromoBannerL`, backed by `PromoBannerL.stories.tsx` and `PromoBannerL.mdx`.
- **Export**: `PromoBannerL` through the existing components package export; types are imported directly from `types.ts` internally.
- **Shared behavior**: See [PromoBanner family](promoBanner.md) for variants, theme resolution, typography, spacing, images, and buttons.
