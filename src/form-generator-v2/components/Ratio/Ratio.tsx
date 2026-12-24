import * as React from 'react';

import {Select, TextInput} from '@gravity-ui/uikit';

import type {AspectRatioField, CommonProps} from '../../types';
import {matchesConditions} from '../../utils/conditions';
import {getValueByPath} from '../../utils/fields';
import Base from '../Base/Base';
import BaseInput from '../BaseInput/BaseInput';

import {formatAspectRatio, parseAspectRatio} from './utils';

type RatioProps = CommonProps & AspectRatioField;

const presets = ['16:9', '4:3', '1:1', '9:16'];
const options = [
    {value: 'auto', content: 'Auto'},
    ...presets.map((value) => ({value, content: value})),
    {value: 'custom', content: 'Custom'},
];

const RatioInput = ({title, name, content, onUpdate, disabledWhen}: RatioProps) => {
    const stored: number | 'auto' | undefined = getValueByPath(content, name);
    const disabled = Boolean(disabledWhen && matchesConditions(content, disabledWhen));
    const wasDisabled = React.useRef(disabled);
    React.useEffect(() => {
        if (wasDisabled.current && !disabled && stored === undefined) {
            onUpdate(name, 'auto');
        }
        wasDisabled.current = disabled;
    }, [disabled, name, onUpdate, stored]);

    const [draft, setDraft] = React.useState<{stored: typeof stored; text: string}>();
    const editing = draft !== undefined && draft.stored === stored;
    const preset =
        typeof stored === 'number'
            ? presets.find((value) => parseAspectRatio(value) === stored)
            : stored;
    const hasCustomValue = typeof stored === 'number' && !preset;
    const custom = editing || hasCustomValue;
    const text = editing ? draft.text : hasCustomValue ? formatAspectRatio(stored) : '';
    const parsed = parseAspectRatio(text);

    const selectOption = ([value]: string[]) => {
        if (disabled) {
            return;
        }
        if (value === 'custom') {
            setDraft({stored, text});
            return;
        }
        setDraft(undefined);
        if (!value) {
            onUpdate(name, undefined, {unset: true});
        } else {
            onUpdate(name, value === 'auto' ? value : parseAspectRatio(value));
        }
    };

    const saveCustomRatio = () => {
        if (editing && !disabled && parsed !== undefined && parsed !== stored) {
            setDraft({stored: parsed, text});
            onUpdate(name, parsed);
        }
    };

    return (
        <React.Fragment>
            <BaseInput title={title}>
                <Select
                    name={name}
                    width="max"
                    options={options}
                    value={custom ? ['custom'] : preset ? [preset] : []}
                    disabled={disabled}
                    placeholder={disabled ? 'Auto' : '16:9'}
                    onUpdate={selectOption}
                    hasClear
                />
            </BaseInput>
            {custom && (
                <BaseInput title="Value">
                    <TextInput
                        name={`${name}-value`}
                        placeholder="21:9"
                        value={text}
                        disabled={disabled}
                        validationState={text && parsed === undefined ? 'invalid' : undefined}
                        onUpdate={(next) => setDraft({stored, text: next})}
                        onBlur={saveCustomRatio}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.currentTarget.blur();
                            }
                        }}
                    />
                </BaseInput>
            )}
        </React.Fragment>
    );
};

const Ratio = (props: RatioProps) => (
    <Base when={props.when} content={props.content} name={props.name} onUpdate={props.onUpdate}>
        <RatioInput key={props.name} {...props} />
    </Base>
);

export default Ratio;
