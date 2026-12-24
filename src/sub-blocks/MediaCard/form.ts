import type {Fields, When} from '../../form-generator-v2/types';
import {borderOptions, conditionalFields, whenAbsent, whenPresent} from '../formUtils';

const mediaTypePath = '_mediaType';
const mediaSourceLabels = {
    image: 'Image',
    video: 'Video',
    youtube: 'YouTube',
    videoIframe: 'Video iframe',
    dataLens: 'DataLens',
    iframe: 'Iframe',
};

const mediaTypes = ['image', 'video', 'youtube', 'videoIframe', 'iframe'] as const;

const mediaSources = ['iframe', 'dataLens', 'videoIframe', 'youtube', 'video', 'image'] as const;

const whenCurrentSource = (source: (typeof mediaSources)[number]): When => {
    const higherPrioritySources = mediaSources.slice(0, mediaSources.indexOf(source));
    const conditions: When = source === 'image' ? [] : whenPresent(source);

    for (const value of higherPrioritySources) {
        if (conditions.length) {
            conditions.push({operator: '&&'});
        }
        conditions.push(...whenAbsent(value));
    }

    return conditions;
};

const whenType = (type: (typeof mediaTypes)[number]): When => [
    ...whenCurrentSource(type),
    {operator: '&&'},
    ...whenAbsent(mediaTypePath),
    {operator: '||'},
    {field: mediaTypePath, operator: '===', value: type},
];

const imageFields = (path: string): Fields => [
    conditionalFields(whenPresent(`${path}.length`), [
        {type: 'textInput', title: 'Image', name: path, placeholder: 'https://'},
    ]),
    conditionalFields(whenAbsent(`${path}.length`), [
        conditionalFields(whenAbsent(`${path}.desktop`), [
            {type: 'textInput', title: 'Image', name: `${path}.src`, placeholder: 'https://'},
        ]),
        conditionalFields(whenPresent(`${path}.desktop`), [
            {type: 'textInput', title: 'Desktop', name: `${path}.desktop`, placeholder: 'https://'},
            {type: 'textInput', title: 'Tablet', name: `${path}.tablet`, placeholder: 'https://'},
            {type: 'textInput', title: 'Mobile', name: `${path}.mobile`, placeholder: 'https://'},
        ]),
        {type: 'textInput', title: 'Alt', name: `${path}.alt`, placeholder: 'Text'},
    ]),
];

const videoUrlMissing: When = [
    ...whenAbsent('video.src[0]'),
    {operator: '||'},
    {field: 'video.src[0]', operator: '===', value: ''},
];

const playerUnavailable: When = [
    ...videoUrlMissing,
    {operator: '||'},
    {field: 'video.type', operator: '!==', value: 'player'},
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
            conditionalFields(whenType('iframe'), [
                {type: 'switch', title: 'Margins', name: 'margins', defaultValue: true},
            ]),
        ],
    },
    {
        type: 'section',
        title: 'Media',
        opened: true,
        fields: [
            ...mediaSources.map((source) =>
                conditionalFields(whenCurrentSource(source), [
                    {
                        type: 'select',
                        title: 'Type',
                        name: mediaTypePath,
                        placeholder: mediaSourceLabels[source],
                        options: mediaTypes.map((value) => ({
                            value,
                            content: mediaSourceLabels[value],
                            ...(source !== 'image' && source !== value && {clearField: source}),
                        })),
                    },
                ]),
            ),
            conditionalFields(whenType('image'), [
                conditionalFields(whenAbsent('image.join'), imageFields('image')),
                {
                    type: 'section',
                    title: 'Images',
                    index: 'imageIndex',
                    withAddButton: true,
                    itemTitle: 'Image {{imageIndex}}',
                    itemView: 'card',
                    when: whenPresent('image.join'),
                    fields: imageFields('image[{{imageIndex}}]'),
                },
                {
                    type: 'section',
                    title: 'Advanced settings',
                    fields: [
                        conditionalFields(whenAbsent('image.join'), [
                            {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                        ]),
                        conditionalFields(whenPresent('image.join'), [
                            {
                                type: 'switch',
                                title: 'Fullscreen',
                                name: 'fullscreen',
                                defaultValue: true,
                            },
                        ]),
                    ],
                },
            ]),
            conditionalFields(whenType('video'), [
                {
                    type: 'select',
                    title: 'Player',
                    name: 'video.type',
                    placeholder: 'Default',
                    disabledWhen: videoUrlMissing,
                    options: [
                        {value: 'default', content: 'Default'},
                        {value: 'player', content: 'Player'},
                    ],
                },
                {
                    type: 'textInput',
                    title: 'Video URL',
                    name: 'video.src[0]',
                    placeholder: 'https://',
                },
                {
                    type: 'textInput',
                    title: 'Preview',
                    name: 'previewImg',
                    placeholder: 'https://',
                },
                conditionalFields(
                    [{field: 'video.type', operator: '===', value: 'player'}],
                    [
                        {
                            type: 'aspectRatio',
                            title: 'Ratio',
                            name: 'ratio',
                            disabledWhen: videoUrlMissing,
                        },
                    ],
                ),
                {
                    type: 'section',
                    title: 'Advanced settings',
                    fields: [
                        {type: 'switch', title: 'Fullscreen', name: 'fullscreen'},
                        ...(['default', 'player'] as const).map((player) =>
                            conditionalFields(
                                [
                                    {
                                        field: 'video.type',
                                        operator: player === 'player' ? '===' : '!==',
                                        value: 'player',
                                    },
                                ],
                                [
                                    {
                                        type: 'switch',
                                        title: 'Muted',
                                        name: 'video.muted',
                                        defaultValue: player === 'default',
                                        disabledWhen: videoUrlMissing,
                                    },
                                ],
                            ),
                        ),
                        {
                            type: 'switch',
                            title: 'Autoplay',
                            name: 'video.autoplay',
                            defaultValue: true,
                            disabledWhen: playerUnavailable,
                        },
                        {
                            type: 'switch',
                            title: 'Loop',
                            name: 'video.loop',
                            disabledWhen: videoUrlMissing,
                        },
                    ],
                },
            ]),
            conditionalFields(whenType('youtube'), [
                {type: 'textInput', title: 'URL', name: 'youtube', placeholder: 'https://'},
                {type: 'textInput', title: 'Preview', name: 'previewImg', placeholder: 'https://'},
            ]),
            conditionalFields(whenType('videoIframe'), [
                {type: 'textInput', title: 'URL', name: 'videoIframe', placeholder: 'https://'},
            ]),
            conditionalFields(whenType('iframe'), [
                {type: 'textInput', title: 'URL', name: 'iframe.src', placeholder: 'https://'},
            ]),
        ],
    },
    {
        type: 'section',
        title: 'Background',
        fields: [{type: 'colorInput', title: 'Color HEX', name: 'color'}],
    },
] satisfies Fields;

export const defaultValue = {
    content: {
        title: 'Media Card',
        text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    },
    image: 'https://storage.yandexcloud.net/yc-www-community-images/event_ecaf1ef1-bc3a-40fa-adef-827b0959e6c3.jpg',
};
