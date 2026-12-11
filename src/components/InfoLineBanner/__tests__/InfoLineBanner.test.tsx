import {fireEvent, render, screen} from '@testing-library/react';

import {AnalyticsContext} from '../../../context/analyticsContext';
import {DefaultEventNames, InfoLineBannerProps} from '../../../models';
import InfoLineBanner from '../InfoLineBanner';

const props = {
    text: 'Conference registration is open',
    url: 'https://example.com/conference',
};

afterEach(() => {
    jest.restoreAllMocks();
});

describe('InfoLineBanner', () => {
    test('makes the whole message a link and keeps the close button separate', () => {
        const onClick = jest.fn((event) => event.preventDefault());
        render(<InfoLineBanner {...props} onClick={onClick} />);

        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', props.url);
        expect(screen.getAllByText(props.text)).toHaveLength(1);

        fireEvent.click(link);
        expect(onClick).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('button', {name: 'Close banner'}));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('hides only the current instance after closing', () => {
        const onClose = jest.fn();
        const setItem = jest.spyOn(Storage.prototype, 'setItem');
        const {unmount} = render(<InfoLineBanner {...props} onClose={onClose} />);

        fireEvent.click(screen.getByRole('button', {name: 'Close banner'}));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(setItem).not.toHaveBeenCalled();

        unmount();
        render(<InfoLineBanner {...props} />);
        expect(screen.getByRole('link')).toBeInTheDocument();
    });

    test('tracks link and close clicks as separate events', () => {
        const sendEvents = jest.fn();
        render(
            <AnalyticsContext.Provider value={{sendEvents, autoEvents: true}}>
                <InfoLineBanner
                    {...props}
                    analyticsEvents={{name: 'conference-link'}}
                    closeAnalyticsEvents={{name: 'conference-close'}}
                    onClick={(event) => event.preventDefault()}
                />
            </AnalyticsContext.Provider>,
        );

        fireEvent.click(screen.getByRole('link'));
        expect(sendEvents).toHaveBeenCalledTimes(1);
        expect(sendEvents.mock.calls[0][0]).toEqual([
            expect.objectContaining({name: DefaultEventNames.Link, target: props.url}),
            {name: 'conference-link'},
        ]);

        fireEvent.click(screen.getByRole('button', {name: 'Close banner'}));
        expect(sendEvents).toHaveBeenCalledTimes(2);
        expect(sendEvents.mock.calls[1][0]).toEqual([
            expect.objectContaining({
                name: DefaultEventNames.InfoLineBannerClose,
                target: props.url,
            }),
            {name: 'conference-close'},
        ]);
    });

    test('can stay visible without a close button and supports a custom palette', () => {
        render(
            <InfoLineBanner
                {...props}
                variant="custom"
                backgroundColor="#a171f2"
                textColor="#ffffff"
                mobileText="Register now"
                prefix={{type: 'square-label', text: 'NEW'}}
                suffix={{type: 'text', text: 'Details'}}
                showCloseButton={false}
                qa="info-line-banner"
            />,
        );

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByText('NEW')).toBeInTheDocument();
        expect(screen.getByText('Details')).toBeInTheDocument();
        expect(screen.getByText('Register now')).toBeInTheDocument();
        expect(screen.getByTestId('info-line-banner')).toHaveStyle({
            backgroundColor: '#a171f2',
            color: '#ffffff',
        });
    });

    test.each(['contrast', 'brand'] as const)('uses token colors for the %s variant', (variant) => {
        const invalidProps = {
            ...props,
            variant,
            backgroundColor: '#a171f2',
            textColor: '#ffffff',
        } as unknown as InfoLineBannerProps;

        render(<InfoLineBanner {...invalidProps} qa="info-line-banner" />);

        const banner = screen.getByTestId('info-line-banner');
        expect(banner).toHaveClass(`pc-info-line-banner_variant_${variant}`);
        expect(banner.style.backgroundColor).toBe('');
        expect(banner.style.color).toBe('');
    });

    test('accepts custom prefix and suffix icons', () => {
        render(
            <InfoLineBanner
                {...props}
                prefix={{type: 'icon', icon: <span data-qa="custom-prefix-icon">Icon</span>}}
                suffix={{type: 'icon', icon: <span data-qa="custom-suffix-icon">Arrow</span>}}
            />,
        );

        expect(screen.getByTestId('custom-prefix-icon')).toBeInTheDocument();
        expect(screen.getByTestId('custom-suffix-icon')).toBeInTheDocument();
    });
});
