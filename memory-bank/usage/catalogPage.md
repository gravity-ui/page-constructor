# CatalogPage

Import CatalogPage, CatalogPageProps and CatalogPageItem from `@gravity-ui/page-constructor/catalog`.
The container composes optional CatalogFilters, CatalogGrid, CatalogCard, CatalogPagination
and CatalogEmptyState. It does not own queries or fetch data.

The application passes all visible items with stable IDs. Replace them on pagination changes,
append on Show more, and reset to page one when the filters change. Return the request promise from each filter or pagination handler.
CatalogPage tracks the latest promise and calls onLoadError on failure. Preloaded items
render immediately. With no items, an optional onInitialLoad callback runs once on mount. The page keeps existing cards visible and suppresses empty results while loading.
Use onSaveChange(id, saved) to update the application store.

The CatalogPage story demonstrates the grid with local data and simulated requests.
Only CatalogCard and CatalogEmptyState are registered in catalogConfig.subBlocks.

When a router is supplied, readCatalogQuery maps decoded URL values to filter values, page
and page size. The application handles navigation, provides the matching items and merges
updateQueryCallback patches, removing nulls. Selects use comma-separated option IDs under
their own queryParamName. Only the router encodes these strings. Without a router, the page
uses the existing controlled filter and pagination props.
