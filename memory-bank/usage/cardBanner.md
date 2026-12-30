# CardBanner Component Usage

## Overview

`CardBanner` is a vertical banner card with an optional image, YFM title and description, and up to two actions. It follows the width of its container. The card supports an explicit content theme, four content sizes, preset and custom backgrounds, and optional image padding.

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
- **Content**: `contentSize` (`xl`, `l`, `m`, `s`; default `l`) sets the typography and spacing in the shared `Content`. The title and description accept the standard YFM output. On desktop, titles longer than three lines are shortened with an ellipsis.
- **Image**: `image.src` accepts a URL, image props, responsive sources, or themed values. The image container spans the card width and stays 225 px tall. `image.hasPadding` and `image.hasRadius` default to `true`. Padding applies only to the top and sides, inside the 225 px height. Set `image.hasRadius` to `false` to remove the image inset and bottom corner rounding. The top corners stay rounded. Omit `image` or pass `false` for a text-only card.
- **Background and theme**: `background` accepts `base`, `contrast`, `brand`, `outline`, CSS colors, or themed strings. `theme` defaults to `default` (page theme); `light` and `dark` select the content palette and resolve themed image and background values independently from the page. Explicit `theme="dark"` gives `base` a black background and white text, while `contrast` retains its background token and uses white text when the card theme is dark. `brand` keeps its own background token, and `outline` stays transparent. The stories give dark `outline` a themed surface behind the card.
- **Styling**: `--pc-border-radius`, `--pc-image-padding`, `--pc-color-base-neutral`, and `--pc-color-base-contrast` remain available for overrides.
- **Actions**: Up to two actions; `buttons[].theme` controls each button. The shared Button defaults to `normal`. The main story shows one `action` button.
- **Stories**: `Default`, `Background`, `Theme`, `ContentSize`, `Image`, and `Buttons`. Storybook shows L, M, and S in the content size examples and controls.
