import * as React from 'react';

import type {CatalogQuery, CatalogRouter} from '../../../models/catalog';

export function readPreviewQuery(): CatalogQuery {
    if (typeof window === 'undefined') {
        return {};
    }

    const params = new URLSearchParams(window.location.search);

    return params.get('viewMode') === 'story' ? Object.fromEntries(params) : {};
}

export function useDemoRouter(
    onNavigate: (query: CatalogQuery) => void,
): CatalogRouter | undefined {
    const [query, setQuery] = React.useState(readPreviewQuery);
    const isPreview = query.viewMode === 'story';

    React.useEffect(() => {
        if (!isPreview) {
            return undefined;
        }

        const restoreLocation = () => {
            const restored = readPreviewQuery();

            setQuery(restored);
            onNavigate(restored);
        };

        window.addEventListener('popstate', restoreLocation);

        return () => window.removeEventListener('popstate', restoreLocation);
    }, [isPreview, onNavigate]);

    if (!isPreview) {
        return undefined;
    }

    const updateQueryCallback = (changes: CatalogQuery) => {
        const url = new URL(window.location.href);

        for (const [key, value] of Object.entries(changes)) {
            if (value === null) {
                url.searchParams.delete(key);
            } else {
                url.searchParams.set(key, String(value));
            }
        }

        window.history.pushState(window.history.state, '', url);
        setQuery(readPreviewQuery());
    };

    return {query, updateQueryCallback};
}
