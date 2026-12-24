import {SegmentedRadioGroup as SegmentedRadioGroupUIKIT} from '@gravity-ui/uikit';

import {CommonProps, SegmentedRadioGroupField} from '../../types';
import {matchesConditions} from '../../utils/conditions';
import {getValueByPath} from '../../utils/fields';
import Base from '../Base/Base';
import BaseInput from '../BaseInput/BaseInput';

type SegmentedRadioGroupProps = CommonProps & SegmentedRadioGroupField;

const SegmentedRadioGroup = (props: SegmentedRadioGroupProps) => {
    const {
        title,
        name,
        options,
        when,
        content,
        onUpdate,
        defaultValue,
        disabledWhen,
        unsetOnClear,
    } = props;
    const disabled = Boolean(disabledWhen && matchesConditions(content, disabledWhen));
    const resolvedOptions = options.map((option) => ({
        value: option.value,
        content: option.content,
        disabled: Boolean(option.disabledWhen && matchesConditions(content, option.disabledWhen)),
    }));
    const value = getValueByPath(content, name) ?? defaultValue ?? (unsetOnClear ? '' : null);

    const handleUpdate = (nextValue: string) => {
        if (
            !disabled &&
            !resolvedOptions.some((option) => option.value === nextValue && option.disabled)
        ) {
            onUpdate(name, unsetOnClear && nextValue === '' ? undefined : nextValue);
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
                <SegmentedRadioGroupUIKIT
                    name={name}
                    options={resolvedOptions}
                    disabled={disabled}
                    onUpdate={handleUpdate}
                    value={value}
                />
            </BaseInput>
        </Base>
    );
};

export default SegmentedRadioGroup;
