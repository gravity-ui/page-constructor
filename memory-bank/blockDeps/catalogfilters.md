# CatalogFilters

## Dependency Graph

```mermaid
graph TD
    CatalogPage --> CatalogFilters
    CatalogFilters --> BlockBase
    CatalogFilters --> CatalogFilterToolbar
    CatalogFilters --> CatalogFilterPanel
    CatalogFilters --> CatalogFilterSelection
    CatalogFilters --> CatalogFilterBar
    CatalogFilterBar --> CatalogSort
    CatalogFilterBar --> TabList
    CatalogFilterToolbar --> TextInput
    CatalogFilterToolbar --> Button
    CatalogFilterPanel --> Select
    CatalogFilterPanel --> Switch
    CatalogFilterSelection --> Label
    CatalogFilterSelection --> Button
    CatalogSort --> Button
    CatalogSort --> Select
```
