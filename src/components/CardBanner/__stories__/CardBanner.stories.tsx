import * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {Meta, StoryFn} from '@storybook/react';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {ThemeContext} from '../../../context/theme/ThemeContext';
import {Theme} from '../../../models/common';
import CardBanner from '../CardBanner';
import type {CardBannerProps, CardBannerSize} from '../types';

import data from './data.json';

export default {
    title: 'Components/Banners/CardBanner',
    component: CardBanner,
    argTypes: {
        size: {control: 'radio', options: ['xl', 'l', 'm', 's']},
        variant: {control: 'radio', options: ['base', 'contrast', 'brand', 'outline', 'custom']},
    },
} as Meta;

const storyData = data.default as unknown as CardBannerProps;
const contentSizes: CardBannerSize[] = ['xl', 'l', 'm', 's'];

const BannerExample = (args: CardBannerProps) => (
    <div
        style={
            {
                width: 400,
                maxWidth: '100%',
                '--g-color-base-brand': '#2a9fff',
                '--g-color-base-brand-hover': '#1b8add',
                '--g-color-text-brand-contrast': '#fff',
                '--g-color-text-link': '#2a94eb',
            } as React.CSSProperties
        }
    >
        <CardBanner
            {...args}
            title={yfmTransformInline(args.title)}
            description={args.description ? yfmTransform(args.description) : undefined}
        />
    </div>
);

export const Default: StoryFn<CardBannerProps> = (args) => <BannerExample {...args} />;
Default.args = storyData;

export const Dark: StoryFn<CardBannerProps> = (args) => (
    <ThemeProvider theme="dark" scoped>
        <ThemeContext.Provider value={{theme: Theme.Dark}}>
            <BannerExample {...args} />
        </ThemeContext.Provider>
    </ThemeProvider>
);
Dark.args = storyData;

export const Backgrounds: StoryFn<CardBannerProps> = (args) => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
        {(['base', 'contrast', 'brand', 'outline'] as const).map((variant) => (
            <BannerExample key={variant} {...args} variant={variant} background={undefined} />
        ))}
        <BannerExample {...args} variant="custom" background={data.custom.background} />
    </div>
);
Backgrounds.args = storyData;

export const Images: StoryFn<CardBannerProps> = (args) => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
        <BannerExample {...args} imageBorder />
        <BannerExample {...args} imageBorder={false} />
        <BannerExample {...args} image={undefined} />
    </div>
);
Images.args = storyData;

export const Sizes: StoryFn<CardBannerProps> = (args) => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
        {contentSizes.map((size) => (
            <BannerExample key={size} {...args} size={size} />
        ))}
    </div>
);
Sizes.args = storyData;

export const Buttons: StoryFn<CardBannerProps> = (args) => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
        <BannerExample {...args} buttons={[]} />
        <BannerExample {...args} buttons={storyData.buttons} />
        <BannerExample
            {...args}
            buttons={[
                {text: 'Learn more', url: 'https://example.com'},
                {text: 'Details', url: 'https://example.com/details'},
            ]}
        />
    </div>
);
Buttons.args = storyData;
