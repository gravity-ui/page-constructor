import type * as React from 'react';

import {BarsAscendingAlignLeft, BarsDescendingAlignLeft} from '@gravity-ui/icons';
import {Button, Icon, Select} from '@gravity-ui/uikit';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogFiltersProps} from '../../../models/catalog';

const b = block('catalog-filters');

type CatalogSortProps = Pick<CatalogFiltersProps, 'value' | 'onChange' | 'sortOptions'>;

export function CatalogSort({sortOptions = [], value, onChange}: CatalogSortProps) {
    const currentOption =
        sortOptions.find((option) => option.value === value.sort) ?? sortOptions[0];

    if (!currentOption) {
        return null;
    }

    const changeSort = (sort: string) => onChange({...value, sort});

    const label = `${i18n('sort')} ${currentOption.content}`;
    const sortText = <span className={b('sort-label')}>{currentOption.content}</span>;
    const sortIcon = (
        <Icon
            data={currentOption.ascending ? BarsAscendingAlignLeft : BarsDescendingAlignLeft}
            size={16}
        />
    );

    if (sortOptions.length > 2) {
        return (
            <Select
                options={sortOptions}
                value={[currentOption.value]}
                popupClassName={b('popup')}
                onUpdate={([nextOption]) => changeSort(nextOption)}
                renderControl={({triggerProps, ref}) => (
                    <Button
                        {...triggerProps}
                        ref={ref as React.Ref<HTMLButtonElement>}
                        className={b('sort-button')}
                        view="flat-secondary"
                        aria-label={label}
                    >
                        {sortText}
                        {sortIcon}
                    </Button>
                )}
            />
        );
    }

    const nextOption = currentOption === sortOptions[0] ? sortOptions[1] : sortOptions[0];

    return (
        <Button
            className={b('sort-button')}
            view="flat-secondary"
            size="m"
            aria-label={label}
            disabled={!nextOption}
            onClick={() => changeSort(nextOption.value)}
        >
            {sortText}
            {sortIcon}
        </Button>
    );
}
