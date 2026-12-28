# CatalogFilters Usage

## Overview

Controlled search, multi-select groups, switches, saved items, tabs and sorting.

## Usage Graph

```mermaid
graph TD
    CatalogPage --> CatalogFilters
```

## Component Details

The `filters` array accepts `select` and `switch` entries. Selects always precede switches, with automatic wrapping and stable order within each group. Each `queryParamName` maps to a string array or boolean in the flat `value` object. The built-in keys are `search`, `saved`, `tab` and `sort`.

Provide `search.placeholder` and `saved.label` to enable the respective controls. The earlier `searchPlaceholder` and `savedLabel` props still work. Tabs and sorting are independent. Standard sorting appears on the right with tabs or on the left without them. Two options toggle on click. More options open a menu. Compact mode keeps sorting inline as a select.

Selects wrap at a minimum width of 208px. From 1081px, the standard filter panel shares the search column when the Saved button is present. On tablet and mobile, selected values follow the selects and precede the switches. Closing the mobile panel keeps selected labels visible and shows the count on the Filters button.

The internal filter component applies `indent` through `BlockBase`.

The owner handles `onChange` and resets pagination. Only the mobile panel expansion is local.

Source in `src/catalog/components/CatalogFilters/CatalogFilters.tsx`. Configure through the `filters` prop of `CatalogPage`.
