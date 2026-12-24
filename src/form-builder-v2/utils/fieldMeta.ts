import {
    ChartColumn,
    ChevronsExpandVertical,
    CircleInfo,
    Crop,
    Cubes3,
    Droplet,
    FontCursor,
    ListCheck,
    LogoMarkdown,
    Minus,
    TextAlignLeft,
    ToggleOn,
} from '@gravity-ui/icons';
import type {IconData} from '@gravity-ui/uikit';

import type {BuilderFieldType} from '../types';

export const TYPE_LABELS: Record<BuilderFieldType, string> = {
    textInput: 'Text input',
    textListInput: 'Text list',
    textArea: 'Text area',
    markdownEditor: 'Markdown editor',
    select: 'Select',
    aspectRatio: 'Aspect ratio',
    gravityIcon: 'Gravity icon',
    segmentedRadioGroup: 'Segmented radio',
    switch: 'Switch',
    colorInput: 'Color input',
    text: 'Static text',
    divider: 'Divider',
    section: 'Section',
};

export const PALETTE_LABELS: Record<BuilderFieldType, string> = {
    textInput: 'Text',
    textListInput: 'Text list',
    textArea: 'Text area',
    markdownEditor: 'Markdown',
    select: 'Select',
    aspectRatio: 'Ratio',
    gravityIcon: 'Gravity icon',
    segmentedRadioGroup: 'Radio',
    switch: 'Switch',
    colorInput: 'Color',
    text: 'Hint',
    divider: 'Divider',
    section: 'Section',
};

export const TYPE_ICONS: Record<BuilderFieldType, IconData> = {
    textInput: FontCursor,
    textListInput: ListCheck,
    textArea: TextAlignLeft,
    markdownEditor: LogoMarkdown,
    select: ChevronsExpandVertical,
    aspectRatio: Crop,
    gravityIcon: ChartColumn,
    segmentedRadioGroup: ListCheck,
    switch: ToggleOn,
    colorInput: Droplet,
    text: CircleInfo,
    divider: Minus,
    section: Cubes3,
};

export const FIELD_TYPES: BuilderFieldType[] = [
    'textInput',
    'textListInput',
    'textArea',
    'markdownEditor',
    'select',
    'aspectRatio',
    'gravityIcon',
    'segmentedRadioGroup',
    'switch',
    'colorInput',
    'text',
    'divider',
    'section',
];
