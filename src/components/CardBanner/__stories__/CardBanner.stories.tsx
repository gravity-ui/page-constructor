import {Meta, StoryFn} from '@storybook/react';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models/common';
import CardBanner from '../CardBanner';
import type {CardBannerProps} from '../types';

import data from './data.json';

const contentSizes = ['xl', 'l', 'm', 's'] as const;
const darkBackgroundColor = '#262626';
const primaryAction = {...data.primaryAction, theme: 'action'} as const;
const secondaryAction = {...data.secondaryAction, theme: 'outlined'} as const;
const contrastAction = {...data.primaryAction, theme: 'normal-contrast'} as const;
const storyData: CardBannerProps = {...data.default, buttons: [primaryAction]};

export default {
    title: 'Components/Banners/CardBanner',
    component: CardBanner,
    argTypes: {
        contentSize: {control: 'radio', options: contentSizes},
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
    },
} as Meta<CardBannerProps>;

const BannerExample = (args: CardBannerProps) => (
    <div style={{width: 400, maxWidth: '100%'}}>
        <CardBanner
            {...args}
            title={yfmTransformInline(args.title)}
            description={args.description ? yfmTransform(args.description) : undefined}
        />
    </div>
);

type Example = {label: string; props: Partial<CardBannerProps>};

const BannerExamples = ({args, examples}: {args: CardBannerProps; examples: Example[]}) => (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
        {examples.map(({label, props}) => (
            <section key={label} style={{width: 400, maxWidth: '100%'}}>
                <h3>{label}</h3>
                <BannerExample {...args} {...props} />
            </section>
        ))}
    </div>
);

export const Default: StoryFn<CardBannerProps> = (args) => {
    const pageTheme = useTheme();
    const {theme = 'default'} = args;
    const resolvedTheme = theme === 'default' ? pageTheme : theme;
    const style =
        resolvedTheme === PageTheme.Dark
            ? {
                  ...args.style,
                  '--pc-color-base-neutral': darkBackgroundColor,
              }
            : args.style;

    return <BannerExample {...args} style={style} />;
};
Default.args = {...storyData, background: 'base'};

export const Background: StoryFn<CardBannerProps> = (args) => (
    <BannerExamples
        args={args}
        examples={[
            {label: 'Base', props: {background: 'base', theme: 'light'}},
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
        ]}
    />
);
Background.args = storyData;

export const Image: StoryFn<CardBannerProps> = (args) => {
    const image = args.image || data.default.image;

    return (
        <BannerExamples
            args={args}
            examples={[
                {
                    label: 'With padding',
                    props: {image: {...image, hasPadding: true}},
                },
                {
                    label: 'Without padding',
                    props: {image: {...image, hasPadding: false}},
                },
                {label: 'Without image', props: {image: false}},
            ]}
        />
    );
};
Image.args = storyData;

export const ContentSize: StoryFn<CardBannerProps> = (args) => (
    <BannerExamples
        args={args}
        examples={contentSizes.map((contentSize) => ({
            label: contentSize.toUpperCase(),
            props: {contentSize},
        }))}
    />
);
ContentSize.args = storyData;

export const Buttons: StoryFn<CardBannerProps> = (args) => (
    <BannerExamples
        args={args}
        examples={[
            {label: 'Without buttons', props: {buttons: []}},
            {label: 'One button', props: {buttons: [primaryAction]}},
            {label: 'Two buttons', props: {buttons: [primaryAction, secondaryAction]}},
            {
                label: 'Custom button themes',
                props: {
                    buttons: [
                        {...data.primaryAction, theme: 'raised'},
                        {...data.secondaryAction, theme: 'flat'},
                    ],
                },
            },
        ]}
    />
);
Buttons.args = storyData;

export const Theme: StoryFn<CardBannerProps> = (args) => {
    const pageTheme = useTheme();

    return (
        <BannerExamples
            args={args}
            examples={[
                {
                    label: 'Default',
                    props: {
                        theme: 'default',
                        buttons: pageTheme === PageTheme.Dark ? [contrastAction] : args.buttons,
                    },
                },
                {label: 'Light monochrome', props: {theme: 'light'}},
                {label: 'Dark monochrome', props: {theme: 'dark', buttons: [contrastAction]}},
            ]}
        />
    );
};
Theme.args = {...storyData, background: {light: '#eff2f8', dark: darkBackgroundColor}};
