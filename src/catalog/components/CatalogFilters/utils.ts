import type {CatalogFilterConfig, CatalogFiltersValue, CatalogOption} from '../../models/catalog';

export type SelectedFilterOption = CatalogOption & {queryParamName: string};

export function getSelectedValues(value: CatalogFiltersValue[string]): string[] {
    return Array.isArray(value) ? value : [];
}

export function getFilterSelection(filters: CatalogFilterConfig[], value: CatalogFiltersValue) {
    const selects = filters.filter((filter) => filter.type === 'select');
    const toggles = filters.filter((filter) => filter.type === 'switch');

    const selectedOptions = selects.flatMap(({queryParamName, options}) => {
        const selectedValues = getSelectedValues(value[queryParamName]);

        return options
            .filter((option) => selectedValues.includes(option.value))
            .map((option) => ({...option, queryParamName}));
    });

    const activeToggleCount = toggles.filter(
        ({queryParamName}) => value[queryParamName] === true,
    ).length;
    const selectedCount = selectedOptions.length + activeToggleCount;

    return {selects, toggles, selectedOptions, selectedCount};
}
