# Storybook Components in Page Constructor

This document provides an overview of the components in the Page Constructor library that are documented and tested in Storybook.

## Overview

Storybook is used in the Page Constructor project for component documentation and visual testing. It provides a way to view and interact with components in isolation, making it easier to develop and test them.

## Components with Storybook Stories

### Main Components

The following components in the src/components directory have Storybook stories:

1. **AnimateBlock**: Provides animation capabilities when elements enter the viewport. ✅ [Usage documented](usage/animateBlock.md)
2. **Author**: Displays author information. ✅ [Usage documented](usage/author.md)
3. **BackgroundImage**: Renders background images with optional compression. ✅ [Usage documented](usage/backgroundImage.md)
4. **BackgroundMedia**: Handles background media elements. ✅ [Usage documented](usage/backgroundMedia.md)
5. **BackLink**: Provides a link to navigate back. ✅ [Usage documented](usage/backLink.md)
6. **BalancedMasonry**: Creates a balanced masonry layout. ✅ [Usage documented](usage/balancedMasonry.md)
7. **BrandFooter**: Displays a branded footer. ✅ [Usage documented](usage/brandFooter.md)
8. **Button**: Renders styled buttons with various themes and sizes. ✅ [Usage documented](usage/button.md)
9. **CardBanner**: Vertical banner card with themed image and background variants. ✅ [Usage documented](usage/cardBanner.md) — `Main Components/Banners/CardBanner`
10. **ContentList**: Displays a list of content items. ✅ [Usage documented](usage/contentList.md)
11. **Control**: Provides form control elements. ✅ [Usage documented](usage/control.md)
12. **ErrorWrapper**: Handles error display and fallbacks. ✅ [Usage documented](usage/errorWrapper.md)
13. **FileLink**: Renders links to files with appropriate icons. ✅ [Usage documented](usage/fileLink.md)
14. **FullscreenImage**: Displays images in fullscreen mode. ✅ [Usage documented](usage/fullscreenImage.md)
15. **FullscreenMedia**: Handles fullscreen media display. ✅ [Usage documented](usage/fullscreenMedia.md)
16. **FullWidthBackground**: Creates full-width background elements. ✅ [Usage documented](usage/fullWidthBackground.md)
17. **HeaderBreadcrumbs**: Displays breadcrumb navigation in headers. ✅ [Usage documented](usage/headerBreadcrumbs.md)
18. **Image**: Renders images with various options. ✅ [Usage documented](usage/image.md)
19. **Link**: Provides styled link components. ✅ [Usage documented](usage/link.md)
20. **InfoLineBanner**: Configurable announcement strip (`Main Components/Banners/InfoLineBanner`). ✅ [Usage documented](usage/infoLineBanner.md)
21. **Map**: Integrates map functionality. ✅ [Usage documented](usage/map.md)
22. **Media**: Handles various media types. ✅ [Usage documented](usage/media.md)
23. **MetaInfo**: Displays metadata information. ✅ [Usage documented](usage/metaInfo.md)
24. **OverflowScroller**: Creates scrollable containers for overflowing content. ✅ [Usage documented](usage/overflowScroller.md)
25. **PromoBannerL / PromoBannerM**: Separate promotional components under `Main Components/Banners/PromoBanner/PromoBannerL` and `Main Components/Banners/PromoBanner/PromoBannerM`, both with a `Buttons` story comparing action counts and themes. ✅ [L usage](usage/promoBannerL.md) · [M usage](usage/promoBannerM.md) · [Shared behavior](usage/promoBanner.md)
26. **ReactPlayer**: Wraps the react-player library for video playback. ✅ [Usage documented](usage/reactPlayer.md)
27. **Table**: Renders table components. ✅ [Usage documented](usage/table.md)
28. **Title**: Displays styled title elements. ✅ [Usage documented](usage/title.md)
29. **ToggleArrow**: Provides toggle functionality with arrow indicators. ✅ [Usage documented](usage/toggleArrow.md)
30. **UnpublishedLabel**: Displays a label for unpublished content. ✅ [Usage documented](usage/unpublishedLabel.md)
31. **VideoBlock**: Handles video content display. ✅ [Usage documented](usage/videoBlock.md)
32. **YandexForm**: Integrates with Yandex Forms. ✅ [Usage documented](usage/yandexForm.md)
33. **YFMWrapper**: Renders Yandex Flavored Markdown content. ✅ [Usage documented](usage/yfmWrapper.md)

### Main Blocks

The following blocks in the src/blocks directory have Storybook stories:

1. **Banner**: A block component that displays a banner with title, subtitle, and call-to-action.
2. **CardLayout**: Provides a layout for displaying cards in a grid.
3. **Companies**: Displays a list of company logos or information.
4. **ContentLayout**: Provides a layout for content with various configurations.
5. **ExtendedFeatures**: Displays a list of features with extended information.
6. **FilterBlock**: Provides filtering functionality for content.
7. **FoldableList**: Displays a list that can be expanded or collapsed.
8. **Form**: Handles form display and submission.
9. **Header**: Displays a page header with navigation.
10. **Hero**: A hero section block with content area, optional right-side media, themed background, and breadcrumb navigation. ✅ [Usage documented](usage/heroBlock.md) | [Dependencies](blockDeps/hero.md)
11. **Info**: Displays information in a structured format.
12. **Map**: Integrates map functionality into a block.
13. **Media**: Handles various media types in a block format.
14. **Questions**: Displays a list of questions and answers (FAQ).
15. **Share**: Provides social media sharing functionality.
16. **Slider**: Creates a carousel/slider for content.
17. **SliderNew**: An updated version of the Slider block.
18. **Strip**: Displays child cards or a themed responsive image strip in adaptive wrap or marquee layouts. ✅ [Usage documented](usage/strip.md) | [Dependencies](blockDeps/strip.md)
19. **Table**: Displays tabular data in a block format.
20. **Tabs**: Provides tabbed navigation for content.

### Catalog Page

- `Catalog Page/Components/CatalogFilters`
- `Catalog Page/Components/CatalogPagination`
- `Catalog Page/Sub-blocks/CatalogCard`
- `Catalog Page/Sub-blocks/CatalogEmptyState`
- `Catalog Page/Pages/CatalogPage`

### Indents

The following component in the src/Indents directory has Storybook stories:

1. **Indents**: A component for managing spacing and indentation in layouts.

### Main Sub-blocks

The following sub-blocks in the src/sub-blocks directory have Storybook stories:

1. **BackgroundCard**: A sub-block for displaying content with a background. ✅ [Usage documented](usage/backgroundCard.md)
2. **BasicCard**: A simple card sub-block for displaying content. ✅ [Usage documented](usage/basicCard.md)
3. **Content**: A sub-block for displaying content in a structured format. ✅ [Usage documented](usage/content.md)
4. **Divider**: A sub-block for creating visual dividers between content. ✅ [Usage documented](usage/divider.md)
5. **HubspotForm**: A sub-block for integrating Hubspot forms. ✅ [Usage documented](usage/hubspotForm.md)
6. **ImageCard**: A sub-block for displaying images with card-like styling. ✅ [Usage documented](usage/imageCard.md)
7. **LayoutItem**: A sub-block for creating layout structures. ✅ [Usage documented](usage/layoutItem.md)
8. **MediaCard**: A sub-block for displaying media content in a card format. ✅ [Usage documented](usage/mediaCard.md)
9. **PriceCard**: A sub-block for displaying pricing information. ✅ [Usage documented](usage/priceCard.md)
10. **Quote**: A sub-block for displaying quotations. ✅ [Usage documented](usage/quote.md)

### Containers

The following containers in the src/containers directory have Storybook stories:

1. **PageConstructor**: The main container component that renders the page based on the provided content configuration. The stories demonstrate custom blocks integration, custom navigation items, custom loadable components, and custom decorators.

### Editor

The following components in the src/editor directory have Storybook stories:

1. **Editor**: The editor container component that provides the page construction interface.

### Navigation

The following components in the src/navigation directory have Storybook stories:

1. **Navigation**: The navigation component that renders navigation items based on the provided configuration. It includes examples of custom navigation buttons and custom navigation components.

## Storybook Structure

Each component with Storybook integration typically has:

1. A **stories** directory containing:

   - A .stories.tsx file defining the component's stories
   - A data.json file with example data for the stories
   - A .mdx file for documentation (primarily for blocks)

2. Stories are organized using the Storybook component hierarchy, for example:
   - Main Blocks/Banner for the Banner block
   - Main Components/Links and buttons/Button for the Button component
   - Main Sub-blocks/Cards/BasicCard for the BasicCard sub-block
   - Catalog Page/Pages/CatalogPage for the complete catalog

Existing stories use explicit metadata IDs to preserve links when section titles change.

## Storybook Template

The project includes a StoryTemplate.mdx file in the src/demo directory that provides a consistent template for Storybook documentation. This template includes:

- Title
- Subtitle
- Primary example
- Controls
- Additional stories

## Usage in Development

Storybook serves several purposes in the Page Constructor development workflow:

1. **Component Documentation**: Provides a visual reference for available components
2. **Visual Testing**: Allows testing components in isolation
3. **Development Environment**: Facilitates component development without needing the full application
4. **Example Usage**: Demonstrates how to use components with various props and configurations
