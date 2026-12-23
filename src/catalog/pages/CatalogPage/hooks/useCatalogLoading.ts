import * as React from 'react';

import type {CatalogPageProps} from '../../../models/catalog';

type CatalogLoadingOptions = Pick<CatalogPageProps, 'onInitialLoad' | 'onLoadError'>;

export function useCatalogLoading({onInitialLoad, onLoadError}: CatalogLoadingOptions) {
    const initialLoadRef = React.useRef(onInitialLoad);
    const latestRequestId = React.useRef(0);
    const isMounted = React.useRef(false);

    const [loading, setLoading] = React.useState(Boolean(onInitialLoad));

    const runCatalogRequest = React.useCallback(
        async <Args extends unknown[]>(
            loadCatalogData: (...args: Args) => void | Promise<unknown>,
            ...args: Args
        ) => {
            const requestId = ++latestRequestId.current;

            const isCurrentRequest = () =>
                isMounted.current && requestId === latestRequestId.current;

            try {
                const result = loadCatalogData(...args);

                if (result && typeof result.then === 'function') {
                    setLoading(true);
                    await result;
                }

                return isCurrentRequest();
            } catch (error) {
                if (isCurrentRequest()) {
                    onLoadError?.(error);
                }

                return false;
            } finally {
                if (isCurrentRequest()) {
                    setLoading(false);
                }
            }
        },
        [onLoadError],
    );

    React.useEffect(() => {
        isMounted.current = true;

        const loadFirstPage = initialLoadRef.current;

        if (loadFirstPage) {
            initialLoadRef.current = undefined;
            runCatalogRequest(loadFirstPage);
        }

        return () => {
            isMounted.current = false;
        };
    }, [runCatalogRequest]);

    return {loading, runCatalogRequest};
}
