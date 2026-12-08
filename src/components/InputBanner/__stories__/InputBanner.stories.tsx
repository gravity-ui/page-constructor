import * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {Meta, StoryFn} from '@storybook/react';

import {ThemeContext} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models/common';
import InputBanner from '../InputBanner';
import type {InputBannerProps} from '../types';

import {brandStyle, customBackground, defaultProps} from './examples';

export default {
    title: 'Components/Banners/InputBanner',
    component: InputBanner,
} as Meta;

interface Example {
    label: string;
    props: InputBannerProps;
    theme?: PageTheme;
}

const ExamplesTemplate: StoryFn<{examples: Example[]}> = ({examples}) => (
    <React.Fragment>
        {examples.map(({label, props, theme = PageTheme.Light}) => (
            <section key={label}>
                <h3 style={{margin: '24px 48px 0'}}>{label}</h3>
                <ThemeProvider theme={theme} scoped>
                    <ThemeContext.Provider value={{theme}}>
                        <InputBanner {...props} />
                    </ThemeContext.Provider>
                </ThemeProvider>
            </section>
        ))}
    </React.Fragment>
);

export const Theme = ExamplesTemplate.bind({});
Theme.args = {
    examples: [
        {label: 'Light', props: defaultProps},
        {label: 'Dark', props: defaultProps, theme: PageTheme.Dark},
    ],
};

export const Variant = ExamplesTemplate.bind({});
Variant.args = {
    examples: [
        {label: 'Base', props: defaultProps},
        {label: 'Contrast', props: {...defaultProps, variant: 'contrast'}},
        {label: 'Brand', props: {...defaultProps, style: brandStyle, variant: 'brand'}},
        {label: 'Outline', props: {...defaultProps, variant: 'outline'}},
        {
            label: 'Custom',
            props: {
                ...defaultProps,
                variant: 'custom',
                background: customBackground,
            },
        },
    ],
};

export const StateSuccess = ExamplesTemplate.bind({});
StateSuccess.storyName = 'State success';
StateSuccess.args = {
    examples: [
        {label: 'Light', props: {...defaultProps, state: 'success'}},
        {label: 'Dark', props: {...defaultProps, state: 'success'}, theme: PageTheme.Dark},
    ],
};

export const ContentSize = ExamplesTemplate.bind({});
ContentSize.storyName = 'Content size';
ContentSize.args = {
    examples: (['xl', 'l', 'm', 's'] as const).map((contentSize) => ({
        label: contentSize.toUpperCase(),
        props: {...defaultProps, contentSize},
    })),
};
