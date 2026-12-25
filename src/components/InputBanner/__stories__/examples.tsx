import * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models/common';
import {getThemedValue} from '../../../utils';
import InputBanner from '../InputBanner';
import type {InputBannerProps, InputBannerState} from '../types';

import data from './data.json';

export const contentSizes = ['xl', 'l', 'm', 's'] as const;
const lightBackgroundColor = '#e7ebf4';
export const darkBackgroundColor = '#262626';
export const monochromeButton = {text: data.default.submitText, theme: 'monochrome'} as const;

export const defaultProps = {
    content: {
        title: data.default.title,
        description: `${data.default.descriptionStart}[${data.default.descriptionLink}](https://example.com)${data.default.descriptionEnd}`,
    },
    contentSize: 'l',
    theme: 'default',
    background: 'base',
    input: {
        placeholder: data.default.placeholder,
        type: 'email',
        controlProps: {'aria-label': 'Email'},
    },
    button: {text: data.default.submitText, theme: 'action'},
    checkbox: {
        content: (
            <React.Fragment>
                {data.default.consentStart}
                <a href="https://example.com/privacy">{data.default.consentLink}</a>.
            </React.Fragment>
        ),
        controlProps: {required: true},
    },
    successContent: {
        title: data.default.successTitle,
        description: data.default.successDescription,
        button: {text: data.default.successButtonText, theme: 'action'},
    },
} satisfies InputBannerProps;

const formatContent = <T extends InputBannerProps['content']>(content: T) => ({
    ...content,
    title:
        typeof content.title === 'string'
            ? yfmTransformInline(content.title)
            : {...content.title, text: yfmTransformInline(content.title.text)},
    description: content.description ? yfmTransform(content.description) : undefined,
});

export const BannerExample = (args: InputBannerProps) => {
    const [state, setState] = React.useState<InputBannerState>('default');
    const pageTheme = useTheme();
    const {content, successContent, background = 'base', theme = 'default'} = args;
    const hasDarkOutline =
        (theme === 'default' ? pageTheme : theme) === PageTheme.Dark &&
        getThemedValue(background, PageTheme.Dark) === 'outline';
    const hasDarkBase =
        theme === 'default' &&
        pageTheme === PageTheme.Dark &&
        getThemedValue(background, pageTheme) === 'base';
    const style = {
        '--pc-color-base-neutral': hasDarkBase ? darkBackgroundColor : lightBackgroundColor,
        ...args.style,
    };
    const props = {...args, content: formatContent(content), style};

    const example = successContent ? (
        <InputBanner
            {...props}
            state={args.state ?? state}
            onSubmit={args.onSubmit ?? (() => setState('success'))}
            successContent={{
                ...formatContent(successContent),
                button: successContent.button && {
                    ...successContent.button,
                    ...(background === 'brand' && {theme: args.button.theme}),
                    onClick: successContent.button.onClick ?? (() => setState('default')),
                },
            }}
        />
    ) : (
        <InputBanner {...props} />
    );

    return hasDarkOutline ? (
        <ThemeProvider theme={PageTheme.Dark} scoped>
            <div style={{backgroundColor: 'var(--g-color-base-background)'}}>{example}</div>
        </ThemeProvider>
    ) : (
        example
    );
};
