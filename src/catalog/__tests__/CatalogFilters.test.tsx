import {ThemeProvider} from '@gravity-ui/uikit';
import {act, fireEvent, render as renderWithWrapper, screen, within} from '@testing-library/react';

import {CatalogFilters} from '../components/CatalogFilters/CatalogFilters';
import {i18n} from '../i18n';
import type {CatalogFilterConfig} from '../models/catalog';

import filters from '../components/CatalogFilters/__stories__/data.json';

jest.mock('@gravity-ui/icons', () => ({
    ...jest.requireActual('@gravity-ui/icons'),
    BarsAscendingAlignLeft: () => (
        <svg>
            <title>Ascending</title>
        </svg>
    ),
    BarsDescendingAlignLeft: () => (
        <svg>
            <title>Descending</title>
        </svg>
    ),
}));

const render = (element: React.ReactElement) =>
    renderWithWrapper(element, {wrapper: ThemeProvider});

const defaultFilters = {
    ...filters.default,
    filters: filters.default.filters as CatalogFilterConfig[],
};

const selectedFilters = {
    ...defaultFilters,
    value: {
        topic: ['lorem-ipsum', 'dolor-sit-amet'],
        product: ['quis-nostrud-exercitation'],
        optionA: true,
    },
};

describe('CatalogFilters', () => {
    it('offers searchable options and inline sorting in compact mode', async () => {
        const onChange = jest.fn();

        render(<CatalogFilters {...defaultFilters} compact tabs={[]} onChange={onChange} />);

        fireEvent.click(screen.getByLabelText(defaultFilters.filters[0].label));
        expect(
            await screen.findByRole('textbox', {name: /Filter|Фильтр|Search|Поиск/i}),
        ).toBeInTheDocument();
        expect(screen.getByLabelText(i18n('sort'))).toBeInTheDocument();
    });

    it('groups controls by type and updates only the configured key', async () => {
        const onChange = jest.fn();
        const controls: CatalogFilterConfig[] = [
            {type: 'switch', queryParamName: 'optionB', label: 'Option B'},
            defaultFilters.filters[1],
            {type: 'switch', queryParamName: 'optionA', label: 'Option A'},
            defaultFilters.filters[0],
        ];

        const value = {optionB: true, topic: ['lorem-ipsum'], search: 'test', sort: 'oldest'};
        const {rerender} = render(
            <CatalogFilters filters={controls} value={value} onChange={onChange} />,
        );

        const [first, second] = screen.getAllByRole('switch');

        expect(first).toHaveAccessibleName('Option B');
        expect(first).toBeChecked();
        expect(second).toHaveAccessibleName('Option A');
        expect(second).not.toBeChecked();

        const topics = screen.getByLabelText(defaultFilters.filters[0].label);
        const industries = screen.getByLabelText(defaultFilters.filters[1].label);

        expect(industries.compareDocumentPosition(topics)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(topics.compareDocumentPosition(first)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(screen.getByText('2')).toBeInTheDocument();

        fireEvent.click(first);
        expect(onChange).toHaveBeenLastCalledWith({...value, optionB: false});

        fireEvent.click(second);
        expect(onChange).toHaveBeenLastCalledWith({...value, optionA: true});

        fireEvent.click(topics);
        fireEvent.click(await screen.findByText('Dolor sit amet'));
        expect(onChange).toHaveBeenLastCalledWith({
            ...value,
            topic: ['lorem-ipsum', 'dolor-sit-amet'],
        });

        rerender(<CatalogFilters filters={[]} value={value} onChange={onChange} />);
        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', {name: i18n('filters')})).not.toBeInTheDocument();
    });

    it('renders the sort control independently of tabs and keeps the selected order', () => {
        const props = {...defaultFilters, onChange: jest.fn(), value: {sort: 'oldest'}};
        const {rerender} = render(<CatalogFilters {...props} tabs={undefined} />);

        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', {name: /Oldest first/}));
        expect(props.onChange).toHaveBeenCalledWith({sort: 'recent'});

        rerender(<CatalogFilters {...props} tabs={[]} />);
        expect(screen.getByText('Oldest first')).toBeInTheDocument();

        rerender(<CatalogFilters {...props} sortOptions={[]} />);
        expect(screen.queryByText('Oldest first')).not.toBeInTheDocument();
        expect(screen.getByRole('tablist')).toBeInTheDocument();
    });

    it('keeps all sort options available when the application supplies more than two', async () => {
        const onChange = jest.fn();
        const options = [...defaultFilters.sortOptions, {value: 'title', content: 'By title'}];

        render(<CatalogFilters {...defaultFilters} sortOptions={options} onChange={onChange} />);

        fireEvent.click(screen.getByText('Newest first'));
        fireEvent.click(await screen.findByText('By title'));
        expect(onChange).toHaveBeenCalledWith({sort: 'title'});
    });

    it('shows the count only when collapsed and keeps the selected labels mounted', () => {
        render(<CatalogFilters {...selectedFilters} onChange={jest.fn()} />);

        const button = screen.getByRole('button', {name: i18n('filters')});

        expect(screen.getByText('4')).toBeInTheDocument();

        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(screen.queryByText('4')).not.toBeInTheDocument();

        const label = screen.getByRole('button', {name: /Dolor sit amet/});

        expect(label.compareDocumentPosition(screen.getByRole('switch'))).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING,
        );

        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-pressed', 'false');
        expect(label).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('supports optional search and saving settings and the previous text props', () => {
        const props = {value: {}, onChange: jest.fn()};
        const {rerender} = render(<CatalogFilters {...props} />);

        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();

        rerender(<CatalogFilters {...props} searchPlaceholder="Search" savedLabel="Bookmarks" />);
        expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Bookmarks'})).toBeInTheDocument();
    });

    it('applies default and custom filter indents', () => {
        const {rerender} = render(<CatalogFilters {...defaultFilters} onChange={jest.fn()} />);
        const getWrapper = () =>
            screen.getByText((_, element) => Boolean(element?.classList.contains('pc-block-base')));
        expect(getWrapper()).toHaveClass(
            'pc-block-base_indentTop_l',
            'pc-block-base_indentBottom_l',
        );

        const indent = {top: '0', bottom: 's'} as const;

        rerender(<CatalogFilters {...defaultFilters} indent={indent} onChange={jest.fn()} />);
        expect(getWrapper()).toHaveClass(
            'pc-block-base_indentTop_0',
            'pc-block-base_indentBottom_s',
        );

        expect(screen.getByPlaceholderText(defaultFilters.search.placeholder)).toBeInTheDocument();
    });

    it('styles Saved and the mobile filter toggle independently', () => {
        const props = {...defaultFilters, onChange: jest.fn()};
        const {rerender} = render(<CatalogFilters {...props} />);
        const saved = screen.getByRole('button', {name: props.saved.label});
        const expand = screen.getByRole('button', {name: i18n('filters')});
        const active = 'pc-catalog-filters__action_active';

        expect(saved).not.toHaveClass(active);

        fireEvent.click(expand);
        expect(expand).toHaveAttribute('aria-expanded', 'true');
        expect(expand).toHaveClass(active);

        rerender(<CatalogFilters {...props} value={{saved: true}} />);

        fireEvent.click(expand);
        expect(expand).not.toHaveClass(active);
        expect(saved).toHaveAttribute('aria-pressed', 'true');
        expect(saved).toHaveClass(active);

        fireEvent.click(saved);
        expect(props.onChange).toHaveBeenCalledWith({saved: false});

        rerender(<CatalogFilters {...props} />);
        expect(saved).not.toHaveClass(active);
    });

    it('switches the sort label and icon with a single click in either direction', () => {
        const onChange = jest.fn();
        const props = {...defaultFilters, onChange};
        const {rerender} = render(<CatalogFilters {...props} />);
        const trailingIcon = {selector: '.g-button__icon_side_end title'};

        expect(screen.getByText('Descending', trailingIcon)).toBeInTheDocument();

        fireEvent.click(screen.getByText('Newest first'));
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(onChange).toHaveBeenCalledWith({sort: 'oldest'});

        rerender(<CatalogFilters {...props} value={{sort: 'oldest'}} />);

        const trigger = screen.getByLabelText(/Oldest first/, {selector: 'button'});

        expect(trigger).toHaveTextContent('Oldest first');
        expect(within(trigger).getByText('Ascending', trailingIcon)).toBeInTheDocument();

        fireEvent.click(trigger);
        expect(onChange).toHaveBeenLastCalledWith({sort: 'recent'});

        rerender(<CatalogFilters {...props} />);
        expect(screen.getByTitle('Descending')).toBeInTheDocument();
    });

    it('passes search changes to the owner without changing other selections', () => {
        const onChange = jest.fn();

        render(<CatalogFilters {...selectedFilters} onChange={onChange} />);

        const search = screen.getByPlaceholderText(selectedFilters.search.placeholder);

        fireEvent.change(search, {target: {value: 'report'}});
        expect(onChange).toHaveBeenCalledWith({...selectedFilters.value, search: 'report'});
        expect(search).toHaveValue('');

        fireEvent.click(screen.getByRole('button', {name: selectedFilters.saved.label}));
        expect(onChange).toHaveBeenLastCalledWith({...selectedFilters.value, saved: true});
    });

    it('keeps the reset button mounted while the selection changes', () => {
        const props = {...defaultFilters, onChange: jest.fn()};
        const {rerender} = render(<CatalogFilters {...props} />);
        const reset = () => screen.queryByRole('button', {name: i18n('reset')});

        expect(reset()).not.toBeInTheDocument();

        rerender(<CatalogFilters {...props} value={{optionA: true}} />);

        const button = screen.getByRole('button', {name: i18n('reset')});

        rerender(<CatalogFilters {...props} value={selectedFilters.value} />);
        expect(reset()).toBe(button);

        rerender(<CatalogFilters {...props} />);
        expect(reset()).not.toBeInTheDocument();
    });

    it('keeps labels during collapse and cancels removal when a filter is reselected', () => {
        jest.useFakeTimers();

        try {
            const props = {...defaultFilters, onChange: jest.fn()};
            const {rerender} = render(<CatalogFilters {...props} value={selectedFilters.value} />);
            const reset = screen.getByRole('button', {name: i18n('reset')});
            const label = screen.getByRole('button', {name: /Dolor sit amet/});

            rerender(<CatalogFilters {...props} />);

            act(() => jest.advanceTimersByTime(175));
            expect(label).toBeInTheDocument();
            expect(screen.queryByRole('button', {name: i18n('reset')})).not.toBeInTheDocument();

            rerender(<CatalogFilters {...props} value={{optionA: true}} />);

            act(() => jest.advanceTimersByTime(350));
            expect(screen.getByRole('button', {name: i18n('reset')})).toBe(reset);
            expect(label).not.toBeInTheDocument();

            rerender(<CatalogFilters {...props} />);

            act(() => jest.advanceTimersByTime(350));
            expect(reset).not.toBeInTheDocument();
        } finally {
            jest.useRealTimers();
        }
    });

    it('removes one selection, resets all and switches tabs', () => {
        const onChange = jest.fn();

        render(<CatalogFilters {...selectedFilters} onChange={onChange} />);

        fireEvent.click(screen.getByRole('button', {name: /Dolor sit amet/}));
        expect(onChange).toHaveBeenLastCalledWith({
            ...selectedFilters.value,
            topic: ['lorem-ipsum'],
        });

        fireEvent.click(screen.getByRole('button', {name: i18n('reset')}));
        expect(onChange).toHaveBeenLastCalledWith({});

        fireEvent.click(screen.getByRole('tab', {name: /Articles/}));
        expect(onChange).toHaveBeenLastCalledWith({...selectedFilters.value, tab: 'articles'});
    });
});
