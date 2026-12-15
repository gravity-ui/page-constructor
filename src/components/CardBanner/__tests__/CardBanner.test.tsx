import {render, screen} from '@testing-library/react';

import {ThemeContext} from '../../../context/theme/ThemeContext';
import {Theme} from '../../../models/common';
import CardBanner from '../CardBanner';

describe('CardBanner', () => {
    test('renders a text-only card without actions', () => {
        render(<CardBanner title="Conference registration" qa="card-banner" buttons={[]} />);

        expect(screen.getByRole('heading', {name: 'Conference registration'})).toBeVisible();
        expect(screen.queryByTestId('card-banner-media')).not.toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    test('renders one or two working links', () => {
        render(
            <CardBanner
                title="Read more"
                buttons={[
                    {text: 'Overview', url: '/overview'},
                    {text: 'Details', url: '/details'},
                ]}
            />,
        );

        expect(screen.getByRole('link', {name: 'Overview'})).toHaveAttribute('href', '/overview');
        expect(screen.getByRole('link', {name: 'Details'})).toHaveAttribute('href', '/details');
    });

    test('switches custom colors and image with the page theme', () => {
        const props = {
            title: 'Themed card',
            qa: 'card-banner',
            image: {
                src: {
                    light: {src: '/light.png', alt: 'Banner art', disableCompress: true},
                    dark: {src: '/dark.png', alt: 'Banner art', disableCompress: true},
                },
            },
            background: {light: '#e9b8ff', dark: '#382345'},
        };
        const {rerender} = render(
            <ThemeContext.Provider value={{theme: Theme.Light}}>
                <CardBanner {...props} />
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('card-banner-card')).toHaveStyle({backgroundColor: '#e9b8ff'});
        expect(screen.getByRole('img', {name: 'Banner art'})).toHaveAttribute('src', '/light.png');

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <CardBanner {...props} />
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('card-banner-card')).toHaveStyle({backgroundColor: '#382345'});
        expect(screen.getByRole('img', {name: 'Banner art'})).toHaveAttribute('src', '/dark.png');

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <CardBanner {...props} theme="light" />
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('card-banner-card')).toHaveStyle({backgroundColor: '#e9b8ff'});
        expect(screen.getByRole('img', {name: 'Banner art'})).toHaveAttribute('src', '/light.png');
    });
});
