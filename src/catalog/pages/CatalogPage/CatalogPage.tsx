import {block} from '../../../utils/cn';
import {CatalogFilters} from '../../components/CatalogFilters/CatalogFilters';
import {CatalogGrid} from '../../components/CatalogGrid/CatalogGrid';
import {CatalogPagination} from '../../components/CatalogPagination/CatalogPagination';
import {i18n} from '../../i18n';
import type {CatalogPageProps} from '../../models/catalog';
import {CatalogCard} from '../../sub-blocks/CatalogCard/CatalogCard';
import {CatalogEmptyState} from '../../sub-blocks/CatalogEmptyState/CatalogEmptyState';

import {useCatalogControls} from './hooks/useCatalogControls';

import './CatalogPage.scss';

const b = block('catalog-page');

export function CatalogPage({
    router,
    filters,
    items,
    grid,
    pagination,
    emptyState,
    onInitialLoad,
    onLoadError,
    onSaveChange,
    className,
}: CatalogPageProps) {
    const hasItems = items.length > 0;

    const {loading, filterProps, paginationProps} = useCatalogControls({
        router,
        filters,
        pagination,
        onInitialLoad: hasItems ? undefined : onInitialLoad,
        onLoadError,
    });

    return (
        <div className={b({'without-filters': !filters}, className)}>
            {filterProps && <CatalogFilters {...filterProps} />}
            <div className={b('results')} aria-busy={loading}>
                {hasItems && (
                    <CatalogGrid {...grid}>
                        {items.map(({id, ...card}) => (
                            <CatalogCard
                                key={id}
                                {...card}
                                onSaveChange={
                                    onSaveChange ? (saved) => onSaveChange(id, saved) : undefined
                                }
                            />
                        ))}
                    </CatalogGrid>
                )}
                {loading && (
                    <div
                        className={b('shimmer', {initial: !hasItems})}
                        role="progressbar"
                        aria-label={i18n('loading')}
                    />
                )}
                {hasItems ? (
                    <CatalogPagination {...paginationProps} />
                ) : (
                    !loading && <CatalogEmptyState {...emptyState} />
                )}
            </div>
        </div>
    );
}
