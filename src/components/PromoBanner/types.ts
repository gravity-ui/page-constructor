import type * as React from 'react';

import type {ImageProps} from '../../models';
import type {ThemeSupporting} from '../../utils';
import type {ButtonProps} from '../Button/Button';

export type PromoBannerSize = 'l' | 'm';
export type PromoBannerContentSize = 'xl' | 'l' | 'm' | 's';
export type PromoBannerVariant = 'base' | 'contrast' | 'brand' | 'outline' | 'custom';

export interface PromoBannerImageProps {
    src: ThemeSupporting<ImageProps & {hide?: never}>;
    position?: 'default' | 'reverse';
    hasPadding?: boolean;
    hasRadius?: boolean;
}

export interface PromoBannerBackgroundProps {
    color: ThemeSupporting<string>;
    textColor?: ThemeSupporting<string>;
}

interface PromoBannerBaseProps {
    title: string;
    description?: string;
    contentSize?: PromoBannerContentSize;
    buttons?: readonly [] | readonly [ButtonProps] | readonly [ButtonProps, ButtonProps];
    style?: React.CSSProperties;
    className?: string;
    qa?: string;
}

export type PromoBannerProps = PromoBannerBaseProps &
    ({size?: PromoBannerSize; image: PromoBannerImageProps} | {size: 'm'; image: false}) &
    (
        | {variant?: Exclude<PromoBannerVariant, 'custom'>; background?: never}
        | {variant: 'custom'; background: PromoBannerBackgroundProps}
    );
