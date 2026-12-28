import type {CustomConfig} from '../models/constructor';

import {CatalogCard} from './sub-blocks/CatalogCard/CatalogCard';
import {CatalogEmptyState} from './sub-blocks/CatalogEmptyState/CatalogEmptyState';

export {readCatalogQuery} from './pages/CatalogPage/catalogQuery';
export {CatalogPage} from './pages/CatalogPage/CatalogPage';
export {CatalogEmptyState, CatalogCard};
export type {
    CatalogCardProps,
    CatalogEmptyStateProps,
    CatalogFilterConfig,
    CatalogFiltersProps,
    CatalogFiltersValue,
    CatalogGridProps,
    CatalogOption,
    CatalogPageItem,
    CatalogPageProps,
    CatalogPaginationProps,
    CatalogQuery,
    CatalogRouter,
} from './models/catalog';
export {catalogSchemas} from './schema';

/** Pass to PageConstructor's custom prop to register catalog sub-blocks. */
export const catalogConfig = {
    subBlocks: {
        'catalog-card': CatalogCard,
        'catalog-empty-state': CatalogEmptyState,
    },
} satisfies CustomConfig;
