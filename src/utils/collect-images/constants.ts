export const IMAGE_URL_PATTERN =
    /^(?:https?:\/\/|\/|\.\.?\/)|\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#]|$)/i;

export const defaultImagesPaths = [
    'image',
    'images',
    'background',
    'background.image',
    'background.url',
    'backgroundImage',
    'media.image',
    'logo',
    {path: 'previewImg', disableCompress: true},
    {path: 'poster', disableCompress: true},
] as const;
