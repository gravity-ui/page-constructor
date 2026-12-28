import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render as renderWithWrapper, screen, within} from '@testing-library/react';
import Ajv from 'ajv';

import {PageConstructor} from '../../containers/PageConstructor';
import {ThemeContext} from '../../context/theme';
import {Theme} from '../../models';
import {CatalogFilters} from '../components/CatalogFilters/CatalogFilters';
import {CatalogGrid} from '../components/CatalogGrid/CatalogGrid';
import {CatalogPagination} from '../components/CatalogPagination/CatalogPagination';
import {i18n} from '../i18n';
import {
    CatalogCard,
    CatalogEmptyState,
    type CatalogFilterConfig,
    catalogConfig,
    catalogSchemas,
} from '../index';

import filters from '../components/CatalogFilters/__stories__/data.json';
import cards from '../sub-blocks/CatalogCard/__stories__/data.json';
import empty from '../sub-blocks/CatalogEmptyState/__stories__/data.json';

const render = (element: React.ReactElement) =>
    renderWithWrapper(element, {wrapper: ThemeProvider});

const defaultFilters = {
    ...filters.default,
    filters: filters.default.filters as CatalogFilterConfig[],
};

describe('Catalog', () => {
    it('renders only the empty state text supplied by the application', () => {
        const {rerender} = render(<CatalogEmptyState title="Nothing here" />);

        expect(screen.getByRole('status')).toHaveTextContent(/^Nothing here$/);
        expect(catalogConfig.subBlocks['catalog-empty-state']).toBe(CatalogEmptyState);
        expect(catalogConfig).not.toHaveProperty('blocks');

        const content = {blocks: [{type: 'card-layout-block', children: [empty.saved]}]};

        rerender(<PageConstructor custom={catalogConfig} content={content} />);
        expect(screen.getByRole('heading', {name: empty.saved.title})).toBeInTheDocument();
        expect(screen.getByText(empty.saved.description)).toBeInTheDocument();
    });

    it('renders catalog cards inside a slider through custom.subBlocks', () => {
        const content = {
            blocks: [{type: 'slider-block', slidesToShow: 1, children: [cards.default]}],
        };

        const {rerender} = render(<PageConstructor content={content} />);
        // Swiper marks unmeasured slides as hidden in JSDOM.
        expect(screen.queryByRole('article', {hidden: true})).not.toBeInTheDocument();

        rerender(<PageConstructor content={content} custom={catalogConfig} />);
        expect(screen.getByRole('article', {hidden: true})).toHaveTextContent(cards.default.title);
    });

    it('provides schemas only for the two registered sub-blocks', () => {
        expect(Object.keys(catalogSchemas).sort()).toEqual(['catalog-card', 'catalog-empty-state']);
        expect(Object.keys(catalogConfig.subBlocks).sort()).toEqual(
            Object.keys(catalogSchemas).sort(),
        );

        const ajv = new Ajv({strict: false});

        for (const data of [empty, cards]) {
            for (const example of Object.values(data)) {
                const validate = ajv.compile(
                    catalogSchemas[example.type as keyof typeof catalogSchemas],
                );
                validate(example);
                expect(validate.errors).toBeNull();
            }
        }
    });

    it('applies the desktop column count without overriding the smaller breakpoints', () => {
        const {rerender} = render(
            <CatalogGrid columns={2}>
                <CatalogCard title="Example" />
            </CatalogGrid>,
        );

        expect(screen.getByRole('listitem')).toHaveClass('col-12', 'col-sm-6', 'col-lg-6');

        rerender(
            <CatalogGrid columns={1}>
                <CatalogCard title="Example" />
            </CatalogGrid>,
        );

        expect(screen.getByRole('listitem')).toHaveClass('col-12', 'col-sm-6', 'col-lg-12');
    });

    it('keeps the input order and skips missing cards', () => {
        render(
            <CatalogGrid>
                <CatalogCard title="A" />
                {null}
                <CatalogCard title="B" />
            </CatalogGrid>,
        );

        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(screen.getByRole('list')).toHaveTextContent('AB');
    });

    it('hides standalone pagination after the last append', () => {
        const props = {
            pageSize: 10,
            total: 12,
            showPagination: false,
            onChange: jest.fn(),
            onShowMore: jest.fn(),
        };

        const {rerender} = render(<CatalogPagination {...props} page={1} />);

        expect(screen.getAllByRole('button')).toHaveLength(1);

        fireEvent.click(screen.getByText(i18n('more')));
        expect(props.onShowMore).toHaveBeenCalledWith(2);

        rerender(<CatalogPagination {...props} page={2} />);
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('distinguishes replacing a page from appending the next page', () => {
        const onChange = jest.fn();
        const onShowMore = jest.fn();
        const props = {pageSize: 10, total: 24, onChange, onShowMore};
        const {rerender} = render(<CatalogPagination {...props} page={1} />);

        fireEvent.click(screen.getByText(i18n('more')));
        expect(onShowMore).toHaveBeenCalledWith(2);
        expect(onChange).not.toHaveBeenCalled();

        fireEvent.click(screen.getByText('2'));
        expect(onChange).toHaveBeenCalledWith(2, 10);

        rerender(<CatalogPagination {...props} page={3} />);
        expect(screen.queryByText(i18n('more'))).not.toBeInTheDocument();

        rerender(<CatalogPagination {...props} page={1} total={10} />);
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('keeps search and card metadata when saving is unavailable', () => {
        render(
            <div>
                <CatalogFilters {...defaultFilters} saved={undefined} onChange={jest.fn()} />
                <CatalogGrid>
                    <CatalogCard {...cards.default} saveCount={undefined} />
                </CatalogGrid>
            </div>,
        );

        expect(screen.getByPlaceholderText(defaultFilters.search.placeholder)).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {name: defaultFilters.saved.label}),
        ).not.toBeInTheDocument();

        const card = within(screen.getByRole('article'));

        expect(card.getByText(cards.default.metadata[0])).toBeInTheDocument();
        expect(card.queryByRole('button')).not.toBeInTheDocument();
        expect(card.queryByText(String(cards.default.saveCount))).not.toBeInTheDocument();
    });

    it('renders the themed image and handles saving separately from navigation', () => {
        const onSaveChange = jest.fn();

        render(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <CatalogCard
                    title="Report"
                    url="/report"
                    image={{light: '/light.png', dark: '/dark.png'}}
                    onSaveChange={onSaveChange}
                />
            </ThemeContext.Provider>,
        );

        expect(screen.getByAltText('')).toHaveAttribute('src', '/dark.png');
        expect(screen.getByRole('link', {name: 'Report'})).toHaveAttribute('href', '/report');

        fireEvent.click(screen.getByRole('button', {name: /Report/, pressed: false}));
        expect(onSaveChange).toHaveBeenCalledWith(true);
    });

    it('allows removing a saved card from bookmarks', () => {
        const onSaveChange = jest.fn();

        render(<CatalogCard title="Report" saved onSaveChange={onSaveChange} />);

        fireEvent.click(screen.getByRole('button', {name: /Report/, pressed: true}));
        expect(onSaveChange).toHaveBeenCalledWith(false);
    });
});
