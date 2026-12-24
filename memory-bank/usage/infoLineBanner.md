# InfoLineBanner Usage

## Overview

InfoLineBanner is the narrow, full-width announcement banner from the Figma info-line system. It can be rendered directly or through `navigation.infoLineBanner` above navigation. The entire message is one link; a separate close button hides the current component instance.

## Usage Graph

```mermaid
graph TD
    Navigation[Navigation Layout] --> InfoLineBanner[InfoLineBanner Component]
```

## Component Details

- **File**: `src/components/InfoLineBanner/InfoLineBanner.tsx`
- **Data**: `InfoLineBannerData` in `src/models/constructor-items/common.ts` contains `text`, `mobileText`, `url`, `target`, `background`, one optional `prefix` marker and one `suffix` marker (each icon variant accepts an optional custom icon), `showCloseButton`, link `analyticsEvents`, close `closeAnalyticsEvents`, `className`. `background` accepts a preset (`contrast` or `brand`), a CSS color, or themed values.
- **React-only overrides**: `onClick` and `onClose` are also available through `navigation.infoLineBanner`.
- **Defaults**: contrast background via `--pc-color-base-contrast`, icon suffix showing an arrow, visible close button with a fixed Xmark icon and localized `aria-label`. The brand background uses `--g-color-base-brand`. Both constructor themes define the shared `--pc-color-base-neutral` and `--pc-color-base-contrast` tokens. Desktop and tablet have 40 px height; mobile can grow to fit a short wrapped message.
- **Figma sizing**: banner text uses Body 1, label text uses Caption 2. Square and rounded labels are 16 px and 20 px high, with borders drawn inside those heights. The banner has 24 px side insets. The 36 × 36 px close button contains a 16 px Xmark. On desktop and tablet, the message stays centered and icons are 16 px inside 24 px slots. Below 577 px, labels are hidden and the default arrow scales to two thirds of its 16 px slot. The prefix icon keeps its desktop size. Two lines of text make the mobile banner 52 px high. Glyph widths and text wrapping depend on the host font token.
- **Custom palette**: pass a CSS color or themed CSS colors as `background`. Define `--pc-info-line-banner-text-color` in a CSS class passed via `className` to override `--g-color-text-light-primary` for a custom background. The `contrast` and `brand` presets always use their theme tokens.
- **Dismissal**: closing hides the banner until its current React instance unmounts. Remounting shows it again.
- **Analytics**: a close click sends the default `info-line-banner-close-click` event when automatic events are enabled. Consumers can supply a separate `closeAnalyticsEvents` event independently of the link click event.
