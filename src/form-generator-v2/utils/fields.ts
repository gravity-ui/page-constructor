import {get, has, keys, toPath} from 'lodash';

import {Theme} from '../../models/common';
import {Content, Fields} from '../types';

type NamePathSegment =
    | {type: 'fixed'; prop: string; index: number}
    | {type: 'placeholder'; prop: string; placeholder: string};

const getStaticPrefixBeforeArrayProp = (templateName: string): string => {
    const firstBracketIndex = templateName.indexOf('[');
    if (firstBracketIndex < 0) {
        return '';
    }

    const beforeFirstBracket = templateName.slice(0, firstBracketIndex);
    const lastDotIndex = beforeFirstBracket.lastIndexOf('.');
    if (lastDotIndex < 0) {
        return '';
    }

    return beforeFirstBracket.slice(0, lastDotIndex);
};

const getSegmentsFromTemplate = (templateName: string): NamePathSegment[] => {
    const re = /(\w+)\[(?:\{\{(\w+)\}\}|(\d+))\]/g;
    const segments: NamePathSegment[] = [];
    let match: RegExpExecArray | null;

    while ((match = re.exec(templateName)) !== null) {
        const prop = match[1] ?? '';
        const placeholder = match[2];
        const fixedIndex = match[3];

        if (placeholder !== undefined) {
            segments.push({type: 'placeholder', prop, placeholder});
        } else if (fixedIndex !== undefined) {
            const index = parseInt(fixedIndex, 10);
            if (!Number.isNaN(index)) {
                segments.push({type: 'fixed', prop, index});
            }
        }
    }

    return segments;
};

export const getArrayPathForNameWithIndexName = (
    templateName: string,
    placeholder: string,
): string | undefined => {
    const staticPrefix = getStaticPrefixBeforeArrayProp(templateName);
    const segments = getSegmentsFromTemplate(templateName);
    const placeholderIdx = segments.findIndex(
        (s) => s.type === 'placeholder' && s.placeholder === placeholder,
    );
    if (placeholderIdx < 0) {
        return undefined;
    }

    for (let i = 0; i < placeholderIdx; i++) {
        const seg = segments[i];
        if (!seg || seg.type !== 'fixed') {
            return undefined;
        }
    }

    const prefixParts: string[] = [];
    for (let i = 0; i < placeholderIdx; i++) {
        const s = segments[i] as {type: 'fixed'; prop: string; index: number};
        prefixParts.push(`${s.prop}[${s.index}]`);
    }

    const at = segments[placeholderIdx] as {type: 'placeholder'; prop: string};
    const dynamicPrefix = prefixParts.join('.');
    const combinedPrefix = [staticPrefix, dynamicPrefix].filter(Boolean).join('.');
    return combinedPrefix ? `${combinedPrefix}.${at.prop}` : at.prop;
};

const getResolvedBrackets = (resolvedName: string): Array<{prop: string; index: number}> =>
    [...resolvedName.matchAll(/(\w+)\[(\d+)\]/g)].map((m) => ({
        prop: m[1] ?? '',
        index: parseInt(m[2] ?? '0', 10),
    }));

export const findNameWithIndexName = (fields: Fields, indexName: string) => {
    const indexNameWithBrackets = `{{${indexName}}}`;
    const stack = [...fields];

    while (stack.length > 0) {
        const current = stack.pop();

        if (current === null) {
            continue;
        }

        if (Array.isArray(current)) {
            stack.push(...current);
            continue;
        }

        if (typeof current !== 'object') {
            continue;
        }

        const name = 'name' in current ? (current as {name?: string}).name : undefined;

        if (name && name.includes(indexNameWithBrackets)) {
            return name;
        }

        stack.push(
            ...Object.values(current).filter(
                (v): v is Fields[number] => v !== null && typeof v === 'object',
            ),
        );
    }

    return undefined;
};

export const getSpliceTarget = (
    nameWithIndexName: string,
    resolvedName: string,
    indexName: string,
):
    | {
          arrayPath: string;
          itemIndex: number;
      }
    | undefined => {
    const staticPrefix = getStaticPrefixBeforeArrayProp(nameWithIndexName);
    const templateSegments = getSegmentsFromTemplate(nameWithIndexName);
    const placeholderIdx = templateSegments.findIndex(
        (s) => s.type === 'placeholder' && s.placeholder === indexName,
    );
    if (placeholderIdx < 0) {
        return undefined;
    }

    const resolved = getResolvedBrackets(resolvedName);
    const at = resolved[placeholderIdx];
    if (!at || Number.isNaN(at.index)) {
        return undefined;
    }

    const prefix: string[] = [];
    for (let i = 0; i < placeholderIdx; i++) {
        const part = resolved[i];
        if (!part) {
            return undefined;
        }
        prefix.push(`${part.prop}[${part.index}]`);
    }

    const dynamicPrefix = prefix.join('.');
    const combinedPrefix = [staticPrefix, dynamicPrefix].filter(Boolean).join('.');
    const arrayPath = combinedPrefix ? `${combinedPrefix}.${at.prop}` : at.prop;

    return {
        arrayPath,
        itemIndex: at.index,
    };
};

export const findAllNames = (fields: Fields) => {
    const names: string[] = [];
    const stack: (Fields | Fields[number])[] = [fields];

    while (stack.length > 0) {
        const current = stack.pop();

        if (Array.isArray(current)) {
            stack.push(...current);
        } else if (current && typeof current === 'object') {
            const name = 'name' in current && current.name;
            if (typeof name === 'string') {
                names.push(name);
            }
            stack.push(...Object.values(current));
        }
    }

    return names;
};

export const getValueByPath = (content: Content, path: string | string[]) => {
    return get(content, path);
};

const isValueNotEmpty = (value?: string | boolean | object | number) => {
    if (value === null) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (typeof value === 'boolean') return true;
    if (typeof value === 'number') return !Number.isNaN(value);
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value as object).length > 0;
    return true;
};

export const sectionHasContentData = (fields: Fields, content: Content) => {
    if (!fields.length) {
        return false;
    }

    for (const field of fields) {
        if (typeof field !== 'object') {
            continue;
        }

        if (field.type === 'section') {
            if (field.index !== undefined) {
                const nameWithIndexName = findNameWithIndexName(field.fields, field.index);
                const arrayPath = nameWithIndexName
                    ? getArrayPathForNameWithIndexName(nameWithIndexName, field.index)
                    : undefined;
                const arr = arrayPath ? getValueByPath(content, arrayPath) : undefined;
                if (Array.isArray(arr) && arr.length > 0) return true;
            } else if (sectionHasContentData(field.fields, content)) {
                return true;
            }
            continue;
        }

        if ('name' in field && field.name) {
            return isValueNotEmpty(getValueByPath(content, field.name));
        }
    }

    return false;
};

export type SectionClearOnUpdate = (
    path: string,
    value: unknown,
    options?: {unset?: boolean; removeArrayItemAt?: number},
) => void;

export type SectionScalarReset =
    | {path: string; mode: 'unset'}
    | {path: string; mode: 'set'; value: unknown};

export const collectSectionClearTargets = (
    fields: unknown[] | undefined | null,
): {arrayPaths: string[]; scalarResets: SectionScalarReset[]} => {
    const arrayPaths = new Set<string>();
    const scalarResets: SectionScalarReset[] = [];

    const walk = (list: unknown[] | undefined | null) => {
        if (!list?.length) {
            return;
        }
        for (const field of list) {
            if (!field || typeof field !== 'object') {
                continue;
            }
            const f = field as Record<string, unknown>;
            const type = f.type;

            if (type === 'section') {
                const groupFields = f.fields;
                const placeholder = f.index;
                if (typeof placeholder === 'string' && Array.isArray(groupFields)) {
                    const templateName = findNameWithIndexName(groupFields, placeholder);
                    if (templateName) {
                        const arrayPath = getArrayPathForNameWithIndexName(
                            templateName,
                            placeholder,
                        );
                        if (arrayPath) {
                            arrayPaths.add(arrayPath);
                        }
                    }
                    walk(groupFields);
                } else {
                    walk(f.fields as unknown[]);
                }
                continue;
            }

            if (typeof f.name === 'string' && f.name.length > 0 && !f.name.includes('{{')) {
                if (type === 'segmentedRadioGroup' && Object.hasOwn(f, 'defaultValue')) {
                    scalarResets.push({path: f.name, mode: 'set', value: f.defaultValue});
                } else {
                    scalarResets.push({path: f.name, mode: 'unset'});
                }
            }
        }
    };

    walk(fields);

    return {
        arrayPaths: [...arrayPaths],
        scalarResets,
    };
};

const getUnsetPaths = (content: Content, names: string[]) => {
    const paths = new Set(
        names.filter((name) => has(content, name)).map((name) => toPath(name).join('.')),
    );
    for (const path of paths) {
        const parts = toPath(path).slice(0, -1);
        if (!parts.length || Array.isArray(get(content, parts.slice(0, -1)))) {
            continue;
        }

        const parent = parts.join('.');
        const children = keys(get(content, parent)).map((key) => `${parent}.${key}`);
        if (children.every((child) => paths.has(child))) {
            children.forEach((child) => paths.delete(child));
            paths.add(parent);
        }
    }
    return [...paths].sort((a, b) => b.localeCompare(a, 'en', {numeric: true}));
};

export const clearSectionFormContent = (
    fields: unknown[] | undefined | null,
    content: Content,
    onUpdate: SectionClearOnUpdate,
) => {
    const {arrayPaths, scalarResets} = collectSectionClearTargets(fields);
    const unsetPaths = scalarResets
        .filter((item) => item.mode === 'unset')
        .map((item) => item.path);

    for (const path of getUnsetPaths(content, [...arrayPaths, ...unsetPaths])) {
        const parts = toPath(path);
        const key = parts.pop();
        if (Array.isArray(get(content, parts))) {
            onUpdate(parts.join('.'), undefined, {removeArrayItemAt: Number(key)});
        } else if (key === Theme.Light && has(content, [...parts, Theme.Dark])) {
            onUpdate(path, {});
        } else {
            onUpdate(path, undefined, {unset: true});
        }
    }
    for (const item of scalarResets) {
        if (item.mode === 'set') {
            onUpdate(item.path, item.value as never);
        }
    }
};
