import {ThemeProvider} from '@gravity-ui/uikit';
import {composeStories} from '@storybook/react';
import {fireEvent, render, screen, within} from '@testing-library/react';

import {LocaleContext} from '../../../../context/localeContext';
import {ThemeContext} from '../../../../context/theme';
import {Theme} from '../../../../models';
import {CatalogCard} from '../CatalogCard';
import * as stories from '../__stories__/CatalogCard.stories';

import data from '../__stories__/data.json';

jest.mock('../../../../../.storybook/utils', () => ({blockTransform: (args: unknown) => args}));

const {Default, LogoSizes} = composeStories(stories);

describe('CatalogCard', () => {
    it.each([
        [32, 32, 40],
        [80, 40, 80],
        [116, 33, 116],
        [153, 25, 153],
        [500, 20, 160],
    ])('sizes a %i by %i logo to a width of about %i px', (width, height, expected) => {
        render(<CatalogCard {...data.default} />);

        const logo = screen.getByAltText('Gravity UI');
        Object.defineProperties(logo, {
            naturalWidth: {value: width},
            naturalHeight: {value: height},
        });

        fireEvent.load(logo);
        expect(parseFloat(logo.style.width)).toBeCloseTo(expected, 0);
    });

    it('uses the dark logo and falls back to the logo row without a cover', () => {
        render(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <CatalogCard {...data.default} image={undefined} logoPosition="overlay" />
            </ThemeContext.Provider>,
        );

        expect(screen.getByAltText('Gravity UI')).toHaveAttribute(
            'src',
            data.default.logo.dark.src,
        );

        expect(screen.queryByAltText('')).not.toBeInTheDocument();
    });

    it('keeps short words with the next word without rewriting punctuation', () => {
        const {rerender} = render(<CatalogCard title={'Отчёт в облаке и на сайте: "тест"'} />);

        expect(screen.getByRole('heading').textContent).toBe(
            'Отчёт в\u00a0облаке и\u00a0на\u00a0сайте: "тест"',
        );

        rerender(
            <LocaleContext.Provider value={{lang: 'en'}}>
                <CatalogCard title="Tools for teams" />
            </LocaleContext.Provider>,
        );

        expect(screen.getByRole('heading').textContent).toBe('Tools for\u00a0teams');
    });

    it('shows a read-only zero without a save action', () => {
        render(<CatalogCard title="Example" saveCount={0} />, {wrapper: ThemeProvider});
        expect(screen.getByText('0')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('can hide the optional elements independently of the cover', () => {
        render(
            <Default
                showLogo={false}
                showTags={false}
                showReadingTime={false}
                showSaved={false}
                logoPosition="overlay"
            />,
            {wrapper: ThemeProvider},
        );

        expect(screen.getByAltText('')).toBeInTheDocument();
        expect(screen.queryByAltText('Gravity UI')).not.toBeInTheDocument();
        expect(screen.getByText(data.default.metadata[0])).toBeInTheDocument();
        expect(screen.queryByText(data.default.metadata[1])).not.toBeInTheDocument();
        expect(screen.queryByText(data.default.tags[0])).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('keeps bookmarks independent in the logo comparison', () => {
        render(<LogoSizes />, {wrapper: ThemeProvider});

        const [first, second] = screen.getAllByRole('article');
        const button = within(first).getByRole('button');

        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(button).toHaveTextContent('2');
        expect(within(second).getByRole('button')).toHaveTextContent('1');

        fireEvent.click(button);
        expect(button).toHaveTextContent('1');
    });
});
