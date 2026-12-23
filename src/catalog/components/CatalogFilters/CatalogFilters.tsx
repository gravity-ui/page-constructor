import * as React from 'react';

import BlockBase from '../../../components/BlockBase/BlockBase';
import {block} from '../../../utils/cn';
import type {CatalogFiltersProps} from '../../models/catalog';

import {CatalogFilterBar} from './components/CatalogFilterBar';
import {CatalogFilterPanel} from './components/CatalogFilterPanel';
import {CatalogFilterSelection} from './components/CatalogFilterSelection';
import {CatalogFilterToolbar} from './components/CatalogFilterToolbar';
import {getFilterSelection} from './utils';

import './CatalogFilters.scss';

const b = block('catalog-filters');

export function CatalogFilters({
    indent,
    compact = false,
    accent = 'default',
    search,
    saved,
    searchPlaceholder,
    savedLabel,
    filters = [],
    tabs,
    sortOptions,
    value,
    onChange,
    className,
}: CatalogFiltersProps) {
    const [expanded, setExpanded] = React.useState(false);

    const searchText = search?.placeholder ?? searchPlaceholder;
    const savedButtonLabel = saved?.label ?? savedLabel;
    const hasPanel = filters.length > 0 || (compact && Boolean(sortOptions?.length));
    const alignPanelWithSearch = !compact && Boolean(searchText && savedButtonLabel);

    const {selects, toggles, selectedOptions, selectedCount} = getFilterSelection(filters, value);

    return (
        <BlockBase indent={{top: 'l', bottom: 'l', ...indent}}>
            <div className={b({expanded, compact, accent, split: alignPanelWithSearch}, className)}>
                {(searchText || savedButtonLabel || hasPanel) && (
                    <div className={b('controls')}>
                        <CatalogFilterToolbar
                            placeholder={searchText}
                            savedLabel={savedButtonLabel}
                            hasPanel={hasPanel}
                            expanded={expanded}
                            onTogglePanel={() => setExpanded((isExpanded) => !isExpanded)}
                            selectedCount={selectedCount}
                            value={value}
                            onChange={onChange}
                        />
                        {hasPanel && (
                            <CatalogFilterPanel
                                selects={selects}
                                toggles={toggles}
                                sortOptions={compact ? sortOptions : undefined}
                                value={value}
                                onChange={onChange}
                            >
                                <CatalogFilterSelection
                                    selectedCount={selectedCount}
                                    selectedOptions={selectedOptions}
                                    value={value}
                                    onChange={onChange}
                                />
                            </CatalogFilterPanel>
                        )}
                    </div>
                )}
                <CatalogFilterBar
                    tabs={tabs}
                    sortOptions={compact ? undefined : sortOptions}
                    value={value}
                    onChange={onChange}
                />
            </div>
        </BlockBase>
    );
}

export default CatalogFilters;
