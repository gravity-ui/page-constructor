# Active Context: Page Constructor

## Current Focus

The Page Constructor library is currently focused on providing a comprehensive solution for building web pages using a component-based approach. The library consists of several key parts:

1. **Core Library**: The main React components for rendering pages based on JSON data
2. **Editor**: A visual interface for creating and editing pages
3. **Widget**: An embeddable component for previewing pages
4. **Server Utilities**: Tools for transforming content on the server side

## Recent Changes

Added the `CatalogEmptyState` sub-block for application-provided messages, configurable desktop grid columns and compact catalog filters.

The optional catalog entry point exports CatalogPage and two reusable sub-blocks, CatalogCard and CatalogEmptyState. Filters, grid and pagination are internal components.

Recent development has focused on:

- **CardBanner component**: Added a vertical banner card with themed imagery, four content sizes, optional actions, and five background palettes.

- **PromoBanner**: Split the L/M layouts into independent `PromoBannerL` and `PromoBannerM` implementations in one folder, with shared types/utilities/styles, separate Storybook groups, and independent XL/L/M/S content sizes. No base renderer or `layout` prop. Replaced `variant` with `background`, accepting four CSS presets, CSS color strings, and `{light, dark}` string values; custom text follows the page theme with no `textColor` override. The palette comparison story is now `Background`.

- **InfoLineBanner**: Added a configurable announcement component with navigation placement, responsive copy, themed colours, label/icon variants, and dismissal for the current component instance.

- **Strip Block**: Added a collection with alternative Slider-style `children` and Companies-style themed responsive `images` contracts, adaptive wrap and accessible marquee layouts, responsive 12-column card sizing, shared item height, configurable spacing, and Storybook coverage.

1. **Shared Themed Video Button** (Branch `aeksandla/new-video-btn-theme`, commits a066eee3 → c6dfebd4 → b224747d → 035e726a):

   - **Shared Renderer**: Added internal `VideoButton`; `ReactPlayer` and `VideoBlock` no longer own duplicate play-button markup and styles
   - **Custom Theme**: Added `PlayButtonThemes.Custom` and `PlayButtonColors` with base and hover colors for the circle and triangle
   - **Project Defaults**: Added `projectSettings.defaultVideoButtonSettings` to `ProjectSettingsContext`; its colors may be plain or light/dark themed values
   - **Theme Resolution**: Custom colors are resolved with `getThemedValue()` and passed to SCSS through `--pc-video-button-*` variables
   - **VideoBlock Configuration**: `VideoBlock.playButton` now accepts either a custom `ReactNode` or a `VideoButtonProps` object
   - **Current Boundaries**: `VideoButton` is internal; JSON Schema still accepts only `blue | grey`; `ReactPlayer` defaults an omitted local theme to `blue`, so its project custom palette requires `playButton.theme = custom`
   - **Detailed Usage**: See `usage/videoButton.md`, plus the updated `usage/videoBlock.md` and `usage/reactPlayer.md`

2. **FilterBlock Analytics Enhancement** (Branch `filter_block_analytics`, commits bf0ca3da → db2bc170 → 14b950e3):

   - **Analytics on Tags**: `FilterTag` type now includes `analyticsEvent?: AnalyticsEventsProp` — each tag button can carry its own analytics event
   - **Analytics on allTag**: `allTag` prop unified — previously separate `allTagsAnalytics` is gone; `allTag` now accepts `boolean | string | FilterTag` where object form carries `label` + `analyticsEvent`
   - **handleSelectTab Callback**: New `handleSelectTab` in `FilterBlock.tsx` fires `useAnalytics` with the tab's `analyticsEvent` on selection
   - **ButtonTabsItemProps Extended**: `analyticsEvent?: AnalyticsEventsProp` added to `ButtonTabsItemProps` so analytics metadata flows through the tab system
   - **Schema Updated**: `FilterTagProps` in `schema.ts` now includes `analyticsEvent: AnalyticsEventSchema`; `allTag` oneOf supports boolean / string / FilterTagProps object

3. **Title Component Analytics Enhancement** (Commit f0f0c970):

   - **Analytics Events Support**: Added `analyticsEvents?: AnalyticsEventsBase` prop to TitleItem component
   - **Enhanced Click Handling**: New `handleClick` function combines analytics tracking with existing onClick functionality
   - **Type System Updates**: Extended `TitleItemFullProps` and `TitleItemProps` interfaces to inherit from `AnalyticsEventsBase`
   - **Documentation Updates**: Updated README.md with description of new `analyticsEvents` parameter
   - **Hook Integration**: Uses `useAnalytics` hook for consistent analytics event handling
   - **Backward Compatibility**: Maintains existing onClick behavior while adding optional analytics tracking
   - **Event Flow**: Analytics events are triggered before existing onClick handlers for proper event sequencing

4. **Gravity Icons Integration** (Commits a72c3f3 and 8a8aa02):

   - **New Icon Component**: Created universal component `src/components/Icon/Icon.tsx` for working with icons
   - **Gravity UI Icons Support**: Integration with `@gravity-ui/icons` library for using ready-made icons
   - **New GravityIconProps Type**: Added type for gravity icons configuration with color support ('brand' | 'text-color')
   - **BasicCard Update**: Added support for `gravityIcon` prop in BasicCard component
   - **ContentList Update**: Added support for gravity icons in content lists
   - **IconWrapper Update**: Extended support for gravity icons in IconWrapper component
   - **Schema Validation**: Added validation for GravityIconProps in BasicCard and Content schemas
   - **Storybook Examples**: Added new stories to demonstrate gravity icons

5. **Button Component Enhancement**: Added support for icons through the `img` prop

   - Support for Gravity UI icons (React components)
   - Support for custom SVG strings
   - Configurable icon positioning (left/right)
   - Configurable icon size

6. **HeaderBlock Enhancements**: Significant updates to HeaderBlock with new functionality:

   - **New Content Properties**: Added `additionalInfo`, `overtitle`, and `status` for richer content structure
   - **Custom Rendering**: Added `renderTitle` function prop for custom title rendering
   - **Enhanced Background Support**: New `fullWidthMedia` property for full-width media backgrounds
   - **Improved Media Control**: Added `mediaView` and `mediaClassName` for better media customization
   - **Layout Customization**: Added `contentWrapperClassName` for custom styling of the content-wrapper element
   - **Content Inner Customization**: Added `contentInnerClassName` for custom styling of the content-inner element
   - **Accessibility Improvements**: Enhanced ARIA support with `useUniqId()` and proper labeling
   - **Context Integration**: Better integration with `useWindowWidth` and responsive breakpoints
   - **Component Architecture**: Refactored background rendering into separate `Background` and `FullWidthBackground` components
   - **Props Refactoring**: Renamed `containerFluidClassName` to `contentWrapperClassName` for better clarity

7. **Text Size Enhancement**: Updated `textSize` constant in `src/schema/validators/common.ts`:

   - **Previous values**: `['s', 'm', 'l']`
   - **Current values**: `['xs', 's', 'sm', 'm', 'l']`
   - Added new smaller sizes: `'xs'` (extra small) and `'sm'` (small-medium)
   - This affects all components that use text sizing: Links, FileLinkProps, TitleProps, and various blocks
   - Updated TypeScript type `TextSize` to include new values

8. **Card Component Standardization**: Updated BasicCard, LayoutItem, BackgroundCard, and ImageCard with consistent patterns:

   - Standardized `controlPosition` prop for flexible control placement ('content' vs 'footer')
   - Enhanced accessibility with `useUniqId()` for proper ARIA labeling
   - Consistent size defaults (size='s') across all card components
   - Unified theme support using `getThemedValue` utility
   - Improved integration with the Content sub-block

9. **Accessibility Improvements**: Enhanced ARIA attributes and ID management across card components
10. **Control Positioning**: New flexible control positioning system allowing buttons/links in footer area
11. **Performance Optimization**: Reducing bundle size and improving rendering performance
12. **Documentation**: Expanding Storybook examples and documentation

13. **Hover Background Color Enhancement**: Added support for customizable hover background colors in BasicCard component:

    - **Schema Support**: Added `hoverBackgroundColor` property to BasicCard schema as optional string field (**deprecated**)
    - **Component Implementation**: BasicCard component now accepts `hoverBackgroundColor` prop and applies it as CSS custom property `--hover-background-color` (**deprecated**)
    - **CSS Integration**: Uses existing `background-hover()` mixin in CardBase component that applies the custom property on hover
    - **Flexible Styling**: Allows any valid CSS color value (hex, rgb, rgba, named colors, etc.)
    - **Backward Compatibility**: Optional property that doesn't affect existing implementations

14. **CardLayout Title Centering Enhancement**: Added title centering support for CardLayout block:

    - **New Prop**: Added `centered?: boolean` prop to `CardLayoutBlockProps` for centering title and subtitle
    - **Default Behavior**: Default value is `false`, maintaining backward compatibility (left-aligned by default)
    - **Title Component Enhancement**: Extended `Title` component with `colJustifyContent?: GridJustifyContent` prop for controlling title and subtitle alignment
    - **Responsive Behavior**: Dynamic `colSizes` based on `centered` prop:
      - When `centered === false`: `sm: 8` (allows left-aligned title with narrower column)
      - When `centered === true`: `sm: 12` (full width for centered title)
    - **Implementation Logic**: Uses conditional check `centered ? GridJustifyContent.Center : GridJustifyContent.Start` for alignment and `centered ? 12 : 8` for column size
    - **No Breaking Changes**: All changes are backward compatible with default `centered: false` value

## Active Decisions and Considerations

### Architecture

- **Component Structure**: The library follows a hierarchical component structure with blocks, sub-blocks, and base components
- **Context Providers**: Multiple context providers manage different aspects of the application (theme, mobile detection, analytics, etc.)
- **Type System**: A comprehensive TypeScript type system ensures type safety and developer experience
- **Responsive Design**: Enhanced integration with window width context and breakpoint constants for better mobile adaptation
- **Component Composition**: Complex blocks like HeaderBlock use internal component composition (Background, FullWidthBackground) for better maintainability

### Block System

- **Block Types**: Each block has a specific type and set of properties
- **Schema Validation**: JSON Schema validation ensures data integrity
- **Theming**: Blocks support light and dark themes with themed properties
- **Animation**: Blocks can be animated with configurable settings

### Editor Experience

- **Real-time Preview**: Changes in the editor are immediately reflected in the preview
- **Code Editing**: Support for direct JSON/YAML editing
- **Form-based Editing**: User-friendly forms for configuring block properties
- **Block Templates**: Pre-defined templates for common block configurations

### Integration Patterns

- **Custom Blocks**: Applications can register custom blocks
- **Server Transformation**: Content can be transformed on the server side
- **Analytics Integration**: Hooks for tracking user interactions with enhanced Title component analytics support
- **Internationalization**: Support for multiple languages
- **Analytics Event Flow**: Consistent analytics handling through `useAnalytics` hook across components

## Next Steps

The following areas are being considered for future development:

1. **Component Standardization**: Apply the card component patterns to other sub-blocks and components
2. **YAML Support**: Enhancing support for YAML format
3. **Mobile Optimization**: Improving mobile experience for both editor and rendered pages
4. **Performance Enhancements**: Further optimizing bundle size and rendering performance
5. **Accessibility Compliance**: Continue expanding accessibility improvements to all components
6. **Documentation Expansion**: Update documentation to reflect new card component patterns

## Important Patterns and Preferences

### Code Organization

- **Component Structure**: Each block is in its own directory with component, styles, schema, and tests
- **Type Definitions**: Comprehensive TypeScript types for all components and data structures
- **Context Usage**: React context for sharing configuration and state
- **Styling Approach**: SCSS with BEM methodology for styling

### Development Workflow

- **Testing**: Unit tests with Jest and end-to-end tests with Playwright
- **Documentation**: Storybook for component documentation and examples
- **Release Process**: Semantic versioning with automated releases
- **Code Quality**: ESLint, Stylelint, and Prettier for code quality and formatting

## Learnings and Project Insights

### Successful Patterns

1. **Component-based Architecture**: The component-based approach has proven flexible and maintainable
2. **TypeScript Integration**: Strong typing has improved developer experience and reduced errors
3. **Context Providers**: Using context providers for configuration has simplified component implementation
4. **Schema Validation**: JSON Schema validation has ensured data integrity
5. **Card Component Standardization**: Recent updates to BasicCard, LayoutItem, BackgroundCard, and ImageCard demonstrate the value of consistent patterns across similar components

### Recent Achievements

1. **HeaderBlock Enhancement**: Significant improvements to HeaderBlock functionality:

   - Improved media control with `mediaClassName` props
   - Added layout customization with `contentWrapperClassName` prop

2. **Accessibility Enhancement**: Improved ARIA support across components with proper ID management
3. **Control Positioning Flexibility**: New `controlPosition` prop provides better layout control
4. **Theme Integration**: Consistent theme support using `getThemedValue` utility
5. **Component Consistency**: Standardized patterns across card components improve maintainability

### Documentation Updates

- Created detailed documentation of card component updates in [`cardComponentUpdates.md`](cardComponentUpdates.md)
- Created comprehensive documentation of Gravity Icons integration in [`gravityIconsIntegration.md`](gravityIconsIntegration.md)
- Updated system patterns to reflect new card architecture and icon system
- Enhanced progress tracking to include sub-block component improvements and icon system enhancements

### Challenges

1. **Bundle Size**: Managing bundle size with many dependencies
2. **Mobile Experience**: Ensuring consistent experience across devices
3. **Backward Compatibility**: Maintaining compatibility while evolving the API
4. **Documentation**: Keeping documentation up-to-date with new features

### Key Insights

1. **Flexibility vs. Simplicity**: Balancing flexibility for developers with simplicity for content creators
2. **Performance Considerations**: Optimizing performance for large pages with many blocks
3. **Integration Challenges**: Addressing challenges when integrating with different applications
4. **User Experience**: Focusing on both developer and end-user experience
5. **Icon Integration**: Successfully extended Button component to support both Gravity UI icons and custom SVG strings while maintaining backward compatibility
6. **Analytics Integration**: Successfully added analytics support to Title component with proper event sequencing and backward compatibility
