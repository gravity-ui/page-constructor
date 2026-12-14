import type * as React from 'react';

import type {ContentTheme, ImageProps} from '../../models';
import type {ThemeSupporting} from '../../utils';
import type {ButtonProps} from '../Button/Button';

export type PromoBannerContentSize = 'xl' | 'l' | 'm' | 's';
export type PromoBannerBackgroundPreset = 'base' | 'contrast' | 'brand' | 'outline';

export interface PromoBannerImageProps {
    src: ThemeSupporting<ImageProps & {hide?: never}>;
    hasPadding?: boolean;
    hasRadius?: boolean;
}

export type PromoBannerBackground = ThemeSupporting<PromoBannerBackgroundPreset | string>;

interface PromoBannerCommonProps {
    title: string;
    description?: string;
    contentSize?: PromoBannerContentSize;
    theme?: ContentTheme;
    background?: PromoBannerBackground;
    buttons?: readonly [] | readonly [ButtonProps] | readonly [ButtonProps, ButtonProps];
    style?: React.CSSProperties;
    className?: string;
    qa?: string;
}

export type PromoBannerLProps = PromoBannerCommonProps & {
    image: PromoBannerImageProps;
    position?: 'default' | 'reverse';
};

export type PromoBannerMProps = PromoBannerCommonProps & {image: PromoBannerImageProps | false};
