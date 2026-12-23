import {ThemeProvider} from '@gravity-ui/uikit';
import {composeStories} from '@storybook/react';
import {render, screen} from '@testing-library/react';

import * as stories from '../components/CatalogFilters/__stories__/CatalogFilters.stories';

const {Default, ManyFilters, Compact} = composeStories(stories);

describe('Catalog filter previews', () => {
    it('updates example counts for search and selections', () => {
        const {rerender} = render(<Default />, {wrapper: ThemeProvider});

        expect(screen.getByRole('tab', {name: /All resources/})).toHaveTextContent('128');

        rerender(<Default value={{search: 'lorem'}} />);
        expect(screen.getByRole('tab', {name: /All resources/})).toHaveTextContent('9');

        rerender(<Default value={{topic: ['lorem-ipsum']}} />);
        expect(screen.getByRole('tab', {name: /All resources/})).toHaveTextContent('12');
    });

    it('can hide tabs, search and Saved while keeping sort and a single filter', () => {
        render(
            <Default
                showTabs={false}
                showSearch={false}
                showSaved={false}
                visibleFilters={['optionA']}
            />,
            {wrapper: ThemeProvider},
        );

        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Search resources')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', {name: 'Saved'})).not.toBeInTheDocument();
        expect(screen.getByText('Newest first')).toBeInTheDocument();
        expect(screen.getAllByRole('switch')).toHaveLength(1);
        expect(screen.queryByLabelText('Lorem ipsum dolor')).not.toBeInTheDocument();
    });

    it('previews five selects and four switches', () => {
        render(<ManyFilters />, {wrapper: ThemeProvider});
        expect(screen.getAllByRole('switch')).toHaveLength(4);
        expect(screen.getAllByRole('combobox')).toHaveLength(5);
    });

    it('allows the compact preset to show only the selects', () => {
        render(<Compact showSearch={false} showSort={false} />, {wrapper: ThemeProvider});
        expect(screen.getAllByRole('combobox')).toHaveLength(3);
        expect(screen.queryByText('Newest first')).not.toBeInTheDocument();
        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    });
});
