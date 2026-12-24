import type {Fields, When} from '../../form-generator-v2/types';
import {
    analyticsSections,
    borderOptions,
    buttonIconFields,
    buttonStyleOptions,
    conditionalFields,
    controlPositionOptions,
    targetOptions,
    textSizeOptions,
    themeOptions,
    titleFields,
    whenAbsent,
    whenControlsUnavailable,
    whenPresent,
} from '../formUtils';

const controlsUnavailable = whenControlsUnavailable();
const arrowUnavailable: When = [
    {field: 'links[{{linkIndex}}].theme', operator: '!==', value: 'normal'},
];

const devices = [
    {value: 'desktop', title: 'Desktop'},
    {value: 'tablet', title: 'Tablet'},
    {value: 'mobile', title: 'Mobile'},
];

const listIconFields = (path: string, title: string): Fields => {
    const urlWhen: When = [
        ...whenPresent(`${path}.length`),
        {operator: '&&'},
        ...whenAbsent(`${path}.join`),
        {operator: '||'},
        ...whenAbsent(path),
    ];
    const objectWhen: When = [
        ...whenAbsent(`${path}.length`),
        {operator: '&&'},
        ...whenPresent(path),
    ];

    const deviceWhen = devices.flatMap(
        ({value}, index): When =>
            index
                ? [{operator: '||'}, ...whenPresent(`${path}.${value}`)]
                : whenPresent(`${path}.${value}`),
    );
    const singleSourceWhen = devices.flatMap(
        ({value}, index): When =>
            index
                ? [{operator: '&&'}, ...whenAbsent(`${path}.${value}`)]
                : whenAbsent(`${path}.${value}`),
    );

    const objectFields: Fields = [
        conditionalFields(
            [...singleSourceWhen, {operator: '||'}, ...whenPresent(`${path}.src`)],
            [{type: 'textInput', title, name: `${path}.src`, placeholder: 'https://'}],
        ),
        conditionalFields(
            deviceWhen,
            devices.map(({value, title: deviceTitle}) => ({
                type: 'textInput',
                title: deviceTitle,
                name: `${path}.${value}`,
                placeholder: 'https://',
            })),
        ),
    ];

    return [
        conditionalFields(urlWhen, [
            {type: 'textInput', title, name: path, placeholder: 'https://'},
        ]),
        conditionalFields(objectWhen, objectFields),
    ];
};

const listIconPath = 'list[{{itemIndex}}].icon';

export const form = [
    {
        type: 'section',
        title: 'Layout settings',
        opened: true,
        fields: [
            {
                type: 'select',
                title: 'Border',
                name: 'border',
                placeholder: 'Shadow',
                options: borderOptions,
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Control position',
                name: 'controlPosition',
                defaultValue: 'content',
                disabledWhen: controlsUnavailable,
                options: controlPositionOptions,
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Direction',
                name: 'direction',
                defaultValue: 'direct',
                options: [
                    {value: 'direct', content: 'Direct'},
                    {value: 'reverse', content: 'Reverse'},
                ],
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Margins',
                name: 'margins',
                unsetOnClear: true,
                options: [
                    {value: '', content: 'None'},
                    {value: 's', content: 'S'},
                    {value: 'm', content: 'M'},
                ],
            },
            {
                type: 'text',
                level: 'info',
                text: 'The option will become active when buttons or links are added',
                when: controlsUnavailable,
            },
        ],
    },
    {
        type: 'section',
        title: 'Text',
        opened: true,
        fields: [
            ...titleFields('title'),
            {type: 'textArea', title: 'Description', name: 'text', placeholder: 'Text'},
            {
                type: 'textArea',
                title: 'Additional info',
                name: 'additionalInfo',
                placeholder: 'Text',
            },
            {
                type: 'select',
                title: 'Size text',
                name: 'size',
                placeholder: 'S',
                options: textSizeOptions,
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Theme',
                name: 'theme',
                defaultValue: 'default',
                options: themeOptions,
            },
            {type: 'text', level: 'info', text: 'Default adapts to the site theme: light or dark.'},
        ],
    },
    {
        type: 'section',
        title: 'Content list',
        index: 'itemIndex',
        withAddButton: true,
        itemTitle: 'Item {{itemIndex}}',
        itemView: 'card',
        fields: [
            {
                type: 'textInput',
                title: 'Title',
                name: 'list[{{itemIndex}}].title',
                placeholder: 'Text',
            },
            {
                type: 'textArea',
                title: 'Description',
                name: 'list[{{itemIndex}}].text',
                placeholder: 'Text',
            },
            conditionalFields(
                [
                    ...whenAbsent(`${listIconPath}.light`),
                    {operator: '&&'},
                    ...whenAbsent(`${listIconPath}.dark`),
                ],
                listIconFields(listIconPath, 'URL icon'),
            ),
            conditionalFields(
                [
                    ...whenPresent(`${listIconPath}.light`),
                    {operator: '||'},
                    ...whenPresent(`${listIconPath}.dark`),
                ],
                [
                    ...listIconFields(`${listIconPath}.light`, 'URL icon (Light)'),
                    ...listIconFields(`${listIconPath}.dark`, 'URL icon (Dark)'),
                ],
            ),
        ],
    },
    {
        type: 'section',
        title: 'Buttons',
        index: 'buttonIndex',
        withAddButton: true,
        itemTitle: 'Button {{buttonIndex}}',
        itemView: 'card',
        fields: [
            {
                type: 'section',
                title: 'Main settings',
                opened: true,
                fields: [
                    {
                        type: 'textInput',
                        title: 'Text',
                        name: 'buttons[{{buttonIndex}}].text',
                        placeholder: 'Learn more',
                    },
                    {
                        type: 'textInput',
                        title: 'URL',
                        name: 'buttons[{{buttonIndex}}].url',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'URL title',
                        name: 'buttons[{{buttonIndex}}].urlTitle',
                        placeholder: 'Text',
                    },
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'buttons[{{buttonIndex}}].theme',
                        placeholder: 'Normal',
                        options: buttonStyleOptions,
                    },
                    ...buttonIconFields('buttons[{{buttonIndex}}]', 'svg'),
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'buttons[{{buttonIndex}}].target',
                        unsetOnClear: true,
                        options: targetOptions.notSelected,
                    },
                ],
            },
            ...analyticsSections('buttons[{{buttonIndex}}].analyticsEvents', true),
        ],
    },
    {
        type: 'section',
        title: 'Link',
        index: 'linkIndex',
        withAddButton: true,
        itemTitle: 'Link {{linkIndex}}',
        itemView: 'card',
        fields: [
            {
                type: 'section',
                title: 'Main settings',
                opened: true,
                fields: [
                    {
                        type: 'textInput',
                        title: 'Text',
                        name: 'links[{{linkIndex}}].text',
                        placeholder: 'Learn more',
                    },
                    {
                        type: 'textInput',
                        title: 'URL',
                        name: 'links[{{linkIndex}}].url',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'URL title',
                        name: 'links[{{linkIndex}}].urlTitle',
                        placeholder: 'Text',
                    },
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'links[{{linkIndex}}].theme',
                        unsetOnClear: true,
                        options: [
                            {value: '', content: 'Default'},
                            {value: 'normal', content: 'Normal'},
                            {value: 'file-link', content: 'Underline'},
                            {value: 'back', content: 'Back'},
                            {value: 'underline', content: 'Underline (legacy)'},
                        ],
                    },
                    {
                        type: 'switch',
                        title: 'Arrow',
                        name: 'links[{{linkIndex}}].arrow',
                        disabledWhen: arrowUnavailable,
                    },
                    {
                        type: 'text',
                        level: 'info',
                        text: 'Arrow is shown only for the Normal style.',
                        when: arrowUnavailable,
                    },
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'links[{{linkIndex}}].target',
                        unsetOnClear: true,
                        options: targetOptions.notSelected,
                    },
                ],
            },
            ...analyticsSections('links[{{linkIndex}}].analyticsEvents', true),
        ],
    },
    {
        type: 'section',
        title: 'Card link',
        fields: [
            {type: 'textInput', title: 'URL', name: 'url', placeholder: 'https://'},
            {type: 'textInput', title: 'URL title', name: 'urlTitle', placeholder: 'Text'},
            {
                type: 'select',
                title: 'Target',
                name: 'target',
                unsetOnClear: true,
                options: targetOptions.notSelected,
            },
            ...analyticsSections('analyticsEvents', true).map((field) =>
                field.type === 'section' && field.index === undefined
                    ? {...field, opened: true}
                    : field,
            ),
        ],
    },
    {
        type: 'section',
        title: 'Image',
        opened: true,
        fields: [
            ...(['light', 'dark'] as const).flatMap(
                (theme): Fields => [
                    {type: 'text', text: theme === 'light' ? 'Light theme' : 'Dark theme'},
                    {
                        type: 'textInput',
                        title: 'Image',
                        name: `image.${theme}.src`,
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'Alt',
                        name: `image.${theme}.alt`,
                        placeholder: 'Text',
                    },
                ],
            ),
            {
                type: 'switch',
                title: 'Image radius',
                name: 'enableImageBorderRadius',
                disabledWhen: whenPresent('margins'),
            },
        ],
    },
    {
        type: 'section',
        title: 'Background',
        opened: true,
        fields: [{type: 'colorInput', title: 'Color HEX', name: 'backgroundColor'}],
    },
] satisfies Fields;

export const defaultValue = {
    title: 'Image Card',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
};
