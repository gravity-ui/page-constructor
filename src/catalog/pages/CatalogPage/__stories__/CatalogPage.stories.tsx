import type {Meta, StoryObj} from '@storybook/react';
import {within} from '@testing-library/dom';

import {CatalogDemo, demoArgs, demoControls} from './CatalogDemo';

export default {
    title: 'Catalog Page/Pages/CatalogPage',
    component: CatalogDemo,
    argTypes: demoControls,
    args: demoArgs,
} satisfies Meta<typeof CatalogDemo>;

// Check the card itself, since a padded card can overflow its grid cell.
const checkCardRowsDoNotOverlap = async ({canvasElement}: {canvasElement: HTMLElement}) => {
    const cards = await within(canvasElement).findAllByRole('article', {}, {timeout: 5000});

    let rowTop = -Infinity;
    let rowBottom = -Infinity;

    for (const card of cards) {
        const {top, bottom} = card.getBoundingClientRect();

        if (top !== rowTop && top < rowBottom) {
            throw new Error('Catalog cards overlap between rows');
        }

        rowTop = top;
        rowBottom = Math.max(rowBottom, bottom);
    }
};

export const Default: StoryObj<typeof CatalogDemo> = {play: checkCardRowsDoNotOverlap};
