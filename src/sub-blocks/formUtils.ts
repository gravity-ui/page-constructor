import type {Fields, SectionField, When} from '../form-generator-v2/types';
import {gravityIconOptions} from '../form-generator-v2/utils/gravityIconOptions';

export const borderOptions = [
    {value: 'shadow', content: 'Shadow'},
    {value: 'line', content: 'Line'},
    {value: 'none', content: 'None'},
];

export const textSizeOptions = ['s', 'm', 'l', 'xl'].map((value) => ({
    value,
    content: value.toUpperCase(),
}));

export const themeOptions = [
    {value: 'default', content: 'Default'},
    {value: 'light', content: 'Light'},
    {value: 'dark', content: 'Dark'},
];

export const buttonStyleOptions = [
    {value: 'normal', content: 'Normal'},
    {value: 'action', content: 'Action'},
    {value: 'outlined', content: 'Outlined'},
    {value: 'monochrome', content: 'Monochrome'},
    {value: 'normal-contrast', content: 'Normal contrast'},
    {value: 'outlined-contrast', content: 'Outlined contrast'},
];

export const controlPositionOptions = [
    {value: 'content', content: 'Content'},
    {value: 'footer', content: 'Footer'},
];

const linkTargets = [
    {value: '_self', content: 'Same tab'},
    {value: '_blank', content: 'New tab'},
    {value: '_parent', content: 'Parent frame'},
    {value: '_top', content: 'Top frame'},
];

export const targetOptions = {
    none: [{value: '', content: 'None'}, ...linkTargets],
    notSelected: [{value: '', content: 'Not selected'}, ...linkTargets],
};

export const whenPresent = (path: string): When => [{field: path, operator: '!=='}];

export const whenAbsent = (path: string): When => [{field: path, operator: '==='}];

export const conditionalFields = (when: When, fields: Fields): SectionField => ({
    type: 'section',
    title: '',
    when,
    fields,
});

export const titleFields = (path: string): Fields => [
    conditionalFields(whenAbsent(`${path}.text`), [
        {type: 'textInput', title: 'Title', name: path, placeholder: 'Text'},
    ]),
    conditionalFields(whenPresent(`${path}.text`), [
        {type: 'textInput', title: 'Title', name: `${path}.text`, placeholder: 'Text'},
    ]),
];

export const whenControlsUnavailable = (contentPath = ''): When => {
    const prefix = contentPath ? `${contentPath}.` : '';

    return [
        {field: `${prefix}buttons[0]`, operator: '==='},
        {operator: '&&'},
        {field: `${prefix}links[0]`, operator: '==='},
    ];
};

export const buttonIconFields = (path: string, dataType: 'svg' | 'data'): Fields => {
    const imagePath = `${path}.img`;
    const imageLengthPath = `${imagePath}.length`;
    const typePath = `${path}._iconType`;
    const whenType = (value: string): When => [{field: typePath, operator: '===', value}];
    const imageWhen: When = [
        ...whenPresent(imageLengthPath),
        {operator: '||'},
        ...whenPresent(`${imagePath}.url`),
        {operator: '&&'},
        ...whenAbsent(typePath),
        {operator: '||'},
        ...whenType('image'),
    ];
    const dataWhen: When = [
        ...whenPresent(`${imagePath}.iconData`),
        {operator: '&&'},
        ...whenAbsent(typePath),
        {operator: '||'},
        ...whenType(dataType),
    ];
    const forObject = (condition: When): When => [
        ...condition,
        {operator: '&&'},
        ...whenAbsent(imageLengthPath),
    ];

    return [
        {
            type: 'select',
            title: 'Icon',
            name: typePath,
            placeholder: 'None',
            options: [
                {value: 'none', content: 'None', clearField: imagePath},
                {value: 'image', content: 'Image URL'},
                {value: dataType, content: dataType === 'svg' ? 'SVG' : 'Icon data'},
                {value: 'gravity', content: 'Gravity'},
            ],
        },
        {
            type: 'section',
            title: 'Image URL',
            opened: true,
            when: whenPresent(imageLengthPath),
            fields: [
                {
                    type: 'textInput',
                    title: 'Icon URL',
                    name: imagePath,
                    placeholder: 'https://',
                    when: imageWhen,
                },
            ],
        },
        {
            type: 'textInput',
            title: 'Icon URL',
            name: `${imagePath}.url`,
            placeholder: 'https://',
            when: forObject(imageWhen),
        },
        {
            type: 'textInput',
            title: 'Alt',
            name: `${imagePath}.alt`,
            placeholder: 'Text',
            when: forObject(imageWhen),
        },
        {
            type: 'textInput',
            title: 'SVG or icon name',
            name: `${imagePath}.iconData`,
            placeholder: '<svg>…</svg>',
            when: forObject(dataWhen),
        },
        {
            type: 'select',
            title: 'Name',
            name: `${imagePath}.iconData`,
            options: gravityIconOptions,
            when: forObject(whenType('gravity')),
        },
        {
            type: 'segmentedRadioGroup',
            title: 'Position',
            name: `${imagePath}.position`,
            options: [
                {value: 'left', content: 'Left'},
                {value: 'right', content: 'Right'},
            ],
            when: forObject([
                ...whenPresent(`${imagePath}.url`),
                {operator: '||'},
                ...whenPresent(`${imagePath}.iconData`),
                {operator: '&&'},
                {field: typePath, operator: '!==', value: 'none'},
            ]),
        },
    ];
};

export const analyticsSections = (path: string, singleByDefault: boolean): Fields => {
    const eventFields = (eventPath: string): Fields => [
        {type: 'textInput', title: 'Name', name: `${eventPath}.name`, placeholder: 'Text'},
        {
            type: 'textInput',
            title: 'Target',
            name: `${eventPath}.target`,
            placeholder: 'Text',
            ...(singleByDefault && {when: whenPresent(`${eventPath}.target`)}),
        },
        {
            type: 'textInput',
            title: 'Event type',
            name: `${eventPath}.type`,
            placeholder: 'Text',
            ...(!singleByDefault && {when: whenPresent(`${eventPath}.type`)}),
        },
        {
            type: 'textInput',
            title: 'Context',
            name: `${eventPath}.context`,
            placeholder: 'Text',
            ...(!singleByDefault && {when: whenPresent(`${eventPath}.context`)}),
        },
        {
            type: 'textListInput',
            title: singleByDefault ? 'Counters' : 'Counter',
            name: `${eventPath}.counters.include`,
            placeholder: 'Counter name',
        },
        {
            type: 'textListInput',
            title: 'Excluded counters',
            name: `${eventPath}.counters.exclude`,
            placeholder: 'Counter name',
            when: whenPresent(`${eventPath}.counters.exclude`),
        },
        ...(singleByDefault
            ? ([
                  {
                      type: 'text',
                      level: 'info',
                      text: 'Only events for the counters listed in the input field will be sent.',
                  },
              ] satisfies Fields)
            : []),
    ];

    const arrayWhen = whenPresent(`${path}.length`);
    const objectWhen = whenAbsent(`${path}.length`);

    return [
        {
            type: 'section',
            title: 'Analytics tracking',
            when: singleByDefault
                ? objectWhen
                : [...whenPresent(path), {operator: '&&'}, ...objectWhen],
            fields: eventFields(path),
        },
        {
            type: 'section',
            title: 'Analytics tracking',
            when: singleByDefault
                ? arrayWhen
                : [...whenAbsent(path), {operator: '||'}, ...arrayWhen],
            index: 'eventIndex',
            withAddButton: true,
            itemTitle: 'Event {{eventIndex}}',
            itemView: 'card',
            fields: eventFields(`${path}[{{eventIndex}}]`),
        },
    ];
};
