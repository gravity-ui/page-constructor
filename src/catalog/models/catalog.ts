import type {BlockBaseProps, ThemedImage} from '../../models';

export type CatalogOption = {value: string; content: string};

export type CatalogFilterConfig = {
    /** Unique key in the selection, excluding search, saved, tab, sort, page and perPage. */
    queryParamName: string;
    label: string;
} & ({type: 'select'; options: CatalogOption[]} | {type: 'switch'});

export interface CatalogFiltersValue {
    [queryParamName: string]: string[] | boolean | string | undefined;
    search?: string;
    saved?: boolean;
    tab?: string;
    sort?: string;
}

// A returned promise keeps the catalog busy until the application updates its data.
type CatalogLoadResult = void | Promise<unknown>;

export interface CatalogFiltersProps {
    indent?: BlockBaseProps['indent'];
    compact?: boolean;
    accent?: 'default' | 'brand';
    search?: {placeholder: string};
    saved?: {label: string};
    /** @deprecated Use search.placeholder. */
    searchPlaceholder?: string;
    /** @deprecated Use saved.label. */
    savedLabel?: string;
    filters?: CatalogFilterConfig[];
    tabs?: (CatalogOption & {count?: number})[];
    sortOptions?: (CatalogOption & {ascending?: boolean})[];
    value: CatalogFiltersValue;
    onChange: (value: CatalogFiltersValue) => CatalogLoadResult;
    className?: string;
}

export interface CatalogCardProps {
    title: string;
    url?: string;
    image?: ThemedImage;
    logo?: ThemedImage;
    logoPosition?: 'above' | 'overlay';
    /** In overlay mode, inset the cover from the card edge. Defaults to true. */
    inset?: boolean;
    border?: 'outline' | 'shadow' | 'none';
    tags?: string[];
    metadata?: string[];
    saved?: boolean;
    saveCount?: number;
    onSaveChange?: (saved: boolean) => void;
    className?: string;
}

export interface CatalogGridProps {
    columns?: 1 | 2 | 3;
    children: React.ReactNode;
    className?: string;
}

export interface CatalogEmptyStateProps {
    title: string;
    description?: string;
    className?: string;
}

export interface CatalogPaginationProps {
    accent?: 'default' | 'brand';
    showPagination?: boolean;
    page: number;
    pageSize: number;
    total: number;
    pageSizeOptions?: number[];
    showInput?: boolean;
    loading?: boolean;
    onChange: (page: number, pageSize: number) => CatalogLoadResult;
    onShowMore?: (nextPage: number) => CatalogLoadResult;
    className?: string;
}

export type CatalogPageItem = Omit<CatalogCardProps, 'onSaveChange'> & {id: string | number};

export type CatalogQuery = Record<string, string | number | null>;

export interface CatalogRouter {
    /** Decoded query parameters supplied by the application router. */
    query: Readonly<Partial<CatalogQuery>>;
    /** Merge this patch into the current query. A null value removes the key. */
    updateQueryCallback: (changes: CatalogQuery) => void;
}

export interface CatalogPageProps {
    router?: CatalogRouter;
    filters?: CatalogFiltersProps;
    /** All visible cards, including previously appended pages. */
    items: CatalogPageItem[];
    grid?: Omit<CatalogGridProps, 'children'>;
    pagination: Omit<CatalogPaginationProps, 'loading'>;
    emptyState: CatalogEmptyStateProps;
    /** Called once on mount when the first page was not supplied. */
    onInitialLoad?: () => Promise<unknown>;
    /** Receives failures from the latest request. */
    onLoadError?: (error: unknown) => void;
    onSaveChange?: (id: CatalogPageItem['id'], saved: boolean) => void;
    className?: string;
}
