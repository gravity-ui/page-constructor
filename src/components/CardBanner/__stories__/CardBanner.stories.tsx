import {ThemeProvider} from '@gravity-ui/uikit';
import {Meta, StoryFn} from '@storybook/react';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models/common';
import {getThemedValue} from '../../../utils';
import CardBanner from '../CardBanner';
import type {CardBannerProps} from '../types';

import data from './data.json';

const contentSizes = ['xl', 'l', 'm', 's'] as const;
const darkBackgroundColor = '#262626';
const primaryAction = {...data.primaryAction, theme: 'action'} as const;
const secondaryAction = {...data.secondaryAction, theme: 'outlined'} as const;
const contrastAction = {...data.primaryAction, theme: 'normal-contrast'} as const;
const storyData: CardBannerProps = {
    ...data.default,
    background: 'base',
    contentSize: 'l',
    theme: 'default',
    buttons: [primaryAction],
};

export default {
    title: 'Components/Banners/CardBanner',
    component: CardBanner,
    argTypes: {
        contentSize: {control: 'radio', options: contentSizes},
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
    },
} as Meta<CardBannerProps>;

const BannerExample = (args: CardBannerProps) => {
    const pageTheme = useTheme();
    const {background = 'base', theme = 'default'} = args;
    const resolvedTheme = theme === 'default' ? pageTheme : (theme as PageTheme);
    const resolvedBackground = getThemedValue(background, resolvedTheme);
    const hasDarkBase =
        theme === 'default' && resolvedTheme === PageTheme.Dark && resolvedBackground === 'base';
    const hasDarkOutline = resolvedTheme === PageTheme.Dark && resolvedBackground === 'outline';
    const exampleStyle = {
        width: 400,
        maxWidth: '100%',
        backgroundColor: hasDarkOutline ? 'var(--g-color-base-background)' : undefined,
        '--pc-color-base-neutral': hasDarkBase ? darkBackgroundColor : undefined,
        '--g-color-line-generic':
            resolvedBackground === 'outline' && !hasDarkOutline ? '#12398d1a' : undefined,
    };

    const example = (
        <div style={exampleStyle}>
            <CardBanner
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

type BannerVariant<Props> = {
    label: string;
    props: Props;
    buttonsOnDarkPage?: CardBannerProps['buttons'];
};
type ComparisonArgs = {variants: BannerVariant<CardBannerProps>[]};

const BannerExamples = ({variants}: ComparisonArgs) => {
    const pageTheme = useTheme();

    return (
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
            {variants.map(({label, props, buttonsOnDarkPage}) => (
                <section key={label} style={{width: 400, maxWidth: '100%'}}>
                    <h3>{label}</h3>
                    <BannerExample
                        {...props}
                        buttons={
                            pageTheme === PageTheme.Dark
                                ? (buttonsOnDarkPage ?? props.buttons)
                                : props.buttons
                        }
                    />
                </section>
            ))}
        </div>
    );
};

const createComparisonStory = (
    variants: BannerVariant<Partial<CardBannerProps>>[],
): StoryFn<ComparisonArgs> => {
    const Story: StoryFn<ComparisonArgs> = (args) => <BannerExamples {...args} />;
    Story.args = {
        variants: variants.map(({props, ...variant}) => ({
            ...variant,
            props: {...storyData, ...props},
        })),
    };
    Story.argTypes = {variants: {control: 'object'}};
    Story.parameters = {controls: {include: ['variants']}};

    return Story;
};

export const Default: StoryFn<CardBannerProps> = (args) => <BannerExample {...args} />;
Default.args = storyData;

export const Background = createComparisonStory([
    {label: 'Base', props: {background: 'base'}},
    {
        label: 'Contrast',
        props: {background: 'contrast', theme: 'dark', buttons: [contrastAction]},
    },
    {
        label: 'Brand',
        props: {background: 'brand', theme: 'dark', buttons: [contrastAction]},
    },
    {label: 'Outline', props: {background: 'outline'}},
    {label: 'Custom color', props: {background: '#e9b8ff', theme: 'light'}},
]);

const image = data.default.image;

export const Image = createComparisonStory([
    {label: 'With padding', props: {image: {...image, hasPadding: true, hasRadius: true}}},
    {label: 'Without padding', props: {image: {...image, hasPadding: false, hasRadius: true}}},
    {label: 'Without inner radius', props: {image: {...image, hasRadius: false}}},
    {label: 'Without image', props: {image: false}},
]);

export const ContentSize = createComparisonStory(
    contentSizes.map((contentSize) => ({label: contentSize.toUpperCase(), props: {contentSize}})),
);

export const Buttons = createComparisonStory([
    {label: 'Without buttons', props: {buttons: []}},
    {label: 'One button', props: {buttons: [primaryAction]}},
    {label: 'Two buttons', props: {buttons: [primaryAction, secondaryAction]}},
]);

const themedBackground = {light: '#eff2f8', dark: darkBackgroundColor};

export const Theme = createComparisonStory([
    {
        label: 'Default',
        props: {theme: 'default', background: themedBackground},
        buttonsOnDarkPage: [contrastAction],
    },
    {label: 'Light monochrome', props: {theme: 'light', background: themedBackground}},
    {
        label: 'Dark monochrome',
        props: {theme: 'dark', background: 'base', buttons: [contrastAction]},
    },
]);
