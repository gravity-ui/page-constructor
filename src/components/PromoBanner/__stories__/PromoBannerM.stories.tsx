import {Meta} from '@storybook/react';

import PromoBannerM from '../PromoBannerM';

import {mediumDefaultArgs, mediumStoryData} from './exampleData';
import {MediumComparison, MediumExample} from './examples';
import {contentSizes, createPromoBannerStories} from './helpers';

export default {
    title: 'Components/Banners/PromoBanner/PromoBannerM',
    component: PromoBannerM,
    argTypes: {
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
        contentSize: {control: 'radio', options: contentSizes},
    },
} as Meta;

const stories = createPromoBannerStories(
    MediumExample,
    MediumComparison,
    mediumStoryData,
    (args) => ({
        ...args,
        image: false,
    }),
);

export const Default = stories.Default;
Default.args = mediumDefaultArgs;

export const ContentSize = stories.ContentSize;
export const Image = stories.Image;
export const Buttons = stories.Buttons;
export const Background = stories.Background;
export const Theme = stories.Theme;
