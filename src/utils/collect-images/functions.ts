import {checkWebP, isCompressible} from '../imageCompress';

import {IMAGE_URL_PATTERN} from './constants';

export interface PreloadImage {
    src: string;
    mobile?: string;
    tablet?: string;
    mobileMaxWidth?: number;
    tabletMaxWidth?: number;
}

interface ImagePathConfig {
    path: string;
    blockType?: string;
    disableCompress?: boolean;
    sources?: {desktop: string; tablet?: string; mobile?: string};
    mobileMaxWidth?: number;
    tabletMaxWidth?: number;
    independentSources?: boolean;
}

export type ImagePath = string | ImagePathConfig;

export function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function imageUrl(value: unknown): string | undefined {
    const url = isObject(value) ? value.src : value;
    if (typeof url !== 'string') {
        return undefined;
    }

    const href = url.trim();
    if (/\.(?:mp4|webm|mov|m4v|ogv|m3u8)(?:[?#]|$)/i.test(href)) {
        return undefined;
    }
    if (/^[^/?#]*:/.test(href) && !/^https?:\/\//i.test(href)) {
        return undefined;
    }
    // Icon names and background colors can also be strings.
    return IMAGE_URL_PATTERN.test(href) ? href : undefined;
}

export function compilePath(path: ImagePath) {
    const rule: ImagePathConfig = typeof path === 'string' ? {path} : path;
    const keys = rule.path.replace(/\[\]/g, '.[]').split('.');
    return {...rule, keys};
}

export type Rule = ReturnType<typeof compilePath>;

function readSource(input: unknown, path?: string) {
    if (!path) {
        return undefined;
    }
    let value = input;
    for (const key of path.split('.')) {
        if (!isObject(value) || !Object.prototype.hasOwnProperty.call(value, key)) {
            return undefined;
        }
        value = value[key];
    }
    return imageUrl(value);
}

export function resolveImage(
    value: unknown,
    rule: Rule,
    disabled: boolean,
): PreloadImage | undefined {
    const props: Record<string, unknown> = isObject(value) ? value : {src: value};
    const {sources, mobileMaxWidth, tabletMaxWidth, independentSources} = rule;
    const desktop = sources
        ? readSource(props, sources.desktop)
        : imageUrl(props.src ?? props.desktop);

    if (!desktop) {
        return undefined;
    }

    const compress = !disabled && !rule.disableCompress;
    const resolve = (url: string) => {
        const useWebp = compress && isCompressible(independentSources ? url : desktop);
        return useWebp ? checkWebP(url) : url;
    };

    const mobile = sources ? readSource(props, sources.mobile) : imageUrl(props.mobile);
    const tablet = sources ? readSource(props, sources.tablet) : imageUrl(props.tablet);

    return {
        src: resolve(desktop),
        mobile: mobile && resolve(mobile),
        tablet: tablet && resolve(tablet),
        mobileMaxWidth: mobile ? mobileMaxWidth : undefined,
        tabletMaxWidth: tablet ? tabletMaxWidth : undefined,
    };
}

// A block rule wins over a general one. Otherwise prefer the longer path, then the last rule.
export function hasPriority(rule: Rule, previous: Rule) {
    if (Boolean(rule.blockType) !== Boolean(previous.blockType)) {
        return Boolean(rule.blockType);
    }

    return rule.keys.length >= previous.keys.length;
}
