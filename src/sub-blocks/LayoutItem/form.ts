import type {Fields, When} from '../../form-generator-v2/types';
import {
    analyticsSections,
    buttonIconFields,
    buttonStyleOptions,
    conditionalFields,
    controlPositionOptions,
    textSizeOptions,
    themeOptions,
    titleFields,
    whenAbsent,
    whenControlsUnavailable,
    whenPresent,
} from '../formUtils';

const controlsUnavailable = whenControlsUnavailable('content');

const mediaTypeField = '_mediaType';
const whenType = (value: string): When => [{field: mediaTypeField, operator: '===', value}];

const imageFields = (path: string, branchWhen: When, kind: 'image' | 'icon' = 'image') => {
    const isIcon = kind === 'icon';
    const title = isIcon ? 'URL icon' : 'Image';
    const lengthPath = `${path}.length`;
    const urlWhen: When = isIcon
        ? [...whenPresent(lengthPath), {operator: '||'}, ...whenAbsent(path)]
        : [...whenPresent(lengthPath), {operator: '&&'}, ...whenAbsent(`${path}.join`)];
    const objectWhen: When = isIcon
        ? [...whenAbsent(lengthPath), {operator: '&&'}, ...whenPresent(path)]
        : whenAbsent(lengthPath);

    return conditionalFields(branchWhen, [
        conditionalFields(urlWhen, [
            {type: 'textInput', title, name: path, placeholder: 'https://'},
        ]),
        conditionalFields(objectWhen, [
            {type: 'textInput', title, name: `${path}.src`, placeholder: 'https://'},
            {type: 'textInput', title: 'Alt', name: `${path}.alt`, placeholder: 'Text'},
        ]),
    ]);
};

const videoUrlMissing = (path: string): When => [
    {field: `${path}.video.src[0]`, operator: '==='},
    {operator: '||'},
    {field: `${path}.video.src[0]`, operator: '===', value: ''},
];

const videoFields = (path: string, when: When): Fields => [
    {
        type: 'select',
        title: 'Player',
        name: `${path}.video.type`,
        when,
        disabledWhen: videoUrlMissing(path),
        placeholder: 'Default',
        options: [
            {value: 'default', content: 'Default'},
            {value: 'player', content: 'Player'},
        ],
    },
    conditionalFields(when, [
        {
            type: 'textInput',
            title: 'Video URL',
            name: `${path}.video.src[0]`,
            placeholder: 'https://',
        },
        {type: 'textInput', title: 'Preview', name: `${path}.previewImg`, placeholder: 'https://'},
        conditionalFields(
            [{field: `${path}.video.type`, operator: '===', value: 'player'}],
            [
                {
                    type: 'aspectRatio',
                    title: 'Ratio',
                    name: `${path}.ratio`,
                    disabledWhen: videoUrlMissing(path),
                },
            ],
        ),
    ]),
];

const youtubeFields = (path: string, when: When) =>
    conditionalFields(when, [
        {type: 'textInput', title: 'URL', name: `${path}.youtube`, placeholder: 'https://'},
        {type: 'textInput', title: 'Preview', name: `${path}.previewImg`, placeholder: 'https://'},
    ]);

const videoAdvancedFields = (path: string): Fields =>
    (
        [
            ['Muted', 'video.muted'],
            ['Autoplay', 'video.autoplay'],
            ['Loop', 'video.loop'],
            ['Animation', 'animated'],
        ] as const
    ).map(([title, property]) => ({
        type: 'switch' as const,
        title,
        name: `${path}.${property}`,
        ...(property === 'video.autoplay' && {defaultValue: true}),
        ...(property !== 'animated' && {disabledWhen: videoUrlMissing(path)}),
    }));

const plainImageWhen: When = [
    ...whenType('image'),
    {operator: '&&'},
    ...whenPresent('media'),
    {operator: '&&'},
    ...whenAbsent('media.light'),
];
const themedImageWhen: When = [
    ...whenAbsent('media'),
    {operator: '||'},
    ...whenPresent('media.light'),
    {operator: '&&'},
    ...whenType('image'),
];
const plainMediaWhen = (type: string): When => [
    ...whenType(type),
    {operator: '&&'},
    ...whenAbsent('media.light'),
];
const themedMediaWhen = (type: string): When => [
    ...whenType(type),
    {operator: '&&'},
    ...whenPresent('media.light'),
];
const plainIconWhen: When = [...whenType('icon'), {operator: '&&'}, ...whenPresent('icon.value')];
const themedIconWhen: When = [...whenType('icon'), {operator: '&&'}, ...whenAbsent('icon.value')];

export const form = [
    {
        type: 'section',
        title: 'Layout settings',
        opened: true,
        fields: [
            {
                type: 'segmentedRadioGroup',
                title: 'Control position',
                name: 'controlPosition',
                defaultValue: 'content',
                disabledWhen: controlsUnavailable,
                options: controlPositionOptions,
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
            ...titleFields('content.title'),
            {type: 'textArea', title: 'Description', name: 'content.text', placeholder: 'Text'},
            {
                type: 'textArea',
                title: 'Additional info',
                name: 'content.additionalInfo',
                placeholder: 'Text',
            },
            {
                type: 'select',
                title: 'Size text',
                name: 'content.size',
                placeholder: 'S',
                options: textSizeOptions,
            },
            {
                type: 'segmentedRadioGroup',
                title: 'Theme',
                name: 'content.theme',
                defaultValue: 'default',
                options: themeOptions,
            },
            {type: 'text', level: 'info', text: 'Default adapts to the site theme: light or dark.'},
        ],
    },
    {
        type: 'section',
        title: 'Meta info',
        index: 'metaInfoIndex',
        withAddButton: true,
        itemTitle: 'Meta item {{metaInfoIndex}}',
        itemView: 'card',
        fields: [
            {
                type: 'textInput',
                title: 'Text',
                name: 'metaInfo[{{metaInfoIndex}}]',
                placeholder: 'Text',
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
                name: 'content.list[{{itemIndex}}].title',
                placeholder: 'Text',
            },
            {
                type: 'textArea',
                title: 'Description',
                name: 'content.list[{{itemIndex}}].text',
                placeholder: 'Text',
            },
            {
                type: 'textInput',
                title: 'URL icon',
                name: 'content.list[{{itemIndex}}].icon',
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
                        name: 'content.buttons[{{buttonIndex}}].text',
                        placeholder: 'Text',
                    },
                    {
                        type: 'textInput',
                        title: 'URL',
                        name: 'content.buttons[{{buttonIndex}}].url',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'URL title',
                        name: 'content.buttons[{{buttonIndex}}].urlTitle',
                        placeholder: 'Text',
                    },
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'content.buttons[{{buttonIndex}}].theme',
                        placeholder: 'Normal',
                        options: buttonStyleOptions,
                    },
                    ...buttonIconFields('content.buttons[{{buttonIndex}}]', 'svg'),
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'content.buttons[{{buttonIndex}}].target',
                        unsetOnClear: true,
                        options: [
                            {value: '', content: 'None'},
                            ...['_self', '_blank', '_parent', '_top'].map((value) => ({value})),
                        ],
                    },
                ],
            },
            ...analyticsSections('content.buttons[{{buttonIndex}}].analyticsEvents', false),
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
                        name: 'content.links[{{linkIndex}}].text',
                        placeholder: 'Text',
                    },
                    {
                        type: 'textInput',
                        title: 'URL',
                        name: 'content.links[{{linkIndex}}].url',
                        placeholder: 'https://',
                    },
                    {
                        type: 'textInput',
                        title: 'URL title',
                        name: 'content.links[{{linkIndex}}].urlTitle',
                        placeholder: 'Text',
                    },
                    {
                        type: 'select',
                        title: 'Style',
                        name: 'content.links[{{linkIndex}}].theme',
                        placeholder: 'Default',
                        options: [
                            {value: 'normal', content: 'Default'},
                            {value: 'file-link', content: 'Underline'},
                            {value: 'back', content: 'Back'},
                        ],
                    },
                    {
                        type: 'switch',
                        title: 'Arrow',
                        name: 'content.links[{{linkIndex}}].arrow',
                        disabledWhen: [
                            {
                                field: 'content.links[{{linkIndex}}].theme',
                                operator: '!==',
                                value: 'normal',
                            },
                            {operator: '&&'},
                            {field: 'content.links[{{linkIndex}}].theme', operator: '!=='},
                        ],
                    },
                    {
                        type: 'text',
                        level: 'info',
                        text: 'Arrow is shown only for the Normal style.',
                        when: [
                            {
                                field: 'content.links[{{linkIndex}}].theme',
                                operator: '!==',
                                value: 'normal',
                            },
                            {operator: '&&'},
                            {field: 'content.links[{{linkIndex}}].theme', operator: '!=='},
                        ],
                    },
                    {
                        type: 'select',
                        title: 'Target',
                        name: 'content.links[{{linkIndex}}].target',
                        unsetOnClear: true,
                        options: [
                            {value: '', content: 'None'},
                            ...['_self', '_blank', '_parent', '_top'].map((value) => ({value})),
                        ],
                    },
                ],
            },
            ...analyticsSections('content.links[{{linkIndex}}].analyticsEvents', false),
        ],
    },
    {
        type: 'section',
        title: 'Media',
        opened: true,
        fields: [
            {
                type: 'select',
                title: 'Type',
                name: mediaTypeField,
                options: [
                    {value: 'image', content: 'Image'},
                    {value: 'icon', content: 'Icon'},
                    {value: 'video', content: 'Video'},
                    {value: 'youtube', content: 'YouTube'},
                    {value: 'videoIframe', content: 'Video iframe'},
                ],
            },
            imageFields('media.image', plainImageWhen),
            {type: 'text', text: 'Light theme', when: themedImageWhen},
            imageFields('media.light.image', themedImageWhen),
            {type: 'text', text: 'Dark theme', when: themedImageWhen},
            imageFields('media.dark.image', themedImageWhen),
            {
                type: 'section',
                title: 'Advanced settings',
                when: plainImageWhen,
                fields: [
                    {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                    {type: 'switch', title: 'Parallax', name: 'media.parallax'},
                    {type: 'switch', title: 'Animation', name: 'media.animated'},
                ],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: themedImageWhen,
                fields: [
                    {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                    {type: 'switch', title: 'Parallax', name: 'media.light.parallax'},
                    {type: 'switch', title: 'Animation', name: 'media.light.animated'},
                ],
            },
            imageFields('icon.value', plainIconWhen, 'icon'),
            {
                type: 'segmentedRadioGroup',
                title: 'Position',
                name: 'icon.position',
                when: plainIconWhen,
                options: [
                    {value: 'top', content: 'Top'},
                    {value: 'left', content: 'Left'},
                ],
            },
            {type: 'text', text: 'Light theme', when: themedIconWhen},
            imageFields('icon.light.value', themedIconWhen, 'icon'),
            {type: 'text', text: 'Dark theme', when: themedIconWhen},
            imageFields('icon.dark.value', themedIconWhen, 'icon'),
            {
                type: 'segmentedRadioGroup',
                title: 'Position',
                name: 'icon.light.position',
                when: themedIconWhen,
                disabledWhen: whenAbsent('icon.light.value'),
                options: [
                    {value: 'top', content: 'Top'},
                    {value: 'left', content: 'Left'},
                ],
            },
            ...videoFields('media', plainMediaWhen('video')),
            ...videoFields('media.light', themedMediaWhen('video')),
            youtubeFields('media', plainMediaWhen('youtube')),
            youtubeFields('media.light', themedMediaWhen('youtube')),
            conditionalFields(plainMediaWhen('videoIframe'), [
                {
                    type: 'textInput',
                    title: 'URL',
                    name: 'media.videoIframe',
                    placeholder: 'https://',
                },
            ]),
            conditionalFields(themedMediaWhen('videoIframe'), [
                {
                    type: 'textInput',
                    title: 'URL',
                    name: 'media.light.videoIframe',
                    placeholder: 'https://',
                },
            ]),
            {
                type: 'section',
                title: 'Advanced settings',
                when: plainMediaWhen('video'),
                fields: [
                    {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                    ...videoAdvancedFields('media'),
                ],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: themedMediaWhen('video'),
                fields: [
                    {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                    ...videoAdvancedFields('media.light'),
                ],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: plainMediaWhen('youtube'),
                fields: [{type: 'switch', title: 'Animation', name: 'media.animated'}],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: themedMediaWhen('youtube'),
                fields: [{type: 'switch', title: 'Animation', name: 'media.light.animated'}],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: plainMediaWhen('videoIframe'),
                fields: [{type: 'switch', title: 'Animation', name: 'media.animated'}],
            },
            {
                type: 'section',
                title: 'Advanced settings',
                when: themedMediaWhen('videoIframe'),
                fields: [{type: 'switch', title: 'Animation', name: 'media.light.animated'}],
            },
        ],
    },
] satisfies Fields;

const defaultImageUrl =
    'https://storage.yandexcloud.net/yc-www-community-images/event_ecaf1ef1-bc3a-40fa-adef-827b0959e6c3.jpg';

export const defaultValue = {
    type: 'layout-item',
    _mediaType: 'image',
    content: {
        title: 'Lorem ipsum',
        text: 'Dolor sit amet',
    },
    media: {
        light: {image: {src: defaultImageUrl}},
        dark: {image: {src: defaultImageUrl}},
    },
};
