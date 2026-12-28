import type * as React from 'react';

import {Select, Switch} from '@gravity-ui/uikit';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogFilterConfig, CatalogFiltersProps} from '../../../models/catalog';
import {getSelectedValues} from '../utils';

const b = block('catalog-filters');

type CatalogFilterPanelProps = Pick<CatalogFiltersProps, 'value' | 'onChange' | 'sortOptions'> & {
    selects: Extract<CatalogFilterConfig, {type: 'select'}>[];
    toggles: Extract<CatalogFilterConfig, {type: 'switch'}>[];
    children: React.ReactNode;
};

export function CatalogFilterPanel({
    selects,
    toggles,
    sortOptions,
    value,
    onChange,
    children,
}: CatalogFilterPanelProps) {
    return (
        <div className={b('panel')}>
            {selects.map(({queryParamName, label, options}) => {
                const selectedValues = getSelectedValues(value[queryParamName]);

                return (
                    <div key={queryParamName} className={b('group')}>
                        <Select
                            multiple
                            filterable
                            hasClear
                            hasCounter={selectedValues.length > 1}
                            size="xl"
                            width="max"
                            popupClassName={b('popup')}
                            placeholder={label}
                            aria-label={label}
                            options={options}
                            value={selectedValues}
                            onUpdate={(values) => onChange({...value, [queryParamName]: values})}
                        />
                    </div>
                );
            })}
            {sortOptions?.length ? (
                <div className={b('sort')}>
                    <Select
                        size="xl"
                        width="max"
                        popupClassName={b('popup')}
                        aria-label={i18n('sort')}
                        options={sortOptions}
                        value={[value.sort ?? sortOptions[0].value]}
                        onUpdate={([sort]) => onChange({...value, sort})}
                    />
                </div>
            ) : null}
            {children}
            {toggles.map(({queryParamName, label}) => (
                <div key={queryParamName} className={b('toggle')}>
                    <Switch
                        size="l"
                        checked={value[queryParamName] === true}
                        onUpdate={(checked) => onChange({...value, [queryParamName]: checked})}
                    >
                        {label}
                    </Switch>
                </div>
            ))}
        </div>
    );
}
