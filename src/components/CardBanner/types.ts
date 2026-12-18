import type * as React from 'react';

import type {ContentSize, ContentTheme, ImageProps} from '../../models';
import type {ThemeSupporting} from '../../utils/theme';
import type {ButtonProps} from '../Button/Button';

export type CardBannerBackgroundPreset = 'base' | 'contrast' | 'brand' | 'outline';
export type CardBannerBackground = ThemeSupporting<CardBannerBackgroundPreset | string>;

export interface CardBannerImageProps {
    src: ThemeSupporting<ImageProps & {hide?: never}>;
    hasPadding?: boolean;
    hasRadius?: boolean;
}

export interface CardBannerProps {
    title: string;
    description?: string;
    contentSize?: ContentSize;
    theme?: ContentTheme;
    image?: CardBannerImageProps | false;
    background?: CardBannerBackground;
    buttons?: readonly [] | readonly [ButtonProps] | readonly [ButtonProps, ButtonProps];
    className?: string;
    style?: React.CSSProperties;
    qa?: string;
}
