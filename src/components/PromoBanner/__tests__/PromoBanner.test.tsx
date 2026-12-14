import {render, screen} from '@testing-library/react';

import {ThemeContext} from '../../../context/theme/ThemeContext';
import {Theme} from '../../../models';
import PromoBannerL from '../PromoBannerL';
import PromoBannerM from '../PromoBannerM';
import type {PromoBannerLProps, PromoBannerMProps} from '../types';

describe('PromoBanner', () => {
    test('renders responsive image sources, reversed image and independent buttons', () => {
        render(
            <PromoBannerL
                title="A new chapter"
                description="A short introduction"
                image={{
                    src: {desktop: '/desktop.png', tablet: '/tablet.png', mobile: '/mobile.png'},
                    hasPadding: true,
                    hasRadius: false,
                }}
                position="reverse"
                buttons={[
                    {text: 'Read', url: '/read', size: 'm', theme: 'flat'},
                    {text: 'Details', url: '/details'},
                ]}
                qa="promo-banner"
            />,
        );

        const banner = screen.getByTestId('promo-banner');
        expect(banner).toHaveClass('pc-promo-banner_image-position_reverse');
        expect(screen.getByTestId('promo-banner-media')).toHaveClass(
            'pc-promo-banner__media_no-inner-radius',
        );
        expect(screen.getByTestId('promo-banner-media')).not.toHaveClass(
            'pc-promo-banner__media_padding',
        );
        expect(screen.getByRole('heading', {name: 'A new chapter'})).toBeVisible();
        expect(screen.getByRole('link', {name: 'Read'})).toHaveAttribute('href', '/read');
        expect(screen.getByRole('link', {name: 'Read'})).toHaveClass(
            'pc-button-block_size_m',
            'pc-button-block_theme_flat',
        );
        expect(screen.getByRole('link', {name: 'Details'})).toHaveAttribute('href', '/details');
        expect(screen.getByTestId('promo-banner-image-mobile-source')).toHaveAttribute(
            'srcset',
            '/mobile.png',
        );
        expect(screen.getByTestId('promo-banner-image-mobile-source')).toHaveAttribute(
            'media',
            '(max-width: 577px)',
        );
        expect(screen.getByTestId('promo-banner-image-tablet-source')).toHaveAttribute(
            'media',
            '(max-width: 769px) and (min-width: 577px)',
        );
    });

    test('renders formatted YFM description through Content', () => {
        render(
            <PromoBannerL
                title="A new chapter"
                description='<p>Read <strong>the story</strong> and <a href="/details">learn more</a>.</p><ul><li>First point</li><li>Second point</li></ul>'
                image={{src: '/image.png'}}
                qa="formatted-banner"
            />,
        );

        expect(screen.getByText('the story', {selector: 'strong'})).toBeVisible();
        expect(screen.getByRole('link', {name: 'learn more'})).toHaveAttribute('href', '/details');
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    test('renders small content with actions and custom colours', () => {
        const props: PromoBannerLProps = {
            contentSize: 's',
            title: 'Event',
            description: 'Registration is open',
            image: {src: {light: '/image.png', dark: '/dark-image.png'}},
            buttons: [{text: 'Register', url: '/event', theme: 'normal-contrast'}],
            background: {light: '#a171f2', dark: '#262626'},
            qa: 'small-banner',
        };
        const {rerender} = render(<PromoBannerL {...props} />);

        expect(screen.getByRole('link', {name: 'Register'})).toHaveAttribute('href', '/event');
        expect(screen.getByRole('link', {name: 'Register'})).toHaveClass(
            'pc-button-block_size_l',
            'pc-button-block_theme_normal-contrast',
        );
        expect(screen.getByTestId('small-banner-content-container')).toHaveClass(
            'pc-content_theme_default',
        );
        expect(screen.getByTestId('small-banner-card')).toHaveStyle({
            backgroundColor: '#a171f2',
        });

        rerender(<PromoBannerL {...props} theme="dark" />);

        expect(screen.getByTestId('small-banner-content-container')).toHaveClass(
            'pc-content_theme_dark',
        );
        expect(screen.getByTestId('small-banner-card')).toHaveStyle({backgroundColor: '#262626'});
        expect(screen.getByAltText('')).toHaveAttribute('src', '/dark-image.png');
        expect(screen.getByRole('link', {name: 'Register'})).toHaveClass(
            'pc-button-block_theme_normal-contrast',
        );

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <PromoBannerL {...props} theme="light" />
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('small-banner-content-container')).toHaveClass(
            'pc-content_theme_light',
        );
        expect(screen.getByTestId('small-banner-card')).toHaveStyle({backgroundColor: '#a171f2'});
        expect(screen.getByAltText('')).toHaveAttribute('src', '/image.png');

        rerender(<PromoBannerL {...props} background="contrast" />);

        expect(screen.getByTestId('small-banner-content-container')).toHaveClass(
            'pc-content_theme_default',
        );
    });

    test('uses the brand palette without assuming a dark background', () => {
        const banner = (theme?: PromoBannerLProps['theme']) => (
            <PromoBannerL
                title="Brand"
                image={{src: '/image.png'}}
                background="brand"
                theme={theme}
                buttons={[{text: 'Action', url: '/action'}]}
                qa="brand-banner"
            />
        );
        const {rerender} = render(banner());

        expect(screen.getByTestId('brand-banner')).toHaveClass('pc-promo-banner_background_brand');
        expect(screen.getByTestId('brand-banner-card')).not.toHaveAttribute('style');
        expect(screen.getByRole('link', {name: 'Action'})).toHaveClass(
            'pc-button-block_theme_normal',
        );

        for (const theme of ['light', 'dark'] as const) {
            rerender(banner(theme));

            expect(screen.getByTestId('brand-banner')).toHaveClass(
                'pc-promo-banner_background_brand',
            );
            expect(screen.getByTestId('brand-banner-content-container')).toHaveClass(
                `pc-content_theme_${theme}`,
            );
            expect(screen.getByRole('link', {name: 'Action'})).toHaveClass(
                'pc-button-block_theme_normal',
            );
        }
    });

    test('supports an explicit image-no mode for medium size', () => {
        const banner = (theme?: PromoBannerMProps['theme']) => (
            <PromoBannerM
                image={false}
                title="Text only"
                theme={theme}
                background={{light: '#eff2f8', dark: '#262626'}}
                buttons={[{text: 'Read', url: '/read'}]}
                qa="medium-banner"
            />
        );
        const {rerender} = render(banner());

        expect(screen.getByTestId('medium-banner')).toHaveClass('pc-promo-banner_size_m');
        expect(screen.queryByTestId('medium-banner-media')).toBeNull();
        expect(screen.getByTestId('medium-banner-card')).toHaveStyle({backgroundColor: '#eff2f8'});
        expect(screen.getByTestId('medium-banner-content-container')).toHaveClass(
            'pc-content_theme_default',
        );

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>{banner()}</ThemeContext.Provider>,
        );

        expect(screen.queryByTestId('medium-banner-media')).toBeNull();
        expect(screen.getByTestId('medium-banner-card')).toHaveStyle({backgroundColor: '#262626'});
        expect(screen.getByTestId('medium-banner-content-container')).toHaveClass(
            'pc-content_theme_default',
        );

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                {banner('light')}
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('medium-banner-content-container')).toHaveClass(
            'pc-content_theme_light',
        );
        expect(screen.getByTestId('medium-banner-card')).toHaveStyle({backgroundColor: '#eff2f8'});
        expect(screen.getByRole('link', {name: 'Read'})).toHaveClass(
            'pc-button-block_theme_normal',
        );

        rerender(banner('dark'));

        expect(screen.getByTestId('medium-banner-content-container')).toHaveClass(
            'pc-content_theme_dark',
        );
        expect(screen.getByTestId('medium-banner-card')).toHaveStyle({backgroundColor: '#262626'});
        expect(screen.getByRole('link', {name: 'Read'})).toHaveClass(
            'pc-button-block_theme_normal',
        );
    });

    test('limits untyped button input to two actions', () => {
        const buttons = [
            {text: 'First', url: '/first'},
            {text: 'Second', url: '/second'},
            {text: 'Third', url: '/third'},
        ] as unknown as NonNullable<PromoBannerLProps['buttons']>;

        render(<PromoBannerL title="Two actions" image={{src: '/image.png'}} buttons={buttons} />);

        expect(screen.getByRole('link', {name: 'First'})).toBeVisible();
        expect(screen.getByRole('link', {name: 'Second'})).toBeVisible();
        expect(screen.queryByRole('link', {name: 'Third'})).toBeNull();
    });
});
