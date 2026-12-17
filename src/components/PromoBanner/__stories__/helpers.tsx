import type * as React from 'react';

import type {StoryFn} from '@storybook/react';

import type {PromoBannerContentSize, PromoBannerMProps} from '../types';

import type {ComparisonArgs} from './exampleData';
import {
    contrastButtons,
    defaultStoryButtons,
    getBackgroundVariants,
    prepareExample,
    prepareVariants,
} from './exampleData';
import type {ComparisonProps} from './examples';

import data from './data.json';

const contentSizes: PromoBannerContentSize[] = ['xl', 'l', 'm', 's'];
const themedBackground = {light: '#eff2f8', dark: '#262626'};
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

const buttonVariants: {label: string; buttons: StoryButtons}[] = [
    {label: 'Without buttons', buttons: []},
    {label: 'One button', buttons: defaultStoryButtons},
    {
        label: 'Two buttons',
        buttons: [
            {...data.buttons[0], theme: 'action'},
            {...data.buttons[1], theme: 'outlined'},
        ],
    },
];
export function createPromoBannerStories<Props extends PromoBannerMProps & React.Attributes>(
    BannerExample: React.ComponentType<Props>,
    Comparison: React.ComponentType<ComparisonProps<Props>>,
    storyData: Props,
    getWithoutImageProps?: (args: Props) => Props,
) {
    function createComparisonStory(
        variants: ComparisonArgs<Props>['variants'],
        showSpacing = false,
    ): StoryFn<ComparisonArgs<Props>> {
        const Story: StoryFn<ComparisonArgs<Props>> = ({variants: examples}) => (
            <Comparison variants={prepareVariants(examples)} showSpacing={showSpacing} />
        );
        Story.args = {variants};
        Story.argTypes = {variants: {control: 'object'}};
        Story.parameters = {controls: {include: ['variants']}};
        return Story;
    }

    const images: ComparisonArgs<Props>['variants'] = imageVariants.map(
        ({label, ...imageOptions}) => ({
            label,
            props: {
                ...storyData,
                image: {...(storyData.image || data.large.image), ...imageOptions},
            },
        }),
    );
    if (getWithoutImageProps) {
        images.push({label: 'Without image', props: getWithoutImageProps(storyData)});
    }

    const Default: StoryFn<Props> = (args: Props) => <BannerExample {...prepareExample(args)} />;
    return {
        Default,
        createComparisonStory,
        ContentSize: createComparisonStory(
            contentSizes.map((contentSize) => ({
                label: contentSize.toUpperCase(),
                props: {...storyData, contentSize},
            })),
        ),
        Image: createComparisonStory(images),
        Buttons: createComparisonStory(
            buttonVariants.map(({label, buttons}) => ({
                label,
                props: {...storyData, buttons},
            })),
        ),
        Background: createComparisonStory(getBackgroundVariants(storyData)),
        Theme: createComparisonStory([
            {
                label: 'default',
                props: {...storyData, theme: 'default', background: themedBackground},
                buttonsOnDarkPage: contrastButtons,
            },
            {
                label: 'light',
                props: {...storyData, theme: 'light', background: themedBackground},
            },
            {
                label: 'dark',
                props: {...storyData, theme: 'dark', background: 'base', buttons: contrastButtons},
            },
        ]),
        Spacing: createComparisonStory(
            spacingVariants.map(({label, style}) => ({
                label,
                props: {...storyData, style: {...storyData.style, ...style}},
            })),
            true,
        ),
    };
}
