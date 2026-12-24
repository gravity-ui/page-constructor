import type {Fields} from '../../form-generator-v2/types';
import {whenAbsent, whenPresent} from '../formUtils';

const eventFields = (path: string): Fields => [
    {type: 'textInput', title: 'Name', name: `${path}.name`, placeholder: 'Text'},
    {type: 'textInput', title: 'Target', name: `${path}.target`, placeholder: 'Text'},
    {
        type: 'textListInput',
        title: 'Counter',
        name: `${path}.counters.include`,
        placeholder: 'Counter name',
    },
];

export const analyticsSections = (path: string): Fields => [
    {
        type: 'section',
        title: 'Analytics tracking',
        itemView: 'clear',
        when: whenPresent(`${path}.name`),
        fields: eventFields(path),
    },
    {
        type: 'section',
        title: 'Analytics tracking',
        itemView: 'clear',
        when: whenAbsent(`${path}.name`),
        fields: eventFields(`${path}[0]`),
    },
];
