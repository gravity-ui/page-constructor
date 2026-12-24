import type {Fields, When} from '../../form-generator-v2/types';
import {gravityIconOptions} from '../../form-generator-v2/utils/gravityIconOptions';
import {
    borderOptions,
    buttonStyleOptions,
    textSizeOptions,
    themeOptions,
    whenControlsUnavailable,
} from '../formUtils';

import {analyticsSections} from './formHelpers';

const borderUnavailable: When = [
    {field: 'backgroundColor', operator: '!==', value: ''},
    {operator: '&&'},
    {field: 'backgroundColor', operator: '!=='},
    {operator: '||'},
    {field: 'theme', operator: '===', value: 'light'},
    {operator: '||'},
    {field: 'theme', operator: '===', value: 'dark'},
];

const footerUnavailable: When = [
    {field: 'paddingBottom', operator: '!=='},
    {operator: '&&'},
    {field: 'paddingBottom', operator: '!==', value: ''},
];

const controlsUnavailable = whenControlsUnavailable();

const imageIconWhen: When = [
    {field: 'buttons[{{buttonIndex}}].img.url', operator: '!=='},
    {operator: '&&'},
    {field: 'buttons[{{buttonIndex}}].img._iconType', operator: '==='},
    {operator: '||'},
    {field: 'buttons[{{buttonIndex}}].img._iconType', operator: '===', value: 'image'},
];

const svgIconWhen: When = [
    {field: 'buttons[{{buttonIndex}}].img.iconData', operator: '!=='},
    {operator: '&&'},
    {field: 'buttons[{{buttonIndex}}].img._iconType', operator: '==='},
    {operator: '||'},
    {field: 'buttons[{{buttonIndex}}].img._iconType', operator: '===', value: 'svg'},
];

const textSection = (titlePath: string, when: When): Fields[number] => ({
    type: 'section',
    title: 'Text',
    opened: true,
    when,
    fields: [
        {type: 'textInput', title: 'Title', name: titlePath, placeholder: 'Text'},
        {type: 'textArea', title: 'Description', name: 'text', placeholder: 'Text'},
        {type: 'textArea', title: 'Additional info', name: 'additionalInfo', placeholder: 'Text'},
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
            options: themeOptions,
        },
        {type: 'text', level: 'info', text: 'Default adapts to the site theme: light or dark.'},
    ],
});

export const form = [
    {
        type: 'section',
        title: 'Layout settings',
        opened: true,
        fields: [
            {
                type: 'select',
                title: 'Padding bottom',
                name: 'paddingBottom',
                placeholder: 'None',
                unsetOnClear: true,
                options: [
                    {value: '', content: 'None'},
                    ...['s', 'm', 'l', 'xl'].map((value) => ({
                        value,
                        content: value.toUpperCase(),
                    })),
                ],
            },
            {
                type: 'select',
                title: 'Border',
                name: 'border',
                disabledWhen: borderUnavailable,
                placeholder: 'Shadow',
                options: borderOptions,
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Control position',
                name: 'controlPosition',
                disabledWhen: controlsUnavailable,
                options: [
                    {value: 'content', content: 'Content'},
                    {value: 'footer', content: 'Footer', disabledWhen: footerUnavailable},
                ],
            },
            {
                type: 'text',
                level: 'info',
                text: 'Border is hidden when a background color is set or the theme is not Default',
                when: borderUnavailable,
            },
            {
                type: 'text',
                level: 'info',
                text: 'Footer is available only without Padding bottom',
                when: footerUnavailable,
            },
            {
                type: 'text',
                level: 'info',
                text: 'The option will become active when buttons or links are added',
                when: controlsUnavailable,
            },
        ],
    },

    textSection('title', [{field: 'title.text', operator: '==='}]),
    textSection('title.text', [{field: 'title.text', operator: '!=='}]),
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
            {
                type: 'textInput',
                title: 'URL icon',
                name: 'list[{{itemIndex}}].icon',
                placeholder: 'https://',
            },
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
                        placeholder: 'Text',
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
                    {
                        type: 'select',
                        name: 'buttons[{{buttonIndex}}].img._iconType',
                        title: 'Icon',
                        placeholder: 'None',
                        options: [
                            {value: 'none', content: 'None'},
                            {value: 'image', content: 'Image URL'},
                            {value: 'svg', content: 'SVG'},
                            {value: 'gravity', content: 'Gravity'},
                        ],
                    },
                    {
                        type: 'textInput',
                        title: 'Icon URL',
                        name: 'buttons[{{buttonIndex}}].img.url',
                        placeholder: 'https://',
                        when: imageIconWhen,
                    },
                    {
                        type: 'textInput',
                        title: 'Alt',
                        name: 'buttons[{{buttonIndex}}].img.alt',
                        placeholder: 'Text',
                        when: imageIconWhen,
                    },
                    {
                        type: 'textInput',
                        title: 'SVG',
                        name: 'buttons[{{buttonIndex}}].img.iconData',
                        placeholder: '<svg>…</svg>',
                        when: svgIconWhen,
                    },
                    {
                        type: 'select',
                        title: 'Name',
                        name: 'buttons[{{buttonIndex}}].img.iconData',
                        options: gravityIconOptions,
                        when: [
                            {
                                field: 'buttons[{{buttonIndex}}].img._iconType',
                                operator: '===',
                                value: 'gravity',
                            },
                        ],
                    },
                    {
                        type: 'segmentedRadioGroup',
                        title: 'Position',
                        name: 'buttons[{{buttonIndex}}].img.position',
                        defaultValue: 'left',
                        options: [
                            {value: 'left', content: 'Left'},
                            {value: 'right', content: 'Right'},
                        ],
                        when: [
                            {
                                field: 'buttons[{{buttonIndex}}].img._iconType',
                                operator: '===',
                                value: 'image',
                            },
                            {operator: '||'},
                            {
                                field: 'buttons[{{buttonIndex}}].img._iconType',
                                operator: '===',
                                value: 'svg',
                            },
                            {operator: '||'},
                            {
                                field: 'buttons[{{buttonIndex}}].img._iconType',
                                operator: '===',
                                value: 'gravity',
                            },
                        ],
                    },
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'buttons[{{buttonIndex}}].target',
                        options: ['_self', '_blank', '_parent', '_top'].map((value) => ({value})),
                    },
                ],
            },
            ...analyticsSections('buttons[{{buttonIndex}}].analyticsEvents'),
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
                        placeholder: 'Text',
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
                        placeholder: 'Underline',
                        options: [
                            {value: 'normal', content: 'Normal'},
                            {value: 'file-link', content: 'Underline'},
                            {value: 'back', content: 'Back'},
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
                        options: ['_self', '_blank', '_parent', '_top'].map((value) => ({value})),
                    },
                ],
            },
            ...analyticsSections('links[{{linkIndex}}].analyticsEvents'),
        ],
    },
    {
        type: 'section',
        title: 'Card link',
        fields: [
            {type: 'textInput', title: 'URL', name: 'url', placeholder: 'https://'},
            {type: 'textInput', title: 'URL title', name: 'urlTitle', placeholder: 'Text'},
            ...analyticsSections('analyticsEvents'),
        ],
    },
    {
        type: 'section',
        title: 'Background',
        opened: true,
        fields: [
            {
                type: 'textInput',
                title: 'Color HEX',
                name: 'backgroundColor',
                placeholder: '#RRGGBB',
            },
            {
                type: 'section',
                title: 'All themes',
                opened: true,
                when: [{field: 'background.src', operator: '!=='}],
                fields: [
                    {
                        type: 'textInput',
                        title: 'Image',
                        name: 'background.src',
                        placeholder: 'https://',
                    },
                    {type: 'textInput', title: 'Alt', name: 'background.alt', placeholder: 'Text'},
                ],
            },
            {
                type: 'section',
                title: 'Theme images',
                opened: true,
                when: [{field: 'background.src', operator: '==='}],
                fields: [
                    {type: 'text', text: 'Light theme'},
                    {
                        type: 'textInput',
                        title: 'Image',
                        name: 'background.light.src',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'Alt',
                        name: 'background.light.alt',
                        placeholder: 'Text',
                    },
                    {type: 'text', text: 'Dark theme'},
                    {
                        type: 'textInput',
                        title: 'Image',
                        name: 'background.dark.src',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'Alt',
                        name: 'background.dark.alt',
                        placeholder: 'Text',
                    },
                    {
                        type: 'text',
                        level: 'info',
                        text: 'Set the light image first; it is also the fallback for the dark theme.',
                    },
                ],
            },
        ],
    },
] satisfies Fields;

export const defaultValue = {
    title: 'Background Card',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    additionalInfo: 'Additional info',
    backgroundColor: '#F0F0F0',
};
