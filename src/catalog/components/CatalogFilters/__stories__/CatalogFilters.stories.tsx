import {useArgs, useEffect} from '@storybook/preview-api';
import {Meta, StoryFn} from '@storybook/react';

import type {IndentValue} from '../../../../grid';
import type {
    CatalogFilterConfig,
    CatalogFiltersProps,
    CatalogFiltersValue,
} from '../../../models/catalog';
import {CatalogFilters} from '../CatalogFilters';

import data from './data.json';

import '../../../__stories__/preview.scss';

type FiltersArgs = Omit<CatalogFiltersProps, 'onChange' | 'filters'> & {
    filters: CatalogFilterConfig[];
    showSearch: boolean;
    showSaved: boolean;
    showTabs: boolean;
    showSort: boolean;
    visibleFilters: string[];
    indentTop: IndentValue;
    indentBottom: IndentValue;
};

const defaultFilters = data.default.filters as CatalogFilterConfig[];

const manyFilters: CatalogFilterConfig[] = [
    ...defaultFilters,
    {
        type: 'select',
        queryParamName: 'format',
        label: 'Sed eiusmod',
        options: [
            {value: 'veritatis', content: 'Veritatis'},
            {value: 'et-quasi', content: 'Et quasi'},
            {value: 'architecto-beatae', content: 'Architecto beatae'},
            {value: 'vitae-dicta-sunt', content: 'Vitae dicta sunt'},
            {value: 'explicabo', content: 'Explicabo'},
        ],
    },
    {
        type: 'select',
        queryParamName: 'region',
        label: 'Dolore magna',
        options: [
            {value: 'nemo-enim', content: 'Nemo enim'},
            {value: 'ipsam-voluptatem', content: 'Ipsam voluptatem'},
            {value: 'quia-voluptas-sit', content: 'Quia voluptas sit'},
        ],
    },
    {type: 'switch', queryParamName: 'optionB', label: 'Option B'},
    {type: 'switch', queryParamName: 'optionC', label: 'Option C'},
    {type: 'switch', queryParamName: 'optionD', label: 'Option D'},
];

const compactFilters = defaultFilters.filter((filter) => filter.type === 'select');

const getFilterKeys = (filters: CatalogFilterConfig[]) =>
    filters.map(({queryParamName}) => queryParamName);

const getVisibilityControl = (filters: CatalogFilterConfig[]) => ({
    visibleFilters: {
        options: getFilterKeys(filters),
        control: {
            type: 'check' as const,
            labels: Object.fromEntries(
                filters.map(({queryParamName, label}) => [queryParamName, label]),
            ),
        },
    },
});

const indentControl = {
    control: 'select' as const,
    options: ['0', 'xs', 's', 'm', 'l', 'xl', 'xxl'],
};

export default {
    id: 'catalog-blocks-catalogfilters',
    title: 'Catalog Page/Components/CatalogFilters',
    component: CatalogFilters,
    argTypes: {
        filters: {control: 'object'},
        accent: {control: 'radio', options: ['default', 'brand'], if: {arg: 'showTabs'}},
        showSearch: {control: 'boolean'},
        showSaved: {control: 'boolean'},
        showTabs: {control: 'boolean'},
        showSort: {control: 'boolean'},
        indentTop: indentControl,
        indentBottom: indentControl,
        indent: {table: {disable: true}},
        compact: {table: {disable: true}},
        searchPlaceholder: {table: {disable: true}},
        savedLabel: {table: {disable: true}},
    },
} as Meta<FiltersArgs>;

const defaultArgs: FiltersArgs = {
    ...data.default,
    filters: defaultFilters,
    visibleFilters: getFilterKeys(defaultFilters),
    showSearch: true,
    showSaved: true,
    showTabs: true,
    showSort: true,
    indentTop: 'l',
    indentBottom: 'l',
    accent: 'default',
};

// Simulate counts supplied by the application without loading a catalog.
function getPreviewTabs(tabs: FiltersArgs['tabs'], value: CatalogFiltersValue) {
    const filtered = Object.values(value).some(
        (item) => item === true || (Array.isArray(item) && item.length > 0),
    );
    const searching = Boolean(value.search?.trim());

    if (!filtered && !searching) {
        return tabs;
    }

    const counts = searching ? [9, 8, 1] : [12, 10, 2];

    return tabs?.map((tab, index) => ({...tab, count: counts[index] ?? tab.count}));
}

const Template: StoryFn<FiltersArgs> = (args, {argTypes}) => {
    const [, updateArgs] = useArgs<FiltersArgs>();

    const {
        showSearch,
        showSaved,
        showTabs,
        showSort,
        visibleFilters,
        indentTop,
        indentBottom,
        search,
        saved,
        tabs,
        sortOptions,
        filters,
        value,
        ...props
    } = args;

    const configuredKeys = argTypes.visibleFilters.options ?? [];
    const visibleConfigs = filters.filter(
        ({queryParamName: key}) => !configuredKeys.includes(key) || visibleFilters.includes(key),
    );

    const enabledKeys = new Set([
        ...getFilterKeys(visibleConfigs),
        ...(showSearch && search ? ['search'] : []),
        ...(showSaved && saved ? ['saved'] : []),
        ...(showTabs && tabs?.length ? ['tab'] : []),
        ...(showSort && sortOptions?.length ? ['sort'] : []),
    ]);

    const activeValues = Object.fromEntries(
        Object.entries(value).filter(([key]) => enabledKeys.has(key)),
    );

    useEffect(() => {
        if (Object.keys(activeValues).length !== Object.keys(value).length) {
            updateArgs({value: activeValues});
        }
    }, [activeValues, value, updateArgs]);

    return (
        <div className="pc-catalog-preview pc-catalog-preview_filters">
            <CatalogFilters
                {...props}
                indent={{top: indentTop, bottom: indentBottom}}
                filters={visibleConfigs}
                search={showSearch ? search : undefined}
                saved={showSaved ? saved : undefined}
                tabs={showTabs ? getPreviewTabs(tabs, activeValues) : undefined}
                sortOptions={showSort ? sortOptions : undefined}
                value={activeValues}
                onChange={(next) => updateArgs({value: next})}
            />
        </div>
    );
};

export const Default = Template.bind({});
Default.args = defaultArgs;
Default.argTypes = getVisibilityControl(defaultFilters);

export const ManyFilters = Template.bind({});
ManyFilters.args = {
    ...defaultArgs,
    filters: manyFilters,
    visibleFilters: getFilterKeys(manyFilters),
};
ManyFilters.argTypes = getVisibilityControl(manyFilters);

ManyFilters.play = async ({canvasElement, args}) => {
    const isDesktop =
        canvasElement.ownerDocument.defaultView?.matchMedia('(min-width: 1081px)').matches;

    if (
        !isDesktop ||
        args.compact ||
        !args.showSearch ||
        !args.search ||
        !args.showSaved ||
        !args.saved ||
        !args.visibleFilters.length ||
        !args.filters?.length
    ) {
        return;
    }

    const panel = canvasElement.querySelector('.pc-catalog-filters__panel');
    const search = canvasElement.querySelector('.pc-catalog-filters__search');

    if (!panel || !search) {
        throw new Error('Expected the search field and filter panel');
    }

    const {width} = panel.getBoundingClientRect();

    if (Math.abs(width - search.getBoundingClientRect().width) > 1) {
        throw new Error('The desktop filter panel must match the search field width');
    }

    for (const select of panel.querySelectorAll('.pc-catalog-filters__group')) {
        if (select.getBoundingClientRect().width < Math.min(width, 208)) {
            throw new Error('Catalog selects must wrap before shrinking below 208px');
        }
    }
};

export const Compact = Template.bind({});
Compact.args = {
    ...defaultArgs,
    compact: true,
    filters: compactFilters,
    visibleFilters: getFilterKeys(compactFilters),
    showTabs: false,
    showSaved: false,
    tabs: [],
    saved: undefined,
};
Compact.argTypes = {
    ...getVisibilityControl(compactFilters),
    showTabs: {table: {disable: true}},
    showSaved: {table: {disable: true}},
    tabs: {table: {disable: true}},
    saved: {table: {disable: true}},
};
