import {Button, Pagination} from '@gravity-ui/uikit';

import {block} from '../../../utils/cn';
import {i18n} from '../../i18n';
import type {CatalogPaginationProps} from '../../models/catalog';

import './CatalogPagination.scss';

const b = block('catalog-pagination');

export const CatalogPagination = ({
    accent = 'default',
    showPagination = true,
    page,
    pageSize,
    total,
    pageSizeOptions,
    showInput,
    onChange,
    onShowMore,
    loading,
    className,
}: CatalogPaginationProps) => {
    const canShowMore = onShowMore && page * pageSize < total;
    const canReducePageSize = pageSizeOptions?.some((size) => size < total);

    if (
        pageSize <= 0 ||
        total <= 0 ||
        (!showPagination && !canShowMore) ||
        (total <= pageSize && !canReducePageSize)
    ) {
        return null;
    }

    const handlePageChange = (nextPage: number, nextPageSize: number) => {
        if (loading) {
            return;
        }

        const pageSizeChanged = nextPageSize !== pageSize;

        onChange(pageSizeChanged ? 1 : nextPage, nextPageSize);
    };

    return (
        <nav className={b(null, className)} aria-label={i18n('pages')} aria-busy={loading}>
            {canShowMore && (
                <Button
                    view={accent === 'brand' ? 'action' : 'outlined'}
                    size="xl"
                    disabled={loading}
                    onClick={() => onShowMore(page + 1)}
                >
                    {i18n('more')}
                </Button>
            )}
            {showPagination && (
                <Pagination
                    className={b('controls')}
                    size="m"
                    view="clear"
                    compact
                    page={page}
                    total={total}
                    pageSize={pageSize}
                    pageSizeOptions={pageSizeOptions}
                    showInput={showInput}
                    onUpdate={handlePageChange}
                />
            )}
        </nav>
    );
};

export default CatalogPagination;
