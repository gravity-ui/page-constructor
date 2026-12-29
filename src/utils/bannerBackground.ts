export type BannerBackgroundPreset = 'base' | 'contrast' | 'brand' | 'outline';

export const isBannerBackgroundPreset = (
    background: unknown,
): background is BannerBackgroundPreset =>
    background === 'base' ||
    background === 'contrast' ||
    background === 'brand' ||
    background === 'outline';
