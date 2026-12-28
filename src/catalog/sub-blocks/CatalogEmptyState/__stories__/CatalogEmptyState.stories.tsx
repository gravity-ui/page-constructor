import {Meta, StoryFn} from '@storybook/react';

import {blockTransform} from '../../../../../.storybook/utils';
import type {CatalogEmptyStateProps} from '../../../models/catalog';
import {CatalogEmptyState} from '../CatalogEmptyState';

import data from './data.json';

import '../../../__stories__/preview.scss';

export default {
    id: 'catalog-sub-blocks-catalogemptystate',
    title: 'Catalog Page/Sub-blocks/CatalogEmptyState',
    component: CatalogEmptyState,
    argTypes: {
        example: {control: 'inline-radio', options: Object.keys(data)},
    },
} as Meta;

type EmptyStateArgs = {example: keyof typeof data} & Partial<CatalogEmptyStateProps>;

export const Default: StoryFn<EmptyStateArgs> = ({example, ...args}) => (
    <div className="pc-catalog-preview">
        <CatalogEmptyState
            {...(blockTransform({...data[example], ...args}) as CatalogEmptyStateProps)}
        />
    </div>
);

Default.args = {example: 'search'};
