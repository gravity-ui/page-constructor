import type {Fields, When} from '../../form-generator-v2/types';
import {
    analyticsSections,
    borderOptions,
    buttonIconFields,
    buttonStyleOptions,
    targetOptions,
    themeOptions,
} from '../formUtils';

const arrowUnavailable: When = [
    {field: 'links[{{linkIndex}}].theme', operator: '!==', value: 'normal'},
];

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
        ],
    },
    {
        type: 'section',
        title: 'Text',
        opened: true,
        fields: [
            {type: 'textInput', title: 'Title', name: 'title', placeholder: 'Text'},
            {type: 'textInput', title: 'Price', name: 'price', placeholder: '$1300'},
            {type: 'textInput', title: 'Period', name: 'pricePeriod', placeholder: 'month'},
            {
                type: 'textInput',
                title: 'Details',
                name: 'priceDetails',
                placeholder: '+ $1 per person',
            },
            {type: 'textArea', title: 'Description', name: 'description', placeholder: 'Text'},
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
        title: 'List',
        index: 'itemIndex',
        withAddButton: true,
        itemTitle: 'Item {{itemIndex}}',
        itemView: 'card',
        fields: [
            {
                type: 'textInput',
                title: 'Text',
                name: 'list[{{itemIndex}}]',
                placeholder:
                    'Stories are a powerful way to communicate ideas and share information',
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
                        text: 'Arrow is shown only for the Normal style',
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
        title: 'Background',
        fields: [{type: 'colorInput', title: 'Color HEX', name: 'backgroundColor'}],
    },
] satisfies Fields;

export const defaultValue = {
    type: 'price-card',
    border: 'line',
    title: 'Basic',
    price: '100 $',
    pricePeriod: 'month',
    priceDetails: '+ 5% from check',
    description: 'For any purposes',
    buttons: [
        {
            url: '/',
            text: 'Read More',
            width: 'max',
            theme: 'action',
        },
    ],
};
