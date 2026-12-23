import {ThemeProvider} from '@gravity-ui/uikit';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react';

import {i18n} from '../i18n';
import {type CatalogFiltersProps, CatalogPage, readCatalogQuery} from '../index';
import {getFilterQueryChanges} from '../pages/CatalogPage/catalogQuery';

const settings: Omit<CatalogFiltersProps, 'value' | 'onChange'> = {
    search: {placeholder: 'Search'},
    saved: {label: 'Saved'},
    tabs: [
        {value: 'all', content: 'All'},
        {value: 'articles', content: 'Articles'},
    ],
    sortOptions: [
        {value: 'recent', content: 'Newest'},
        {value: 'oldest', content: 'Oldest'},
    ],
    filters: [
        {
            type: 'select',
            queryParamName: 'topics',
            label: 'Topics',
            options: [
                {value: 'alpha', content: 'Alpha'},
                {value: 'blue-sky', content: 'Blue sky'},
                {value: '007', content: 'Bond'},
            ],
        },
        {type: 'switch', queryParamName: 'featured', label: 'Featured'},
    ],
};

const pageProps = {
    items: [{id: 'abc', title: 'First'}],
    emptyState: {title: 'Empty'},
    pagination: {page: 1, total: 60, pageSize: 6, onChange: jest.fn()},
};

describe('Catalog query parameters', () => {
    it('round-trips string IDs with a single comma-separated parameter', () => {
        const value = {topics: ['blue-sky', '007', 'alpha']};
        const changes = getFilterQueryChanges({}, value);

        expect(changes).toEqual({topics: 'blue-sky,007,alpha', page: null});

        const params = new URLSearchParams({topics: String(changes.topics)});

        expect(params.toString()).toBe('topics=blue-sky%2C007%2Calpha');
        expect(readCatalogQuery(Object.fromEntries(params), settings, 6).value).toEqual(value);
    });

    it('restores enabled controls and ignores invalid or unrelated values', () => {
        const query = {
            topics: 'alpha,missing,alpha',
            search: 'a+b',
            saved: 'true',
            featured: 'true',
            tab: 'articles',
            sort: 'oldest',
            page: '3',
            perPage: '12',
            ref: 'outside',
        };

        expect(readCatalogQuery(query, settings, 6)).toEqual({
            value: {
                topics: ['alpha'],
                search: 'a+b',
                saved: true,
                featured: true,
                tab: 'articles',
                sort: 'oldest',
            },
            page: 3,
            pageSize: 12,
        });
        expect(readCatalogQuery({...query, page: -1, perPage: 'bad'}, {}, 6)).toEqual({
            value: {},
            page: 1,
            pageSize: 6,
        });
    });

    it('reads history changes without writing back or fetching twice', () => {
        const updateQueryCallback = jest.fn();
        const onChange = jest.fn();
        const filters = {...settings, value: {}, onChange};
        const router = {
            query: {ref: 'external', topics: 'alpha,007', page: '2'},
            updateQueryCallback,
        };

        const {rerender} = render(
            <CatalogPage {...pageProps} filters={filters} router={router} />,
            {wrapper: ThemeProvider},
        );

        fireEvent.change(screen.getByPlaceholderText('Search'), {target: {value: 'hello'}});

        expect(updateQueryCallback).toHaveBeenCalledWith({search: 'hello', page: null});
        expect(onChange).toHaveBeenCalledWith({topics: ['alpha', '007'], search: 'hello'});

        rerender(
            <CatalogPage
                {...pageProps}
                filters={filters}
                router={{query: {search: 'back'}, updateQueryCallback}}
            />,
        );
        expect(screen.getByPlaceholderText('Search')).toHaveValue('back');
        expect(updateQueryCallback).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledTimes(1);

        rerender(<CatalogPage {...pageProps} filters={filters} router={router} />);
        fireEvent.click(screen.getByRole('button', {name: i18n('reset')}));

        expect(updateQueryCallback).toHaveBeenLastCalledWith({topics: null, page: null});
    });

    it('updates the last page after a successful append and removes page one', async () => {
        const onShowMore = jest.fn();
        const updateQueryCallback = jest.fn();
        const router = {query: {page: '2', perPage: '12'}, updateQueryCallback};
        const pagination = {...pageProps.pagination, onShowMore};

        render(<CatalogPage {...pageProps} pagination={pagination} router={router} />, {
            wrapper: ThemeProvider,
        });

        fireEvent.click(screen.getByText(i18n('more')));

        expect(onShowMore).toHaveBeenCalledWith(3);
        await waitFor(() => expect(updateQueryCallback).toHaveBeenCalledWith({page: 3}));

        fireEvent.click(within(screen.getByRole('navigation')).getByText('1'));

        expect(pagination.onChange).toHaveBeenCalledWith(1, 12);
        await waitFor(() => expect(updateQueryCallback).toHaveBeenLastCalledWith({page: null}));
    });

    it('does not overwrite navigation that happened during an append', async () => {
        let finishRequest!: () => void;
        const request = new Promise<void>((resolve) => {
            finishRequest = resolve;
        });

        const router = {query: {page: '2'}, updateQueryCallback: jest.fn()};
        const pagination = {...pageProps.pagination, onShowMore: () => request};

        const {rerender} = render(
            <CatalogPage {...pageProps} pagination={pagination} router={router} />,
            {wrapper: ThemeProvider},
        );

        fireEvent.click(screen.getByText(i18n('more')));
        rerender(
            <CatalogPage {...pageProps} pagination={pagination} router={{...router, query: {}}} />,
        );

        await act(async () => finishRequest());

        expect(router.updateQueryCallback).not.toHaveBeenCalled();
    });

    it('does not advance the URL when a request fails', async () => {
        const router = {query: {}, updateQueryCallback: jest.fn()};
        const pagination = {
            ...pageProps.pagination,
            onShowMore: jest.fn().mockRejectedValue(new Error('Failure')),
        };

        render(<CatalogPage {...pageProps} pagination={pagination} router={router} />, {
            wrapper: ThemeProvider,
        });

        fireEvent.click(screen.getByText(i18n('more')));

        await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());
        expect(router.updateQueryCallback).not.toHaveBeenCalled();
    });
});
