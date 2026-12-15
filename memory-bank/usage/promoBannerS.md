# PromoBannerS Usage

## Overview

`PromoBannerS` is a standalone promotional card ported from the Cloud Components `CardBanner`. It has no production consumers in this repository yet.

## Usage Graph

```mermaid
graph TD
    PromoBannerS
```

## Component Details

- **Files**: `src/components/PromoBanner/PromoBannerS.tsx` and `PromoBannerS.scss`.
- **Content**: plain text `title`, optional `description`, and a required `image` with `src` and optional `alt`.
- **Layout**: `size` switches between the original S, M, and L card layouts independently of the L/M banner components. Defaults to `s`.
- **Theme**: `light` (default) or `dark`, independent of the page theme.
- **Interaction**: `href` renders an anchor; `onClick` without `href` renders a native button. Without either, the card is static.
- **Storybook**: `Components/Banners/PromoBanner/PromoBannerS` includes `Default`, `Size`, and `Theme`.
