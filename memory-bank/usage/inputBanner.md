# InputBanner Component Usage

## Overview

`InputBanner` is a responsive banner with a text field, submit button, optional checkbox, and a controlled success state. It follows the Figma desktop, tablet, and mobile layouts. Callers provide text for the shared `Content` sub-block, form handlers, and a background variant. CSS variables on `style` allow palette and spacing overrides.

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
- **Props**: `InputBannerProps` in `src/components/InputBanner/types.ts`.
- **State**: The parent controls `state`; `successContent` is optional for the default state and required for `state="success"`. The UIKit input and checkbox receive `value`/`defaultValue` and `checked`/`defaultChecked` directly. Local state tracks updates for `onSubmit`, while `input.value` and `checkbox.checked` may be controlled by the parent. `onSubmit` only reports form values and does not assume the request succeeded.
- **Theme**: Uses `useTheme()` like the other banners. The `variant` selects a token background; `background` is available only for `custom`. Custom colors may use `ThemeSupporting<string>`.
- **Customization**: `input` and `button` are required and pass options to their respective controls. `successContent.button` and `checkbox` are optional. `button` submits the form; `successContent.button` runs its `onClick` handler. `checkbox.content` supplies the checkbox label. The `style` prop supports `--pc-input-banner-*` palette and padding variables.
- **Layout**: Form and text share a row at widths above 1080px, stack on tablets, and the input and button stack on mobile.
