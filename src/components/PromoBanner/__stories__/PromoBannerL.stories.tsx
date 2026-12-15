import {Meta, StoryFn} from '@storybook/react';

import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models';
import {getThemedValue} from '../../../utils';
import PromoBannerL from '../PromoBannerL';
import type {PromoBannerLProps} from '../types';

import {createPromoBannerStories, defaultStoryButtons} from './helpers';

import data from './data.json';

export default {
    title: 'Components/Banners/PromoBanner/PromoBannerL',
    component: PromoBannerL,
    argTypes: {
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
        contentSize: {control: 'radio', options: ['xl', 'l', 'm', 's']},
        position: {control: 'radio', options: ['default', 'reverse']},
    },
} as Meta;

const stories = createPromoBannerStories(PromoBannerL);
const BannerExample = stories.BannerExample;
const positions = ['default', 'reverse'] as const;
const darkBackgroundColor = '#262626';
const storyData: PromoBannerLProps = {
    ...data.large,
    buttons: defaultStoryButtons,
};

export const Default: StoryFn<PromoBannerLProps> = (args) => {
    const pageTheme = useTheme();
    const {background = 'base', theme = 'default'} = args;
    const resolvedTheme = theme === 'default' ? pageTheme : theme;
    const style =
        resolvedTheme === PageTheme.Dark && getThemedValue(background, PageTheme.Dark) === 'base'
            ? {'--pc-promo-banner-base-color': darkBackgroundColor, ...args.style}
            : args.style;

    return <BannerExample {...args} style={style} />;
};
Default.args = {
    ...storyData,
    background: 'base',
    theme: 'default',
    contentSize: 'l',
    position: 'default',
    image: {...storyData.image, hasPadding: true, hasRadius: true},
};

export const ContentSize = stories.ContentSize;
ContentSize.args = storyData;

export const Image = stories.Image;
Image.args = storyData;

export const Buttons = stories.Buttons;
Buttons.args = storyData;

export const Position: StoryFn<PromoBannerLProps> = (args) => (
    <div style={{maxWidth: 1328, margin: '0 auto'}}>
        {positions.map((position) => (
            <section key={position}>
                <h3 style={{margin: '0 48px'}}>{position}</h3>
                <BannerExample {...args} position={position} />
            </section>
        ))}
    </div>
);
Position.args = storyData;

export const Background = stories.Background;
Background.args = storyData;

export const Theme = stories.Theme;
Theme.args = {...storyData, background: {light: '#eff2f8', dark: darkBackgroundColor}};

export const Spacing = stories.Spacing;
Spacing.args = storyData;
