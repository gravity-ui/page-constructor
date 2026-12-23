import {ThemeProvider} from '@gravity-ui/uikit';
import {act, fireEvent, render, screen, within} from '@testing-library/react';

import {i18n} from '../i18n';
import {CatalogPage} from '../index';
import {CatalogDemo, demoArgs} from '../pages/CatalogPage/__stories__/CatalogDemo';

const advanceRequestTime = async (ms = 1000) => {
    await act(async () => {
        jest.advanceTimersByTime(ms);
    });
};

function createPendingRequest() {
    let resolve!: () => void;
    let reject!: (error: Error) => void;

    const promise = new Promise<void>((success, failure) => {
        resolve = success;
        reject = failure;
    });

    return {promise, resolve, reject};
}

describe('CatalogPage', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('forwards stable IDs and blocks duplicate requests while keeping the cards visible', async () => {
        const request = createPendingRequest();
        const onSaveChange = jest.fn();
        const pagination = {
            page: 1,
            total: 3,
            pageSize: 1,
            onChange: jest.fn(),
            onShowMore: jest.fn(() => request.promise),
        };

        render(
            <CatalogPage
                items={[{id: 'abc', title: 'First'}]}
                pagination={pagination}
                emptyState={{title: 'Empty'}}
                onSaveChange={onSaveChange}
            />,
            {wrapper: ThemeProvider},
        );

        fireEvent.click(screen.getByText(i18n('more')));
        expect(screen.getByRole('progressbar')).toBeInTheDocument();

        await advanceRequestTime(5000);
        expect(screen.getByRole('progressbar')).toBeInTheDocument();

        fireEvent.click(within(screen.getByRole('article')).getByRole('button'));
        expect(onSaveChange).toHaveBeenCalledWith('abc', true);

        fireEvent.click(screen.getByText('2'));
        fireEvent.click(screen.getByText(i18n('more')));
        expect(pagination.onChange).not.toHaveBeenCalled();
        expect(pagination.onShowMore).toHaveBeenCalledTimes(1);

        await act(async () => request.resolve());
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(screen.queryByText('Empty')).not.toBeInTheDocument();
    });

    it('tracks initial loading once, then shows an empty result', async () => {
        const request = createPendingRequest();
        const onInitialLoad = jest.fn(() => request.promise);
        const props = {
            items: [],
            pagination: {page: 1, total: 0, pageSize: 6, onChange: jest.fn()},
            emptyState: {title: 'Empty'},
            onInitialLoad,
        };

        const {rerender} = render(<CatalogPage {...props} />, {wrapper: ThemeProvider});

        rerender(<CatalogPage {...props} />);
        expect(onInitialLoad).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('progressbar')).toHaveClass('pc-catalog-page__shimmer_initial');
        expect(screen.queryByText('Empty')).not.toBeInTheDocument();

        await act(async () => request.resolve());
        expect(screen.getByText('Empty')).toBeInTheDocument();
    });

    it('only lets the latest filter request finish loading and reports errors', async () => {
        const first = createPendingRequest();
        const second = createPendingRequest();
        const onLoadError = jest.fn();
        const onChange = jest
            .fn()
            .mockReturnValueOnce(first.promise)
            .mockReturnValueOnce(second.promise);

        render(
            <CatalogPage
                items={[{id: 1, title: 'First'}]}
                filters={{search: {placeholder: 'Find'}, value: {}, onChange}}
                pagination={{page: 1, total: 2, pageSize: 1, onChange: jest.fn()}}
                emptyState={{title: 'Empty'}}
                onLoadError={onLoadError}
            />,
            {wrapper: ThemeProvider},
        );

        const input = screen.getByPlaceholderText('Find');

        fireEvent.change(input, {target: {value: 'one'}});
        fireEvent.change(input, {target: {value: 'two'}});
        await act(async () => first.resolve());
        expect(screen.getByRole('progressbar')).toBeInTheDocument();

        const error = new Error('Failed to load');

        await act(async () => second.reject(error));
        expect(onLoadError).toHaveBeenCalledWith(error);
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(screen.getByText('First')).toBeInTheDocument();

        fireEvent.click(screen.getByText('2'));
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('appends, replaces and stops at the last page', async () => {
        render(<CatalogDemo {...demoArgs} />, {wrapper: ThemeProvider});

        const getShimmer = () => screen.queryByRole('progressbar');

        expect(screen.getAllByRole('article')).toHaveLength(6);
        expect(getShimmer()).not.toBeInTheDocument();

        const first = screen.getAllByRole('article')[0];

        fireEvent.click(screen.getByText(i18n('more')));
        expect(getShimmer()).toBeInTheDocument();
        expect(first).toBeInTheDocument();

        await advanceRequestTime();
        expect(getShimmer()).not.toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(12);
        expect(screen.getAllByRole('article')[0]).toBe(first);

        fireEvent.click(within(screen.getByRole('navigation')).getByText('3'));
        await advanceRequestTime();
        expect(screen.getAllByRole('article')).toHaveLength(6);
        expect(first).not.toBeInTheDocument();

        for (let page = 4; page <= 6; page++) {
            fireEvent.click(screen.getByText(i18n('more')));
            await advanceRequestTime();
        }
        expect(screen.getAllByRole('article')).toHaveLength(20);
        expect(screen.queryByText(i18n('more'))).not.toBeInTheDocument();
    });

    it('recovers from an empty search and recalculates counts for active filters', async () => {
        render(<CatalogDemo {...demoArgs} />, {wrapper: ThemeProvider});

        const input = screen.getByPlaceholderText('Search resources');

        fireEvent.change(input, {target: {value: 'nothing matches'}});
        await advanceRequestTime();
        expect(screen.getByText('No results for your search')).toBeInTheDocument();

        fireEvent.change(input, {target: {value: ''}});
        fireEvent.click(screen.getByRole('switch'));
        await advanceRequestTime();
        expect(screen.getByRole('tab', {name: /All resources/})).toHaveTextContent('16');
        expect(screen.getAllByRole('article')).toHaveLength(6);
    });

    it('uses the latest search, resets pagination and filters saved cards', async () => {
        render(<CatalogDemo {...demoArgs} />, {wrapper: ThemeProvider});

        fireEvent.click(screen.getByText(i18n('more')));
        await advanceRequestTime();
        expect(screen.queryByText('0')).not.toBeInTheDocument();

        const search = screen.getByPlaceholderText('Search resources');

        fireEvent.change(search, {target: {value: 'nothing matches'}});
        await advanceRequestTime(500);

        fireEvent.change(search, {target: {value: 'ullamcorper'}});
        await advanceRequestTime(500);
        expect(screen.getAllByRole('article')).toHaveLength(12);

        await advanceRequestTime();

        fireEvent.click(within(screen.getByRole('article')).getByRole('button'));
        fireEvent.change(search, {target: {value: ''}});
        await advanceRequestTime();
        expect(screen.getAllByRole('article')).toHaveLength(6);

        fireEvent.click(screen.getByRole('button', {name: 'Saved'}));
        await advanceRequestTime();
        expect(screen.getByRole('article')).toHaveTextContent('ullamcorper');

        fireEvent.click(within(screen.getByRole('article')).getByRole('button'));
        expect(screen.getByText('You haven’t saved anything yet')).toBeInTheDocument();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });
});
