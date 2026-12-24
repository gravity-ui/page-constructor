import {Select as SelectUIKIT} from '@gravity-ui/uikit';

import {CommonProps, SelectField} from '../../types';
import {formGeneratorCn} from '../../utils/cn';
import {matchesConditions} from '../../utils/conditions';
import {getValueByPath} from '../../utils/fields';
import Base from '../Base/Base';
import BaseInput from '../BaseInput/BaseInput';

import './Select.scss';

type SelectProps = CommonProps & SelectField;

const b = formGeneratorCn('select');
const Select = (props: SelectProps) => {
    const {
        title,
        name,
        options,
        when,
        content,
        onUpdate,
        hasClear,
        defaultValue,
        placeholder,
        multiple,
        disabledWhen,
        unsetOnClear,
    } = props;
    const disabled = Boolean(disabledWhen && matchesConditions(content, disabledWhen));
    const resolvedOptions = options.map((option) => ({
        value: option.value,
        content: option.content || option.value,
        disabled: Boolean(option.disabledWhen && matchesConditions(content, option.disabledWhen)),
    }));
    const selected = getValueByPath(content, name) ?? defaultValue;

    let value: string[] = [];
    if (multiple) {
        value = Array.isArray(selected) ? selected : [];
    } else if (selected !== undefined && selected !== null && selected !== '') {
        value = [String(selected)];
    } else if (unsetOnClear && options.some((option) => option.value === '')) {
        value = [''];
    }

    const handleUpdate = (nextValue: string[]) => {
        const [first] = nextValue;
        if (
            disabled ||
            nextValue.some((item) =>
                resolvedOptions.some(
                    (option) => option.value === item && option.disabled && !value.includes(item),
                ),
            )
        ) {
            return;
        }
        const shouldUnset = unsetOnClear && (nextValue.length === 0 || (!multiple && first === ''));
        if (shouldUnset) {
            onUpdate(name, undefined, {unset: true});
        } else if (multiple) {
            onUpdate(name, nextValue);
        } else {
            onUpdate(name, first ?? '');
        }
        if (!multiple) {
            const clearField = options.find((option) => option.value === first)?.clearField;
            if (clearField) {
                onUpdate(clearField, undefined, {unset: true});
            }
        }
    };

    return (
        <Base
            when={when}
            content={content}
            name={name}
            onUpdate={onUpdate}
            defaultValue={defaultValue}
        >
            <BaseInput title={title}>
                <SelectUIKIT
                    placeholder={placeholder || 'Not selected'}
                    name={name}
                    multiple={multiple}
                    options={resolvedOptions}
                    disabled={disabled}
                    onUpdate={handleUpdate}
                    value={value}
                    hasClear={hasClear}
                    className={b()}
                />
            </BaseInput>
        </Base>
    );
};

export default Select;
