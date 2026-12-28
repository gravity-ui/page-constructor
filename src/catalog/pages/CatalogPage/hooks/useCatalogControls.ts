import * as React from 'react';

import type {CatalogFiltersValue, CatalogPageProps, CatalogQuery} from '../../../models/catalog';
import {getFilterQueryChanges, readCatalogQuery} from '../catalogQuery';

import {useCatalogLoading} from './useCatalogLoading';

type ControlsOptions = Pick<
    CatalogPageProps,
    'router' | 'filters' | 'pagination' | 'onInitialLoad' | 'onLoadError'
>;

export function useCatalogControls({
    router,
    filters,
    pagination,
    onInitialLoad,
    onLoadError,
}: ControlsOptions) {
    const {loading, runCatalogRequest} = useCatalogLoading({onInitialLoad, onLoadError});

    const route = router ? readCatalogQuery(router.query, filters, pagination.pageSize) : undefined;
    const pageSize = route?.pageSize ?? pagination.pageSize;

    // Back or Forward can change the route while a page request is in flight.
    const routeKey = JSON.stringify(route);
    const latestRouteKey = React.useRef(routeKey);

    React.useEffect(() => {
        latestRouteKey.current = routeKey;
    }, [routeKey]);

    const changeFilters = (nextValue: CatalogFiltersValue) => {
        if (!filters) {
            return undefined;
        }

        if (router && route) {
            router.updateQueryCallback(getFilterQueryChanges(route.value, nextValue));
        }

        return runCatalogRequest(filters.onChange, nextValue);
    };

    const changePage = async (nextPage: number, nextPageSize: number) => {
        const loaded = await runCatalogRequest(pagination.onChange, nextPage, nextPageSize);

        if (router && loaded && latestRouteKey.current === routeKey) {
            const changes: CatalogQuery = {page: nextPage === 1 ? null : nextPage};

            if (pageSize !== nextPageSize) {
                changes.perPage = nextPageSize;
            }

            router.updateQueryCallback(changes);
        }
    };

    const {onShowMore} = pagination;

    const appendPage = async (nextPage: number) => {
        if (!onShowMore) {
            return;
        }

        const loaded = await runCatalogRequest(onShowMore, nextPage);

        if (loaded && latestRouteKey.current === routeKey) {
            router?.updateQueryCallback({page: nextPage});
        }
    };

    return {
        loading,
        filterProps: filters && {
            ...filters,
            value: route?.value ?? filters.value,
            onChange: changeFilters,
        },
        paginationProps: {
            ...pagination,
            page: route?.page ?? pagination.page,
            pageSize,
            loading,
            onChange: changePage,
            onShowMore: onShowMore ? appendPage : undefined,
        },
    };
}
