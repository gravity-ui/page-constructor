import {defaultImagesPaths} from './constants';
import {
    ImagePath,
    PreloadImage,
    Rule,
    compilePath,
    hasPriority,
    isObject,
    resolveImage,
} from './functions';

export type {ImagePath, PreloadImage} from './functions';

export interface PreloadImagesConfig {
    limit: number;
    theme?: 'light' | 'dark';
    disableCompress?: boolean;
    customPaths?: readonly ImagePath[];
}

export type CollectImagesOptions = PreloadImagesConfig;

export function collectImages(content: unknown, options: CollectImagesOptions): PreloadImage[] {
    const {limit, customPaths = [], theme = 'light'} = options;
    if (!Number.isInteger(limit) || limit <= 0) {
        return [];
    }

    const rules = new Map<string, Rule[]>();
    for (const path of [...defaultImagesPaths, ...customPaths]) {
        const rule = compilePath(path);
        const last = rule.keys[rule.keys.length - 1];
        rules.set(last, [...(rules.get(last) ?? []), rule]);
    }

    const images: PreloadImage[] = [];
    const seen = new Set<string>();
    const ancestors = new WeakSet<object>();
    const keys: string[] = [];
    const parents: Record<string, unknown>[] = [];

    function matchRule() {
        let match: Rule | undefined;
        for (const rule of rules.get(keys[keys.length - 1]) ?? []) {
            const start = keys.length - rule.keys.length;
            if (start < 0 || (rule.blockType && parents[start].type !== rule.blockType)) {
                continue;
            }
            if (match && !hasPriority(rule, match)) {
                continue;
            }
            if (rule.keys.every((key, index) => keys[start + index] === key)) {
                match = rule;
            }
        }

        return match;
    }

    function collect(value: unknown, rule: Rule, disabled: boolean) {
        if (isObject(value)) {
            if (value.hide === true || value.loading === 'lazy' || value.fetchPriority === 'low') {
                return true;
            }
        }

        const image = resolveImage(value, rule, disabled);

        if (!image) {
            return false;
        }

        if (!seen.has(image.src)) {
            seen.add(image.src);
            images.push(image);
        }

        return true;
    }

    function walk(input: unknown, disabled: boolean, inherited?: Rule) {
        const rule = matchRule() ?? inherited;
        const value = isObject(input) && 'light' in input ? (input[theme] ?? input.light) : input;
        const skipCompression = disabled || (isObject(value) && value.disableCompress === true);

        if (rule && !Array.isArray(value) && collect(value, rule, skipCompression)) {
            return;
        }

        if (!isObject(value) || ancestors.has(value)) {
            return;
        }

        // Only guard the current branch so YAML aliases can match under different paths.
        ancestors.add(value);
        parents.push(value);
        const array = Array.isArray(value);
        for (const key of Object.keys(value)) {
            if (images.length >= limit) {
                break;
            }
            if (key !== 'icon') {
                keys.push(array ? '[]' : key);
                walk(value[key], skipCompression, array ? rule : undefined);
                keys.pop();
            }
        }

        parents.pop();
        ancestors.delete(value);
    }

    walk(content, Boolean(options.disableCompress));

    return images;
}
