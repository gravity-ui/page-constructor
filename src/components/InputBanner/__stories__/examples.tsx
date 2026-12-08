import * as React from 'react';

import type {InputBannerBackgroundProps, InputBannerProps} from '../types';

import data from './data.json';

export const defaultProps = {
    title: data.default.title,
    description: `${data.default.descriptionStart}<a href="https://example.com">${data.default.descriptionLink}</a>${data.default.descriptionEnd}`,
    input: {
        placeholder: data.default.placeholder,
        type: 'email',
        controlProps: {'aria-label': 'Email'},
    },
    button: {text: data.default.submitText},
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
        button: {text: data.default.successButtonText},
    },
} satisfies InputBannerProps;

export const brandStyle = {
    '--g-color-base-brand': '#2a9fff',
    '--g-color-text-brand-contrast': '#fff',
} as React.CSSProperties;

export const customBackground: InputBannerBackgroundProps = {
    color: {light: '#e9b8ff', dark: '#382345'},
    textColor: {light: '#23052c', dark: '#fff'},
};
