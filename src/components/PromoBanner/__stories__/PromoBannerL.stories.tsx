import {Meta} from '@storybook/react';

import PromoBannerL from '../PromoBannerL';

import {largeDefaultArgs, largeStoryData} from './exampleData';
import {LargeComparison, LargeExample} from './examples';
import {createPromoBannerStories} from './helpers';

export default {
    id: 'components-banners-promobanner-promobannerl',
    title: 'Main Components/Banners/PromoBanner/PromoBannerL',
    component: PromoBannerL,
    argTypes: {
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
        contentSize: {control: 'radio', options: ['xl', 'l', 'm', 's']},
        position: {control: 'radio', options: ['default', 'reverse']},
    },
} as Meta;

const stories = createPromoBannerStories(LargeExample, LargeComparison, largeStoryData);
const positions = ['default', 'reverse'] as const;

export const Default = stories.Default;
Default.args = largeDefaultArgs;

export const ContentSize = stories.ContentSize;
export const Image = stories.Image;
export const Buttons = stories.Buttons;
export const Position = stories.createComparisonStory(
    positions.map((position) => ({
        label: position,
        props: {...largeStoryData, position},
    })),
);
export const Background = stories.Background;
export const Theme = stories.Theme;
export const Spacing = stories.Spacing;
