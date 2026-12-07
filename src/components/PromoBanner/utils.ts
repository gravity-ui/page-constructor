import {TextTheme, Theme} from '../../models';
import type {ButtonProps} from '../Button/Button';

import type {PromoBannerVariant} from './types';

export const getDefaultButtonTheme = (isDark: boolean, index: number): ButtonProps['theme'] => {
    if (isDark) {
        return index === 0 ? 'normal-contrast' : 'outlined-contrast';
    }

    return index === 0 ? 'action' : 'outlined';
};

export const getContentTheme = (
    variant: PromoBannerVariant,
    theme: Theme,
): TextTheme | undefined => {
    if (variant === 'brand') {
        return undefined;
    }

    if (variant === 'contrast') {
        return theme === Theme.Dark ? 'light' : 'dark';
    }

    return theme;
};
