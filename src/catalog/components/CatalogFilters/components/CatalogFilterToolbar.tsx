import {Bookmark, Magnifier, Sliders} from '@gravity-ui/icons';
import {Button, Icon, TextInput} from '@gravity-ui/uikit';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogFiltersProps} from '../../../models/catalog';

const b = block('catalog-filters');

type CatalogFilterToolbarProps = Pick<CatalogFiltersProps, 'value' | 'onChange'> & {
    placeholder?: string;
    savedLabel?: string;
    hasPanel: boolean;
    expanded: boolean;
    onTogglePanel: () => void;
    selectedCount: number;
};

export function CatalogFilterToolbar({
    placeholder,
    savedLabel,
    hasPanel,
    expanded,
    onTogglePanel,
    selectedCount,
    value,
    onChange,
}: CatalogFilterToolbarProps) {
    return (
        <div className={b('toolbar', {'mobile-only': !placeholder && !savedLabel})}>
            {placeholder && (
                <TextInput
                    className={b('search')}
                    size="xl"
                    placeholder={placeholder}
                    controlProps={{'aria-label': placeholder}}
                    hasClear
                    endContent={
                        <span className={b('icon')}>
                            <Icon data={Magnifier} size={16} />
                        </span>
                    }
                    value={value.search || ''}
                    onUpdate={(search) => onChange({...value, search})}
                />
            )}
            {hasPanel && (
                <div className={b('expand')}>
                    <Button
                        className={b('action', {active: expanded})}
                        size="xl"
                        view="outlined"
                        selected={expanded}
                        aria-expanded={expanded}
                        aria-label={i18n('filters')}
                        onClick={onTogglePanel}
                    >
                        <Icon data={Sliders} size={20} />
                    </Button>
                    {!expanded && selectedCount > 0 && (
                        <span className={b('count')}>{selectedCount}</span>
                    )}
                </div>
            )}
            {savedLabel && (
                <Button
                    className={b('action', {active: value.saved})}
                    size="xl"
                    view="outlined"
                    selected={Boolean(value.saved)}
                    aria-label={savedLabel}
                    onClick={() => onChange({...value, saved: !value.saved})}
                >
                    <Icon data={Bookmark} size={20} />
                    <span className={b('saved-label')}>{savedLabel}</span>
                </Button>
            )}
        </div>
    );
}
