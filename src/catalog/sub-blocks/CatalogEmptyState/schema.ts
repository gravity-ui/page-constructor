import {BaseProps} from '../../../schema/validators/common';

export const CatalogEmptyStateSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['type', 'title'],
    properties: {
        ...BaseProps,
        type: {enum: ['catalog-empty-state']},
        title: {type: 'string'},
        description: {type: 'string'},
    },
};
