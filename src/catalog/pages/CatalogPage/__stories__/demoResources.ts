import type {
    CatalogFilterConfig,
    CatalogFiltersValue,
    CatalogPageItem,
} from '../../../models/catalog';

import cards from './cards.json';
import filterData from '../../../components/CatalogFilters/__stories__/data.json';

export const {search, saved, sortOptions, tabs: defaultTabs} = filterData.default;
export const filters = filterData.default.filters as CatalogFilterConfig[];

const titles = [
    ...cards.map(({title}) => title),
    'Sed ut perspiciatis unde omnis iste natus error',
    'Nemo enim ipsam voluptatem quia voluptas sit',
    'Neque porro quisquam est qui dolorem ipsum',
    'Ut enim ad minima veniam, quis nostrum exercitationem',
    'Quis autem vel eum iure reprehenderit',
    'At vero eos et accusamus et iusto odio dignissimos',
    'Nam libero tempore, cum soluta nobis est eligendi optio',
    'Temporibus autem quibusdam et aut officiis debitis',
    'Itaque earum rerum hic tenetur a sapiente delectus',
    'Omnis voluptas assumenda est, omnis dolor repellendus',
    'Maecenas sed diam eget risus varius blandit',
    'Integer posuere erat a ante venenatis dapibus',
    'Donec ullamcorper nulla non metus auctor fringilla',
    'Aenean lacinia bibendum nulla sed consectetur',
    'Cras mattis consectetur purus sit amet fermentum',
    'Nullam quis risus eget urna mollis ornare vel eu leo',
    'Etiam porta sem malesuada magna mollis euismod',
    'Praesent commodo cursus magna, vel scelerisque nisl',
    'Morbi leo risus, porta ac consectetur ac, vestibulum at eros',
    'Vivamus sagittis lacus vel augue laoreet rutrum',
    'Fusce dapibus, tellus ac cursus commodo',
    'Curabitur blandit tempus porttitor',
    'Vestibulum id ligula porta felis euismod semper',
    'Aenean eu leo quam, pellentesque ornare sem',
    'Donec sed odio dui, cras justo odio',
    'Cum sociis natoque penatibus et magnis dis parturient montes',
];

const resources = titles.map((title, index) => {
    const card = cards[index % cards.length];
    const date = new Date(Date.UTC(2026, 9, 12 - index));

    return {
        ...card,
        title,
        id: index + 1,
        url: `#resource-${index + 1}`,
        metadata: [
            date.toLocaleDateString('en-US', {dateStyle: 'long', timeZone: 'UTC'}),
            card.metadata[1],
        ],
        category: index % 3 === 0 ? 'reports' : 'articles',
    };
});

function matchesFilters(item: (typeof resources)[number], value: CatalogFiltersValue) {
    const query = value.search?.trim().toLowerCase();

    if (query && ![item.title, ...item.tags].some((text) => text.toLowerCase().includes(query))) {
        return false;
    }

    return filters.every((filter) => {
        const selection = value[filter.queryParamName];

        if (filter.type === 'switch') {
            return !selection || item.id % 2 === 0;
        }

        const option = filter.options[(item.id - 1) % filter.options.length];

        return !Array.isArray(selection) || !selection.length || selection.includes(option.value);
    });
}

export function getCatalogResults(
    value: CatalogFiltersValue,
    savedIds?: Set<CatalogPageItem['id']>,
) {
    const filteredResources = resources.filter((resource) => {
        if (savedIds && value.saved && !savedIds.has(resource.id)) {
            return false;
        }

        return matchesFilters(resource, value);
    });

    const getTabResources = (tab?: string) =>
        !tab || tab === 'all'
            ? filteredResources
            : filteredResources.filter((resource) => resource.category === tab);

    const tabsWithCounts = defaultTabs.map((tab) => ({
        ...tab,
        count: getTabResources(tab.value).length,
    }));
    const selectedResources = getTabResources(value.tab);

    if (value.sort === 'oldest') {
        selectedResources.reverse();
    }

    return {tabs: tabsWithCounts, resources: selectedResources};
}
