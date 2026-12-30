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

import data from './data.json';

export const contentSizes: PromoBannerContentSize[] = ['l', 'm', 's'];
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
    Comparison: React.ComponentType<ComparisonArgs<Props>>,
    storyData: Props,
    getWithoutImageProps?: (args: Props) => Props,
) {
    function createComparisonStory(
        variants: ComparisonArgs<Props>['variants'],
    ): StoryFn<ComparisonArgs<Props>> {
        const Story: StoryFn<ComparisonArgs<Props>> = ({variants: examples}) => (
            <Comparison variants={prepareVariants(examples)} />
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
                props: {...storyData, theme: 'default', background: 'base'},
                buttonsOnDarkPage: contrastButtons,
            },
            {
                label: 'light',
                props: {...storyData, theme: 'light', background: 'base'},
            },
            {
                label: 'dark',
                props: {...storyData, theme: 'dark', background: 'base', buttons: contrastButtons},
            },
        ]),
    };
}
