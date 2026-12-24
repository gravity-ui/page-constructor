import type {Fields} from '../../form-generator-v2/types';
import {
    gravityIconColorOptions,
    gravityIconOptions,
} from '../../form-generator-v2/utils/gravityIconOptions';
import {
    analyticsSections,
    borderOptions,
    buttonIconFields,
    buttonStyleOptions,
    conditionalFields,
    controlPositionOptions,
    targetOptions,
    textSizeOptions,
    titleFields,
    whenAbsent,
    whenControlsUnavailable,
    whenPresent,
} from '../formUtils';

const listGravityIconFields = (path: string): Fields => [
    {
        type: 'section',
        title: 'Gravity icon',
        opened: true,
        when: [
            {field: path, operator: '==='},
            {operator: '||'},
            {field: path + '.name', operator: '!=='},
        ],
        fields: [
            {type: 'select', title: 'Name', name: path + '.name', options: gravityIconOptions},
            {
                type: 'segmentedRadioGroup',
                title: 'Color',
                name: path + '.color',
                options: gravityIconColorOptions,
                when: whenPresent(path + '.name'),
            },
        ],
    },
    {
        type: 'section',
        title: 'Gravity icon',
        when: [
            {field: path, operator: '!=='},
            {operator: '&&'},
            {field: path + '.name', operator: '==='},
            {operator: '&&'},
            {field: path + '.light', operator: '==='},
        ],
        fields: [{type: 'select', title: 'Name', name: path, options: gravityIconOptions}],
    },
    {
        type: 'section',
        title: 'Theme Gravity icons',
        when: whenPresent(path + '.light'),
        fields: [
            {type: 'text', text: 'Light theme'},
            {
                type: 'select',
                title: 'Name',
                name: path + '.light',
                options: gravityIconOptions,
                when: whenAbsent(path + '.light.name'),
            },
            {
                type: 'select',
                title: 'Name',
                name: path + '.light.name',
                options: gravityIconOptions,
                when: whenPresent(path + '.light.name'),
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Color',
                name: path + '.light.color',
                options: gravityIconColorOptions,
                when: whenPresent(path + '.light.name'),
            },
            {type: 'text', text: 'Dark theme'},
            {
                type: 'select',
                title: 'Name',
                name: path + '.dark',
                options: gravityIconOptions,
                when: whenAbsent(path + '.dark.name'),
            },
            {
                type: 'select',
                title: 'Name',
                name: path + '.dark.name',
                options: gravityIconOptions,
                when: whenPresent(path + '.dark.name'),
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Color',
                name: path + '.dark.color',
                options: gravityIconColorOptions,
                when: whenPresent(path + '.dark.name'),
            },
        ],
    },
];

const iconUrlFields = (path: string): Fields => [
    conditionalFields(whenPresent(`${path}.length`), [
        {type: 'textInput', title: 'URL icon', name: path, placeholder: 'https://'},
    ]),
    conditionalFields(whenAbsent(`${path}.length`), [
        {type: 'textInput', title: 'URL icon', name: `${path}.src`, placeholder: 'https://'},
    ]),
];

const noControls = whenControlsUnavailable();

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
                disabledWhen: noControls,
                options: controlPositionOptions,
            },
            {
                type: 'text',
                level: 'info',
                text: 'The option will become active when buttons or links are added',
                when: noControls,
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
            conditionalFields(whenAbsent('list[{{itemIndex}}].gravityIcon'), [
                {
                    type: 'textInput',
                    title: 'URL icon',
                    name: 'list[{{itemIndex}}].icon',
                    placeholder: 'https://',
                },
            ]),
            conditionalFields(
                whenPresent('list[{{itemIndex}}].gravityIcon'),
                listGravityIconFields('list[{{itemIndex}}].gravityIcon'),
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
                    {type: 'textInput', title: 'Text', name: 'buttons[{{buttonIndex}}].text'},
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
                    },
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'buttons[{{buttonIndex}}].theme',
                        placeholder: 'Normal',
                        options: buttonStyleOptions,
                    },
                    ...buttonIconFields('buttons[{{buttonIndex}}]', 'data'),
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'buttons[{{buttonIndex}}].target',
                        unsetOnClear: true,
                        options: targetOptions.none,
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
                    {type: 'textInput', title: 'Text', name: 'links[{{linkIndex}}].text'},
                    {
                        type: 'textInput',
                        title: 'URL',
                        name: 'links[{{linkIndex}}].url',
                        placeholder: 'https://',
                    },
                    {type: 'textInput', title: 'URL title', name: 'links[{{linkIndex}}].urlTitle'},
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'links[{{linkIndex}}].theme',
                        placeholder: 'Underline',
                        options: [
                            {value: 'file-link', content: 'Underline'},
                            {value: 'normal', content: 'Normal'},
                            {value: 'back', content: 'Back'},
                            {value: 'underline', content: 'Underline (legacy)'},
                        ],
                    },
                    {
                        type: 'switch',
                        title: 'Arrow',
                        name: 'links[{{linkIndex}}].arrow',
                        disabledWhen: [
                            {field: 'links[{{linkIndex}}].theme', operator: '!==', value: 'normal'},
                        ],
                    },
                    {
                        type: 'text',
                        level: 'info',
                        text: 'Arrow is shown only for the Normal style.',
                        when: [
                            {field: 'links[{{linkIndex}}].theme', operator: '!==', value: 'normal'},
                        ],
                    },
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'links[{{linkIndex}}].target',
                        unsetOnClear: true,
                        options: targetOptions.none,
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
            {type: 'textInput', title: 'URL title', name: 'urlTitle'},
            {
                type: 'select',
                title: 'Target',
                name: 'target',
                unsetOnClear: true,
                options: targetOptions.none,
            },
            ...analyticsSections('analyticsEvents', true),
        ],
    },
    {
        type: 'section',
        title: 'Icon',
        opened: true,
        fields: [
            {type: 'gravityIcon', name: 'gravityIcon'},
            conditionalFields(
                [
                    ...whenAbsent('gravityIcon'),
                    {operator: '||'},
                    {field: 'gravityIcon', operator: '===', value: ''},
                ],
                [
                    conditionalFields(
                        [
                            ...whenPresent('icon.length'),
                            {operator: '||'},
                            ...whenPresent('icon.src'),
                        ],
                        iconUrlFields('icon'),
                    ),
                    conditionalFields(
                        [...whenAbsent('icon.length'), {operator: '&&'}, ...whenAbsent('icon.src')],
                        [
                            {type: 'text', text: 'Light theme'},
                            ...iconUrlFields('icon.light'),
                            {type: 'text', text: 'Dark theme'},
                            ...iconUrlFields('icon.dark'),
                        ],
                    ),
                ],
            ),
            {
                type: 'segmentedRadioGroup',
                title: 'Icon position',
                name: 'iconPosition',
                defaultValue: 'top',
                options: [
                    {value: 'top', content: 'Top'},
                    {value: 'left', content: 'Left'},
                ],
            },
        ],
    },
] satisfies Fields;

export const defaultValue = {
    title: 'Basic Card',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
};
