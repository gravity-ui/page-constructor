import * as React from 'react';

import {Button, Label} from '@gravity-ui/uikit';
import {Transition, TransitionGroup} from 'react-transition-group';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogFiltersProps} from '../../../models/catalog';
import {type SelectedFilterOption, getSelectedValues} from '../utils';

const b = block('catalog-filters');

const selectionDurationMs = 350;

type CatalogFilterSelectionProps = Pick<CatalogFiltersProps, 'value' | 'onChange'> & {
    selectedCount: number;
    selectedOptions: SelectedFilterOption[];
};

export function CatalogFilterSelection({
    selectedCount,
    selectedOptions,
    value,
    onChange,
}: CatalogFilterSelectionProps) {
    const selectionRef = React.useRef<HTMLDivElement>(null);

    const removeOption = ({queryParamName, value: optionValue}: SelectedFilterOption) => {
        const remainingValues = getSelectedValues(value[queryParamName]).filter(
            (item) => item !== optionValue,
        );

        onChange({...value, [queryParamName]: remainingValues});
    };

    // Keep the previous labels in the row until it finishes collapsing.
    return (
        <TransitionGroup component={null}>
            {selectedCount > 0 && (
                <Transition
                    key="selection"
                    nodeRef={selectionRef}
                    mountOnEnter
                    timeout={selectionDurationMs}
                    onEnter={() => selectionRef.current?.removeAttribute('inert')}
                    onExit={() => selectionRef.current?.setAttribute('inert', '')}
                >
                    {(state) => (
                        <div
                            ref={selectionRef}
                            className={b('selection', {state})}
                            aria-hidden={state === 'exiting' || state === 'exited'}
                            style={{transitionDuration: `${selectionDurationMs}ms`}}
                        >
                            <div className={b('selection-content')}>
                                {selectedOptions.map((option) => (
                                    <Label
                                        key={`${option.queryParamName}:${option.value}`}
                                        type="close"
                                        size="m"
                                        closeButtonLabel={`${i18n('remove')} ${option.content}`}
                                        onCloseClick={() => removeOption(option)}
                                    >
                                        {option.content}
                                    </Label>
                                ))}
                                <Button size="m" view="flat-secondary" onClick={() => onChange({})}>
                                    {i18n('reset')}
                                </Button>
                            </div>
                        </div>
                    )}
                </Transition>
            )}
        </TransitionGroup>
    );
}
