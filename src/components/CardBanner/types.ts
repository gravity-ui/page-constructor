import type * as React from 'react';

import type {ThemeSupporting} from '../../utils/theme';
import type {ButtonProps} from '../Button/Button';
import type {ImageProps} from '../Image/Image';

export type CardBannerSize = 'xl' | 'l' | 'm' | 's';
export type CardBannerVariant = 'base' | 'contrast' | 'brand' | 'outline' | 'custom';

export interface CardBannerBackgroundProps {
    color: ThemeSupporting<string>;
    textColor?: ThemeSupporting<string>;
}

interface CardBannerBaseProps {
    title: string;
    description?: string;
    size?: CardBannerSize;
    image?: ThemeSupporting<ImageProps & {src: string}>;
    imageBorder?: boolean;
    buttons?: readonly [] | readonly [ButtonProps] | readonly [ButtonProps, ButtonProps];
    className?: string;
    style?: React.CSSProperties;
    qa?: string;
}

export type CardBannerProps = CardBannerBaseProps &
    (
        | {variant?: Exclude<CardBannerVariant, 'custom'>; background?: never}
        | {variant: 'custom'; background: CardBannerBackgroundProps}
    );
