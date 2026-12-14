import type * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {StoryFn} from '@storybook/react';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {useTheme} from '../../../context/theme';
import {ContentTheme, Theme as PageTheme} from '../../../models';
import {getThemedValue} from '../../../utils';
import type {PromoBannerBackground, PromoBannerContentSize, PromoBannerMProps} from '../types';

import data from './data.json';

const contentSizes: PromoBannerContentSize[] = ['xl', 'l', 'm', 's'];
const themes: ContentTheme[] = ['default', 'light', 'dark'];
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
type StoryButtons = NonNullable<PromoBannerMProps['buttons']>;

export const defaultStoryButtons: StoryButtons = [
    {...data.buttons[0], theme: 'action'},
    {...data.buttons[1], theme: 'outlined'},
];
const contrastButtons: StoryButtons = [
    {...data.buttons[0], theme: 'normal-contrast'},
    {...data.buttons[1], theme: 'outlined-contrast'},
];

const buttonVariants: {label: string; buttons: StoryButtons}[] = [
    {label: 'Without buttons', buttons: []},
    {label: 'One button', buttons: [data.buttons[0]]},
    {label: 'Two buttons', buttons: [data.buttons[0], data.buttons[1]]},
    {
        label: 'Custom button themes',
        buttons: [
            {...data.buttons[0], text: 'Raised button', theme: 'raised'},
            {...data.buttons[1], text: 'Flat button', theme: 'flat'},
        ],
    },
];
const backgrounds: {
    label: string;
    background: PromoBannerBackground;
    theme?: ContentTheme;
    buttons?: StoryButtons;
}[] = [
    {label: 'base', background: 'base'},
    {label: 'contrast', background: 'contrast', theme: 'dark', buttons: contrastButtons},
    {label: 'brand', background: 'brand', theme: 'dark', buttons: contrastButtons},
    {label: 'outline', background: 'outline'},
    {label: 'Custom color', background: '#e9b8ff'},
];

export function createPromoBannerStories<Props extends PromoBannerMProps & React.Attributes>(
    Component: React.ComponentType<Props>,
    getWithoutImageProps?: (args: Props) => Props,
) {
    const BannerExample = (args: Props) => {
        const pageTheme = useTheme();
        const theme = !args.theme || args.theme === 'default' ? pageTheme : args.theme;
        const hasDarkOutline =
            theme === PageTheme.Dark &&
            getThemedValue(args.background, PageTheme.Dark) === 'outline';

        const example = (
            <div
                style={
                    {
                        maxWidth: 1328,
                        margin: '0 auto',
                        backgroundColor: hasDarkOutline
                            ? 'var(--g-color-base-background)'
                            : undefined,
                        '--g-color-line-generic':
                            pageTheme === PageTheme.Light && !hasDarkOutline
                                ? '#12398d1a'
                                : undefined,
                    } as React.CSSProperties
                }
            >
                <Component
                    {...args}
                    title={yfmTransformInline(args.title)}
                    description={args.description ? yfmTransform(args.description) : undefined}
                />
            </div>
        );

        return hasDarkOutline ? (
            <ThemeProvider theme={PageTheme.Dark} scoped>
                {example}
            </ThemeProvider>
        ) : (
            example
        );
    };

    const Default: StoryFn<Props> = (args: Props) => <BannerExample {...args} />;
    const ContentSize: StoryFn<Props> = (args: Props) => (
        <div style={{maxWidth: 1328, margin: '0 auto'}}>
            {contentSizes.map((contentSize) => (
                <section key={contentSize}>
                    <h3 style={{margin: '0 48px'}}>{contentSize.toUpperCase()}</h3>
                    <BannerExample {...args} contentSize={contentSize} />
                </section>
            ))}
        </div>
    );
    const Image: StoryFn<Props> = (args: Props) => (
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
            {getWithoutImageProps && (
                <section>
                    <h3 style={{margin: '0 48px'}}>Without image</h3>
                    <BannerExample {...getWithoutImageProps(args)} />
                </section>
            )}
        </div>
    );
    const Buttons: StoryFn<Props> = (args: Props) => (
        <div style={{maxWidth: 1328, margin: '0 auto'}}>
            {buttonVariants.map(({label, buttons}) => (
                <section key={label}>
                    <h3 style={{margin: '0 48px'}}>{label}</h3>
                    <BannerExample {...args} buttons={buttons} />
                </section>
            ))}
        </div>
    );
    const Background: StoryFn<Props> = (args: Props) => (
        <div style={{maxWidth: 1328, margin: '0 auto'}}>
            {backgrounds.map(({label, background, theme, buttons}) => (
                <section key={label}>
                    <h3 style={{margin: '0 48px'}}>{label}</h3>
                    <BannerExample
                        {...args}
                        background={background}
                        theme={theme ?? args.theme}
                        image={
                            background === 'brand' && args.image
                                ? {
                                      ...args.image,
                                      src: getThemedValue(args.image.src, PageTheme.Light),
                                  }
                                : args.image
                        }
                        buttons={buttons ?? args.buttons}
                    />
                </section>
            ))}
        </div>
    );
    const Theme: StoryFn<Props> = (args: Props) => {
        const pageTheme = useTheme();
        return (
            <div style={{maxWidth: 1328, margin: '0 auto'}}>
                {themes.map((theme) => (
                    <section key={theme}>
                        <h3 style={{margin: '0 48px'}}>{theme}</h3>
                        <BannerExample
                            {...args}
                            theme={theme}
                            buttons={
                                (theme === 'default' ? pageTheme : theme) === 'dark'
                                    ? contrastButtons
                                    : args.buttons
                            }
                        />
                    </section>
                ))}
            </div>
        );
    };
    const Spacing: StoryFn<Props> = (args: Props) => (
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
    return {BannerExample, Default, ContentSize, Image, Buttons, Background, Theme, Spacing};
}
