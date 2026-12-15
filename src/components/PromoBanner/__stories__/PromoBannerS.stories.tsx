import type {Meta, StoryFn} from '@storybook/react';

import PromoBannerS, {type PromoBannerSProps} from '../PromoBannerS';

import data from './data.json';

export default {
    title: 'Components/Banners/PromoBanner/PromoBannerS',
    component: PromoBannerS,
    args: data.small,
    argTypes: {
        size: {control: 'radio', options: ['s', 'm', 'l']},
        theme: {control: 'radio', options: ['light', 'dark']},
    },
} as Meta<PromoBannerSProps>;

export const Default: StoryFn<PromoBannerSProps> = (args) => <PromoBannerS {...args} />;

export const Size: StoryFn<PromoBannerSProps> = (args) => (
    <div style={{display: 'grid', gap: 24}}>
        {(['s', 'm', 'l'] as const).map((size) => (
            <PromoBannerS key={size} {...args} size={size} />
        ))}
    </div>
);

export const Theme: StoryFn<PromoBannerSProps> = (args) => (
    <div style={{display: 'grid', gap: 24}}>
        <PromoBannerS {...args} theme="light" />
        <PromoBannerS {...args} theme="dark" />
    </div>
);
