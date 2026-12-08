import type * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';

import {ThemeContext} from '../../../context/theme';
import {Theme} from '../../../models/common';
import InputBanner from '../InputBanner';
import {brandStyle, customBackground, defaultProps} from '../__stories__/examples';

export const Default = () => <InputBanner {...defaultProps} />;
export const LongButton = () => (
    <InputBanner {...defaultProps} button={{text: 'Отправить повторно'}} />
);
export const Success = () => <InputBanner {...defaultProps} state="success" />;

const DarkWrapper = ({children}: {children: React.ReactNode}) => (
    <ThemeProvider theme="dark" scoped>
        <ThemeContext.Provider value={{theme: Theme.Dark}}>{children}</ThemeContext.Provider>
    </ThemeProvider>
);

export const DarkTheme = () => (
    <DarkWrapper>
        <InputBanner {...defaultProps} />
    </DarkWrapper>
);
export const DarkSuccess = () => (
    <DarkWrapper>
        <InputBanner {...defaultProps} state="success" />
    </DarkWrapper>
);

export const Contrast = () => <InputBanner {...defaultProps} variant="contrast" />;
export const Brand = () => <InputBanner {...defaultProps} style={brandStyle} variant="brand" />;
export const Outline = () => <InputBanner {...defaultProps} variant="outline" />;
export const Custom = () => (
    <InputBanner {...defaultProps} variant="custom" background={customBackground} />
);

export const ContentSizes = () => (
    <div>
        {(['xl', 'l', 'm', 's'] as const).map((contentSize) => (
            <section key={contentSize}>
                <h3>{contentSize.toUpperCase()}</h3>
                <InputBanner {...defaultProps} contentSize={contentSize} />
            </section>
        ))}
    </div>
);
