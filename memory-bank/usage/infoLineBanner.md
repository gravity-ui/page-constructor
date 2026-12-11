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
- **Data**: `InfoLineBannerData` in `src/models/constructor-items/common.ts` contains `text`, `mobileText`, `url`, `target`, `variant`, one optional `prefix` marker and one `suffix` marker (each icon variant accepts an optional custom icon), `showCloseButton`, link `analyticsEvents`, close `closeAnalyticsEvents`, `className`. Themed `backgroundColor` and `textColor` are available only for `variant: 'custom'`.
- **React-only overrides**: `onClick` and `onClose` are also available through `navigation.infoLineBanner`.
- **Defaults**: contrast background via `--pc-color-base-contrast`, icon suffix showing an arrow, visible close button with a fixed Xmark icon and localized `aria-label`. The brand background uses `--g-color-base-brand`. Both constructor themes define the shared `--pc-color-base-neutral` and `--pc-color-base-contrast` tokens. Desktop and tablet have 40 px height; mobile can grow to fit a short wrapped message.
- **Figma sizing**: banner text uses Body 1, label text uses Caption 2. Square and rounded labels are 16 px and 20 px high, with borders drawn inside those heights. On desktop/tablet, icons are 16 px inside 24 px slots. The mobile suffix icon uses a 16 px slot; the close button remains a 24 px hit area with a 16 px Xmark, inset 12 px from the right. The tablet layout starts at 577 px; below that width, mobile labels are hidden. Two lines of text make the mobile banner 52 px high. The Figma example uses YS Text while Storybook's default Gravity theme uses Inter, so glyph widths and text wrapping depend on the host font token.
- **Custom palette**: `variant: 'custom'` has no built-in background; pass `backgroundColor` (and `textColor` when needed) to define the palette. The `contrast` and `brand` variants always take their background and text colors from CSS variables, even if invalid runtime data includes color props.
- **Dismissal**: closing hides the banner until its current React instance unmounts. Remounting shows it again.
- **Analytics**: a close click sends the default `info-line-banner-close-click` event when automatic events are enabled. Consumers can supply a separate `closeAnalyticsEvents` event independently of the link click event.
