import * as React from 'react';

import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import InputBanner from '../InputBanner';
import type {InputBannerBackground, InputBannerProps} from '../types';

import data from './data.json';

export const contentSizes = ['xl', 'l', 'm', 's'] as const;
export const darkBackgroundColor = '#262626';
export const monochromeBackground: InputBannerBackground = {
    light: '#eff2f8',
    dark: darkBackgroundColor,
};
export const contrastButton = {text: data.default.submitText, theme: 'normal-contrast'} as const;

export const defaultProps = {
    title: data.default.title,
    description: `${data.default.descriptionStart}[${data.default.descriptionLink}](https://example.com)${data.default.descriptionEnd}`,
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

const formatTitle = (title: InputBannerProps['title']) =>
    typeof title === 'string'
        ? yfmTransformInline(title)
        : {...title, text: yfmTransformInline(title.text)};

export const BannerExample = (args: InputBannerProps) => {
    const {title, description, successContent} = args;
    const content = {
        title: formatTitle(title),
        description: description ? yfmTransform(description) : undefined,
    };

    if (successContent) {
        return (
            <InputBanner
                {...args}
                {...content}
                successContent={{
                    ...successContent,
                    title: formatTitle(successContent.title),
                    description: successContent.description
                        ? yfmTransform(successContent.description)
                        : undefined,
                }}
            />
        );
    }

    return <InputBanner {...args} {...content} />;
};
