import {Tab, TabList} from '@gravity-ui/uikit';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogFiltersProps} from '../../../models/catalog';

import {CatalogSort} from './CatalogSort';

const b = block('catalog-filters');

export function CatalogFilterBar({
    tabs = [],
    sortOptions = [],
    value,
    onChange,
}: Pick<CatalogFiltersProps, 'tabs' | 'sortOptions' | 'value' | 'onChange'>) {
    if (!tabs.length && !sortOptions.length) {
        return null;
    }

    return (
        <div className={b('bar')}>
            {tabs.length > 0 && (
                <TabList
                    className={b('tabs')}
                    aria-label={i18n('tabs')}
                    size="xl"
                    contentOverflow="scroll"
                    value={value.tab ?? tabs[0].value}
                    onUpdate={(tab) => onChange({...value, tab})}
                >
                    {tabs.map(({value: tabValue, content, count}) => (
                        <Tab className={b('tab')} key={tabValue} value={tabValue} counter={count}>
                            {content}
                        </Tab>
                    ))}
                </TabList>
            )}
            <CatalogSort sortOptions={sortOptions} value={value} onChange={onChange} />
        </div>
    );
}
