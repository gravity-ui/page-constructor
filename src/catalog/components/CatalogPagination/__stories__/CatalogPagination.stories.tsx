import {useArgs} from '@storybook/preview-api';
import {Meta, StoryFn} from '@storybook/react';

import type {CatalogPaginationProps} from '../../../models/catalog';
import {CatalogPagination} from '../CatalogPagination';

import '../../../__stories__/preview.scss';

export default {
    id: 'catalog-blocks-catalogpagination',
    title: 'Catalog Page/Components/CatalogPagination',
    component: CatalogPagination,
    argTypes: {
        showMore: {control: 'boolean'},
        accent: {control: 'radio', options: ['default', 'brand']},
    },
} as Meta;

type PaginationArgs = Omit<CatalogPaginationProps, 'onChange' | 'onShowMore'> & {
    showMore?: boolean;
};

const Template: StoryFn<PaginationArgs> = ({showMore = true, ...args}) => {
    const [, updateArgs] = useArgs();

    return (
        <div className="pc-catalog-preview">
            <CatalogPagination
                {...args}
                onChange={(page, pageSize) => updateArgs({page, pageSize})}
                onShowMore={showMore ? (page) => updateArgs({page}) : undefined}
            />
        </div>
    );
};

export const Default = Template.bind({});
Default.args = {
    page: 1,
    pageSize: 20,
    total: 2000,
    showInput: true,
    pageSizeOptions: [10, 20, 50],
    accent: 'default',
    showPagination: true,
    showMore: true,
};
