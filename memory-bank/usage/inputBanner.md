# InputBanner Component Usage

## Overview

`InputBanner` is a responsive banner with a text field, submit button, optional checkbox, and a controlled success state. It follows the Figma desktop, tablet, and mobile layouts. Callers provide text for the shared `Content` sub-block, form handlers, and optional theme and background settings.

## Usage Graph

```mermaid
graph TD
    InputBanner[InputBanner Component]
    Button[Button Component]
    TextInput[Gravity UI TextInput]
    Checkbox[Gravity UI Checkbox]
    Content[Content Sub-block]
    InputBanner --> Button
    InputBanner --> TextInput
    InputBanner --> Checkbox
    InputBanner --> Content
    Consumer[(no consumers yet)]
```

## Component Details

- **File**: `src/components/InputBanner/InputBanner.tsx`
- **Storybook**: `Components/Banners/InputBanner`
- **Props**: `InputBannerProps` in `src/components/InputBanner/types.ts`. `content` groups the form panel's title and optional description. `successContent` uses the same text fields and can also specify a success button.
- **State**: The parent controls `state`; `successContent` is optional for the default state and required for `state="success"`. The UIKit input and checkbox receive `value`/`defaultValue` and `checked`/`defaultChecked` directly. Local state tracks updates for `onSubmit`, while `input.value` and `checkbox.checked` may be controlled by the parent. `onSubmit` only reports form values and does not assume the request succeeded.
- **Theme**: `theme` defaults to `default` (page theme). Explicit `light` selects the light palette. Explicit `dark` uses light text and makes the `base` background black.
- **Background**: `background` accepts `base`, `contrast`, `brand`, `outline`, a CSS color, or themed strings. Presets are recognized by `isBannerBackgroundPreset` from `src/utils/bannerBackground.ts`. `contrast` uses `--pc-color-base-contrast` with a black fallback, and `brand` uses `--g-color-base-brand`. `outline` keeps its transparent fill and border. A single CSS color applies to both themes; an object selects a color for the active banner theme.
- **Customization**: `input` and `button` are required and pass options to their respective controls. `successContent.button` and `checkbox` are optional. `button` submits the form; `successContent.button` runs its `onClick` handler. Both buttons accept their own `theme`. `checkbox.content` supplies the checkbox label. Use `style` to set `--pc-input-banner-padding` or `--pc-input-banner-input-radius`.
- **Layout**: Form and text share a row at widths above 1080px. The card is at most 292 px high on desktop, with titles limited to three lines and descriptions shortened with an ellipsis when needed. On tablets, form and text stack and the full text is shown. On mobile, the input and button also stack.
- **Radii**: The card uses the shared `$borderRadius` variable. The input uses the UIKit radius for its size and shape. `--pc-input-banner-input-radius` overrides it through `--g-text-input-border-radius`.
