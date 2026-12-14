import {Meta} from '@storybook/react';

import PromoBannerM from '../PromoBannerM';
import type {PromoBannerMProps} from '../types';

import {createPromoBannerStories, defaultStoryButtons} from './helpers';

import data from './data.json';

export default {
    title: 'Components/Banners/PromoBanner/PromoBannerM',
    component: PromoBannerM,
    argTypes: {
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
        contentSize: {control: 'radio', options: ['xl', 'l', 'm', 's']},
    },
} as Meta;

const stories = createPromoBannerStories(PromoBannerM, (args) => ({...args, image: false}));
const storyData: PromoBannerMProps = {
    ...data.medium,
    buttons: defaultStoryButtons,
};

export const Default = stories.Default;
Default.args = {...storyData, background: 'base'};

export const ContentSize = stories.ContentSize;
ContentSize.args = storyData;

export const Image = stories.Image;
Image.args = storyData;

export const Buttons = stories.Buttons;
Buttons.args = storyData;

export const Background = stories.Background;
Background.args = storyData;

export const Theme = stories.Theme;
Theme.args = {...storyData, background: {light: '#eff2f8', dark: '#262626'}};

export const Spacing = stories.Spacing;
Spacing.args = storyData;
