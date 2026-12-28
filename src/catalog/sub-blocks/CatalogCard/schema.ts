import {ImageProps} from '../../../components/Image/schema';
import {BaseProps, withTheme} from '../../../schema/validators/common';

const strings = {type: 'array', items: {type: 'string'}};

export const CatalogCardSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['type', 'title'],
    properties: {
        ...BaseProps,
        type: {enum: ['catalog-card']},
        title: {type: 'string'},
        url: {type: 'string'},
        image: withTheme(ImageProps),
        logo: withTheme(ImageProps),
        logoPosition: {enum: ['above', 'overlay']},
        inset: {type: 'boolean'},
        border: {enum: ['outline', 'shadow', 'none']},
        tags: strings,
        metadata: strings,
        saved: {type: 'boolean'},
        saveCount: {type: 'integer', minimum: 0},
    },
};
