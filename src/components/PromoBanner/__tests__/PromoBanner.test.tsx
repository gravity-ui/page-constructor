import {render, screen} from '@testing-library/react';

import PromoBanner from '../PromoBanner';
import type {PromoBannerProps} from '../types';

describe('PromoBanner', () => {
    test('renders responsive image sources, reversed image and independent buttons', () => {
        render(
            <PromoBanner
                title="A new chapter"
                description="A short introduction"
                image={{
                    src: {desktop: '/desktop.png', tablet: '/tablet.png', mobile: '/mobile.png'},
                    position: 'reverse',
                    hasPadding: true,
                    hasRadius: false,
                }}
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
            <PromoBanner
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
        render(
            <PromoBanner
                contentSize="s"
                title="Event"
                description="Registration is open"
                image={{src: '/image.png'}}
                buttons={[{text: 'Register', url: '/event', theme: 'normal-contrast'}]}
                variant="custom"
                background={{
                    color: '#a171f2',
                    textColor: '#fff',
                }}
                qa="small-banner"
            />,
        );

        expect(screen.getByRole('link', {name: 'Register'})).toHaveAttribute('href', '/event');
        expect(screen.getByRole('link', {name: 'Register'})).toHaveClass(
            'pc-button-block_size_l',
            'pc-button-block_theme_normal-contrast',
        );
        expect(screen.getByTestId('small-banner')).toHaveClass(
            'pc-promo-banner_background_custom',
            'pc-promo-banner_text-theme_light',
        );
        expect(screen.getByTestId('small-banner-card')).toHaveStyle({
            backgroundColor: '#a171f2',
            color: '#fff',
        });
    });

    test('uses the brand palette without assuming a dark background', () => {
        const props = {
            title: 'Brand',
            image: {src: '/image.png'},
            variant: 'brand',
            background: {color: '#000', textColor: '#f00'},
        } as unknown as PromoBannerProps;

        render(
            <PromoBanner
                {...props}
                buttons={[{text: 'Action', url: '/action'}]}
                qa="brand-banner"
            />,
        );

        expect(screen.getByTestId('brand-banner')).toHaveClass('pc-promo-banner_brand-colors');
        expect(screen.getByTestId('brand-banner-card')).not.toHaveStyle({color: '#f00'});
    });

    test('supports an explicit image-no mode for medium size', () => {
        render(<PromoBanner size="m" image={false} title="Text only" qa="medium-banner" />);

        const banner = screen.getByTestId('medium-banner');
        expect(banner).toHaveClass('pc-promo-banner_size_m');
        expect(screen.queryByTestId('medium-banner-media')).toBeNull();
    });

    test('limits untyped button input to two actions', () => {
        const buttons = [
            {text: 'First', url: '/first'},
            {text: 'Second', url: '/second'},
            {text: 'Third', url: '/third'},
        ] as unknown as NonNullable<PromoBannerProps['buttons']>;

        render(<PromoBanner title="Two actions" image={{src: '/image.png'}} buttons={buttons} />);

        expect(screen.getByRole('link', {name: 'First'})).toBeVisible();
        expect(screen.getByRole('link', {name: 'Second'})).toBeVisible();
        expect(screen.queryByRole('link', {name: 'Third'})).toBeNull();
    });
});
