# PromoBannerM Usage

## Overview

`PromoBannerM` is a public promotional component in the `PromoBanner` family. Compact desktop layout with a square image on the left, text, and actions on the right; supports image-no mode. No production consumers inside this repository yet.

## Usage Graph

```mermaid
graph TD
    PromoBannerM --> Content
    PromoBannerM --> Image
    PromoBannerM --> Button
```

## Component Details

- **File**: `src/components/PromoBanner/PromoBannerM.tsx`.
- **Implementation**: Owns its markup, card-height measurement, and all styles in `PromoBannerM.scss`, scoped to the M banner class. Shares only types and utility functions with L.
- **Props**: `PromoBannerMProps` in the shared `types.ts`. Pass `image={false}` to render without an image. The image is fixed on the left on desktop and above content on narrower screens; `position` is not supported. `contentSize` supports XL/L/M/S; there is no public `size` prop. `theme` accepts `default` (default), `light`, or `dark`, resolving explicit overrides like Hero for content and themed sources.
- **Storybook**: `Components/Banners/PromoBanner/PromoBannerM`, backed by `PromoBannerM.stories.tsx` and `PromoBannerM.mdx`.
- **Export**: `PromoBannerM` through the existing components package export; types are imported directly from `types.ts` internally.
- **Shared behavior**: See [PromoBanner family](promoBanner.md) for variants, theme resolution, typography, spacing, images, and buttons.
