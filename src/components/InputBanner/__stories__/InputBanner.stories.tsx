import {Meta, StoryFn} from '@storybook/react';

import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models/common';
import InputBanner from '../InputBanner';
import type {InputBannerProps} from '../types';

import {
    BannerExample,
    contentSizes,
    contrastButton,
    darkBackgroundColor,
    defaultProps,
    monochromeBackground,
} from './examples';

export default {
    title: 'Components/Banners/InputBanner',
    component: InputBanner,
    argTypes: {
        contentSize: {control: 'radio', options: contentSizes},
        theme: {control: 'radio', options: ['default', 'light', 'dark']},
    },
} as Meta<InputBannerProps>;

const BannerExamples = ({examples}: {examples: {label: string; props: InputBannerProps}[]}) => (
    <div>
        {examples.map(({label, props}) => (
            <section key={label}>
                <h3 style={{margin: '24px 48px 0'}}>{label}</h3>
                <BannerExample {...props} />
            </section>
        ))}
    </div>
);

export const Default: StoryFn<InputBannerProps> = (args) => {
    const pageTheme = useTheme();
    const {theme = 'default'} = args;
    const resolvedTheme = theme === 'default' ? pageTheme : theme;
    const style =
        resolvedTheme === PageTheme.Dark
            ? {...args.style, '--pc-color-base-neutral': darkBackgroundColor}
            : args.style;

    return <BannerExample {...args} style={style} />;
};
Default.args = defaultProps;

export const Background: StoryFn<InputBannerProps> = (args) => (
    <BannerExamples
        examples={[
            {label: 'Base', props: {...args, background: 'base', theme: 'light'}},
            {
                label: 'Contrast',
                props: {...args, background: 'contrast', theme: 'dark', button: contrastButton},
            },
            {
                label: 'Brand',
                props: {...args, background: 'brand', theme: 'dark', button: contrastButton},
            },
            {label: 'Outline', props: {...args, background: 'outline'}},
            {label: 'Custom color', props: {...args, background: '#e9b8ff', theme: 'light'}},
        ]}
    />
);
Background.args = defaultProps;

export const Theme: StoryFn<InputBannerProps> = (args) => {
    const pageTheme = useTheme();

    return (
        <BannerExamples
            examples={[
                {
                    label: 'Default',
                    props: {
                        ...args,
                        theme: 'default',
                        button: pageTheme === PageTheme.Dark ? contrastButton : args.button,
                    },
                },
                {label: 'Light monochrome', props: {...args, theme: 'light'}},
                {label: 'Dark monochrome', props: {...args, theme: 'dark', button: contrastButton}},
            ]}
        />
    );
};
Theme.args = {...defaultProps, background: monochromeBackground};

export const StateSuccess: StoryFn<InputBannerProps> = (args) => {
    const successContent = args.successContent ?? defaultProps.successContent;

    return (
        <BannerExamples
            examples={[
                {
                    label: 'Light',
                    props: {...args, state: 'success', successContent, theme: 'light'},
                },
                {
                    label: 'Dark',
                    props: {
                        ...args,
                        state: 'success',
                        theme: 'dark',
                        successContent: {
                            ...successContent,
                            button: successContent.button && {
                                ...successContent.button,
                                theme: 'normal-contrast',
                            },
                        },
                    },
                },
            ]}
        />
    );
};
StateSuccess.args = {...defaultProps, state: 'success', background: monochromeBackground};

export const ContentSize: StoryFn<InputBannerProps> = (args) => (
    <BannerExamples
        examples={contentSizes.map((contentSize) => ({
            label: contentSize.toUpperCase(),
            props: {...args, contentSize},
        }))}
    />
);
ContentSize.args = defaultProps;

export const Buttons: StoryFn<InputBannerProps> = (args) => (
    <BannerExamples
        examples={[
            {label: 'Action', props: {...args, button: {...args.button, theme: 'action'}}},
            {label: 'Outlined', props: {...args, button: {...args.button, theme: 'outlined'}}},
        ]}
    />
);
Buttons.args = defaultProps;
