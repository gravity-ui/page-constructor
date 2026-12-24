export enum AvailableForCompressExtension {
    PNG = 'png',
    JPG = 'jpg',
    JPEG = 'jpeg',
}

export const isCompressible = (fileName: string) =>
    Object.values(AvailableForCompressExtension).some((ext) =>
        fileName.toLowerCase().endsWith(`.${ext}`),
    );

export const checkWebP = (src: string) => (src.endsWith('.webp') ? src : src + '.webp');
