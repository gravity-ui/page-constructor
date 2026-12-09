# CardBanner Component Usage

## Overview

`CardBanner` is a vertical banner card with an optional image, YFM title and description, and up to two actions. It follows the width of its container. The card supports light and dark themes, four content sizes, five background variants, and a configurable image inset.

The older `BannerCard` sub-block belongs to the `Banner` block and uses a horizontal layout. `CardBanner` is a separate component for the new banner system.

## Usage Graph

```mermaid
graph TD
    CardBanner[CardBanner component]
    Content[Content sub-block]
    Button[Button component]
    Image[Image component]

    CardBanner --> Content
    CardBanner --> Button
    CardBanner --> Image
```

No production consumers yet; see `Components/Banners/CardBanner` in Storybook.

## Component Details

- **File**: `src/components/CardBanner/CardBanner.tsx`
- **Required prop**: `title`.
- **Optional content**: `description`, `buttons` (zero to two), and `size` (`xl`, `l`, `m`, `s`; default `l`).
- **Image**: `image` accepts light/dark themed `ImageProps` with a required `src`; `imageBorder` controls the 4px inset and defaults to `true`. Omit `image` for a text-only card.
- **Background**: `variant` is `base`, `contrast`, `brand`, `outline`, or `custom`. The custom variant requires themed `background.color` and accepts `background.textColor`.
- **Styling**: `--pc-border-radius`, `--pc-image-padding`, `--pc-color-base-neutral`, and `--pc-color-base-contrast` control the shared geometry and base palette.
- **Actions**: The default story shows one button. A search placement can pass `buttons={[]}`. Button props retain the existing analytics and link behavior.
