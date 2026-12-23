import type {
    CatalogFiltersProps,
    CatalogFiltersValue,
    CatalogQuery,
    CatalogRouter,
} from '../../models/catalog';

type FilterSettings = Omit<CatalogFiltersProps, 'value' | 'onChange'>;

function positiveInteger(value: string | number | null | undefined, fallback: number) {
    const parsedValue = Number(value);

    return Number.isSafeInteger(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

export function readCatalogQuery(
    query: CatalogRouter['query'],
    settings: FilterSettings = {},
    defaultPageSize: number,
) {
    const value: CatalogFiltersValue = {};

    if ((settings.search || settings.searchPlaceholder) && query.search) {
        value.search = String(query.search);
    }

    if ((settings.saved || settings.savedLabel) && query.saved === 'true') {
        value.saved = true;
    }

    if (settings.tabs?.some((tab) => tab.value === query.tab)) {
        value.tab = String(query.tab);
    }

    if (settings.sortOptions?.some((option) => option.value === query.sort)) {
        value.sort = String(query.sort);
    }

    for (const filter of settings.filters ?? []) {
        const {queryParamName} = filter;
        const parameter = query[queryParamName];

        if (parameter === undefined || parameter === null || parameter === '') {
            continue;
        }

        if (filter.type === 'switch') {
            if (parameter === 'true') {
                value[queryParamName] = true;
            }

            continue;
        }

        const allowed = new Set(filter.options.map((option) => option.value));
        const selected = String(parameter)
            .split(',')
            .filter((id) => allowed.has(id));

        if (selected.length) {
            value[queryParamName] = [...new Set(selected)];
        }
    }

    return {
        value,
        page: positiveInteger(query.page, 1),
        pageSize: positiveInteger(query.perPage, defaultPageSize),
    };
}

function serializeFilter(value: CatalogFiltersValue[string]) {
    if (Array.isArray(value)) {
        return value.join(',') || null;
    }

    return value ? String(value) : null;
}

export function getFilterQueryChanges(previous: CatalogFiltersValue, next: CatalogFiltersValue) {
    const changes: CatalogQuery = {page: null};
    const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);

    for (const key of keys) {
        const nextParam = serializeFilter(next[key]);

        if (nextParam !== serializeFilter(previous[key])) {
            changes[key] = nextParam;
        }
    }

    return changes;
}
