import type * as React from 'react';

import type {PromoBannerBackgroundPreset} from './types';

export const isBackgroundPreset = (
    background: unknown,
): background is PromoBannerBackgroundPreset =>
    background === 'base' ||
    background === 'contrast' ||
    background === 'brand' ||
    background === 'outline';

export const getBackgroundStyle = (background: string): React.CSSProperties | undefined => {
    if (isBackgroundPreset(background)) {
        return undefined;
    }

    return {backgroundColor: background};
};
