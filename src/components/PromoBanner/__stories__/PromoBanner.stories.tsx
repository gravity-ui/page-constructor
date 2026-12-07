import * as React from 'react';

import {MobileProvider, ThemeProvider} from '@gravity-ui/uikit';
import {Meta, StoryFn} from '@storybook/react';
import {createPortal} from 'react-dom';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {BREAKPOINTS} from '../../../constants';
import {MobileContext} from '../../../context/mobileContext/MobileContext';
import {useTheme} from '../../../context/theme';
import {ThemeContext} from '../../../context/theme/ThemeContext';
import {WindowWidthContext} from '../../../context/windowWidthContext/WindowWidthContext';
import {Theme as PageTheme} from '../../../models';
import PromoBanner from '../PromoBanner';
import type {PromoBannerContentSize, PromoBannerProps, PromoBannerSize} from '../types';

import data from './data.json';

import './PromoBanner.stories.scss';

export default {
    title: 'Components/Banners/PromoBanner',
    component: PromoBanner,
    argTypes: {
        size: {control: 'radio', options: ['l', 'm']},
        contentSize: {control: 'radio', options: ['xl', 'l', 'm', 's']},
    },
} as Meta;

const BannerExample = (args: PromoBannerProps) => {
    const theme = useTheme();

    return (
        <div
            className="promo-banner-story"
            style={
                {
                    maxWidth: 1328,
                    margin: '0 auto',
                    '--g-color-base-brand': '#2a9fff',
                    '--g-color-base-brand-hover': '#1b8add',
                    '--g-color-text-brand-contrast': '#fff',
                    '--g-color-line-generic':
                        theme === PageTheme.Light ? 'rgba(18, 57, 141, 0.1)' : undefined,
                } as React.CSSProperties
            }
        >
            <PromoBanner
                {...args}
                title={yfmTransformInline(args.title)}
                description={args.description ? yfmTransform(args.description) : undefined}
            />
        </div>
    );
};

const ResponsiveExample = ({
    width,
    label,
    children,
}: React.PropsWithChildren<{width: number; label: string}>) => {
    const [container, setContainer] = React.useState<HTMLElement | null>(null);
    const [height, setHeight] = React.useState(150);
    const isMobile = width < BREAKPOINTS.sm;

    React.useEffect(() => {
        if (!container) {
            return undefined;
        }

        const observer = new ResizeObserver(() => {
            setHeight(Math.ceil(container.getBoundingClientRect().height));
        });
        observer.observe(container);

        return () => observer.disconnect();
    }, [container]);

    return (
        <React.Fragment>
            <iframe
                title={label}
                width={width}
                height={height}
                style={{display: 'block', margin: '0 auto', border: 0}}
                srcDoc="<!doctype html><html><head></head><body style='margin: 0'></body></html>"
                onLoad={(event) => {
                    const frameDocument = event.currentTarget.contentDocument;

                    if (frameDocument) {
                        document.head
                            .querySelectorAll('style, link[rel="stylesheet"]')
                            .forEach((style) => {
                                frameDocument.head.appendChild(style.cloneNode(true));
                            });
                        setContainer(frameDocument.body);
                    }
                }}
            />
            {container &&
                createPortal(
                    <ThemeProvider scoped rootClassName="pc-page-constructor">
                        <MobileProvider mobile={isMobile}>
                            <MobileContext.Provider value={isMobile}>
                                <WindowWidthContext.Provider value={width}>
                                    {children}
                                </WindowWidthContext.Provider>
                            </MobileContext.Provider>
                        </MobileProvider>
                    </ThemeProvider>,
                    container,
                )}
        </React.Fragment>
    );
};

const storyData = data.large as unknown as PromoBannerProps;
const sizes: PromoBannerSize[] = ['l', 'm'];
const contentSizes: PromoBannerContentSize[] = ['xl', 'l', 'm', 's'];
const positions = ['default', 'reverse'] as const;
const viewports = [
    {label: 'Desktop', width: 1440},
    {label: 'Tablet', width: 768},
    {label: 'Mobile', width: 375},
];
const spacingVariants = [
    {label: 'Default', style: {}},
    {
        label: 'Custom spacing',
        style: {
            '--pc-promo-banner-padding': '24px 32px 64px',
        },
    },
    {
        label: 'Without spacing',
        style: {
            '--pc-promo-banner-padding': '0px',
        },
    },
];
const imageVariants = [
    {label: 'With padding', hasPadding: true, hasRadius: true},
    {label: 'Without padding', hasPadding: false, hasRadius: true},
    {label: 'Without radius', hasRadius: false},
];
const variants = [
    {variant: 'base', background: undefined},
    {variant: 'contrast', background: undefined},
    {variant: 'brand', background: undefined},
    {variant: 'outline', background: undefined},
    {
        variant: 'custom',
        background: {color: {light: '#e9b8ff', dark: '#382345'}},
    },
] as const;

export const Size: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {sizes.map((size) => (
            <section key={size}>
                <h3 style={{margin: '0 48px'}}>{size.toUpperCase()}</h3>
                <BannerExample {...args} size={size} image={args.image || data.large.image} />
            </section>
        ))}
    </div>
);
export const ContentSize: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {contentSizes.map((contentSize) => (
            <section key={contentSize}>
                <h3 style={{margin: '0 48px'}}>{contentSize.toUpperCase()}</h3>
                <BannerExample {...args} contentSize={contentSize} />
            </section>
        ))}
    </div>
);
export const Image: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {imageVariants.map(({label, ...imageOptions}) => (
            <section key={label}>
                <h3 style={{margin: '0 48px'}}>{label}</h3>
                <BannerExample
                    {...args}
                    image={{...(args.image || data.large.image), ...imageOptions}}
                />
            </section>
        ))}
        <section>
            <h3 style={{margin: '0 48px'}}>Without image (M / image-no)</h3>
            <BannerExample {...args} size="m" image={false} />
        </section>
    </div>
);
export const Position: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {positions.map((position) => (
            <section key={position}>
                <h3 style={{margin: '0 48px'}}>{position}</h3>
                <BannerExample {...args} image={{...(args.image || data.large.image), position}} />
            </section>
        ))}
    </div>
);
export const Variant: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {variants.map((appearance) => (
            <section key={appearance.variant}>
                <h3 style={{margin: '0 48px'}}>{appearance.variant}</h3>
                <BannerExample {...args} {...appearance} />
            </section>
        ))}
    </div>
);
export const Theme: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {[PageTheme.Light, PageTheme.Dark].map((theme) => (
            <ThemeProvider key={theme} theme={theme} scoped>
                <ThemeContext.Provider value={{theme}}>
                    <section
                        style={{
                            paddingTop: 24,
                            backgroundColor: 'var(--g-color-base-background)',
                            color: 'var(--g-color-text-primary)',
                        }}
                    >
                        <h3 style={{margin: '0 48px'}}>
                            {theme === PageTheme.Light ? 'Light' : 'Dark'}
                        </h3>
                        <BannerExample {...args} />
                    </section>
                </ThemeContext.Provider>
            </ThemeProvider>
        ))}
    </div>
);
export const Responsive: StoryFn<PromoBannerProps> = (args) => (
    <div style={{display: 'grid', gap: 32, padding: '24px 0'}}>
        {viewports.map(({label, width}) => (
            <section key={label}>
                <h3 style={{margin: '0 24px 16px'}}>
                    {label} — {width} px
                </h3>
                <div style={{overflowX: 'auto'}}>
                    <ResponsiveExample width={width} label={label}>
                        <BannerExample {...args} />
                    </ResponsiveExample>
                </div>
            </section>
        ))}
    </div>
);
export const Spacing: StoryFn<PromoBannerProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto', display: 'grid', gap: 32}}>
        {spacingVariants.map(({label, style}) => (
            <section key={label}>
                <h3 style={{margin: '0 24px 16px'}}>{label}</h3>
                <div style={{backgroundColor: 'var(--g-color-base-generic)'}}>
                    <BannerExample
                        {...args}
                        style={{...args.style, ...style} as React.CSSProperties}
                    />
                </div>
            </section>
        ))}
    </div>
);
Size.args = storyData;
ContentSize.args = storyData;
Image.args = {...storyData, size: 'm'};
Position.args = storyData;
Variant.args = storyData;
Theme.args = storyData;
Responsive.args = storyData;
Spacing.args = storyData;
