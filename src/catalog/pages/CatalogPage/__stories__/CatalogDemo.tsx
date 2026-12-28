import * as React from 'react';

import type {
    CatalogFiltersValue,
    CatalogPageItem,
    CatalogPageProps,
    CatalogQuery,
} from '../../../models/catalog';
import {CatalogPage} from '../CatalogPage';
import {readCatalogQuery} from '../catalogQuery';

import {defaultTabs, filters, getCatalogResults, saved, search, sortOptions} from './demoResources';
import {readPreviewQuery, useDemoRouter} from './useDemoRouter';

import emptyStates from '../../../sub-blocks/CatalogEmptyState/__stories__/data.json';

export const demoArgs = {
    columns: 3 as const,
    accent: 'default' as const,
    showPagination: true,
    showMore: true,
    showSaving: true,
    showLogos: true,
    showPageSize: false,
};

export const demoControls = {
    columns: {control: 'inline-radio' as const, options: [1, 2, 3]},
    accent: {control: 'inline-radio' as const, options: ['default', 'brand']},
};

export type DemoProps = {
    columns: 1 | 2 | 3;
    accent: 'default' | 'brand';
    showPagination: boolean;
    showMore: boolean;
    showSaving: boolean;
    showLogos: boolean;
    showPageSize: boolean;
};

const defaultPageSize = 6;
const requestDelayMs = 1000;
const filterSettings = {filters, search, saved, sortOptions, tabs: defaultTabs};

function getDemoQuery(query: Readonly<Partial<CatalogQuery>>) {
    const state = readCatalogQuery(query, filterSettings, defaultPageSize);

    return {...state, firstPage: state.page};
}

export function CatalogDemo({
    columns,
    accent,
    showPagination,
    showMore,
    showSaving,
    showLogos,
    showPageSize,
}: DemoProps) {
    const [savedIds, setSavedIds] = React.useState(new Set<CatalogPageItem['id']>());
    const [loadedQuery, setLoadedQuery] = React.useState(() => getDemoQuery(readPreviewQuery()));
    const [filterValues, setFilterValues] = React.useState(loadedQuery.value);
    const latestRequestId = React.useRef(0);

    const restoreResults = React.useCallback((query: CatalogQuery) => {
        latestRequestId.current++;
        setLoadedQuery(getDemoQuery(query));
    }, []);

    const router = useDemoRouter(restoreResults);

    const loadResources = async (query: typeof loadedQuery) => {
        const requestId = ++latestRequestId.current;

        setFilterValues(query.value);

        await new Promise((resolve) => setTimeout(resolve, requestDelayMs));

        if (requestId === latestRequestId.current) {
            setLoadedQuery(query);
        }
    };

    const {value, firstPage, page, pageSize} = loadedQuery;
    const {resources, tabs} = getCatalogResults(value, showSaving ? savedIds : undefined);

    const lastPage = Math.max(1, Math.ceil(resources.length / pageSize));
    const currentPage = Math.min(page, lastPage);
    const firstVisiblePage = Math.min(firstPage, currentPage);

    const items = resources
        .slice((firstVisiblePage - 1) * pageSize, currentPage * pageSize)
        .map((resource) => ({
            ...resource,
            logo: showLogos ? resource.logo : undefined,
            saved: savedIds.has(resource.id),
            saveCount: showSaving
                ? resource.saveCount + Number(savedIds.has(resource.id))
                : undefined,
        }));

    const noMatches = value.search?.trim() ? emptyStates.search : emptyStates.filters;
    const isSavedListEmpty = showSaving && value.saved && !savedIds.size;

    const handleSaveChange: CatalogPageProps['onSaveChange'] = (id, isSaved) => {
        setSavedIds((previousIds) => {
            const updatedIds = new Set(previousIds);

            if (isSaved) {
                updatedIds.add(id);
            } else {
                updatedIds.delete(id);
            }

            return updatedIds;
        });
    };

    const changeFilters = (nextValue: CatalogFiltersValue) =>
        loadResources({value: nextValue, firstPage: 1, page: 1, pageSize});

    const replacePage = (nextPage: number, nextPageSize: number) =>
        loadResources({value, firstPage: nextPage, page: nextPage, pageSize: nextPageSize});

    const appendPage = (nextPage: number) =>
        loadResources({value, firstPage: firstVisiblePage, page: nextPage, pageSize});

    return (
        <CatalogPage
            router={router}
            filters={{
                search,
                saved: showSaving ? saved : undefined,
                filters,
                tabs,
                sortOptions,
                accent,
                indent: {bottom: 'm'},
                value: filterValues,
                onChange: changeFilters,
            }}
            items={items}
            grid={{columns}}
            pagination={{
                accent,
                page: currentPage,
                pageSize: router ? defaultPageSize : pageSize,
                total: resources.length,
                showPagination,
                pageSizeOptions: showPageSize ? [6, 12, 24] : undefined,
                onChange: replacePage,
                onShowMore: showMore ? appendPage : undefined,
            }}
            emptyState={isSavedListEmpty ? emptyStates.saved : noMatches}
            onSaveChange={showSaving ? handleSaveChange : undefined}
        />
    );
}
