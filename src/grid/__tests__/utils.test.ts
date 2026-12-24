import {GridColumnOrderClasses, GridColumnSize} from '../types';
import {getColClass} from '../utils';

describe('getColClass', () => {
    it('overrides xl column settings at xxl', () => {
        const classes = getColClass({
            sizes: {xl: 4, xxl: 3},
            offsets: {xl: 1, xxl: 0},
            orders: {xxl: GridColumnOrderClasses.Last},
            visible: {xl: false, xxl: true},
        });

        expect(classes.split(/\s+/)).toEqual([
            'col',
            'col-xl-4',
            'col-xxl-3',
            'offset-xl-1',
            'offset-xxl-0',
            'order-xxl-last',
            'd-block',
            'd-xl-none',
            'd-xxl-block',
        ]);
    });

    it('hides a column from xxl', () => {
        expect(getColClass({hidden: GridColumnSize.Xxl})).toBe('col d-block d-xxl-none');
    });
});
