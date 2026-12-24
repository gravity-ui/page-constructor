import {Switch as SwitchUIKIT} from '@gravity-ui/uikit';

import {ClassNameProps} from '../../../models/common';
import {CommonProps, SwitchField} from '../../types';
import {matchesConditions} from '../../utils/conditions';
import {getValueByPath} from '../../utils/fields';
import Base from '../Base/Base';
import BaseInput from '../BaseInput/BaseInput';

type SwitchProps = ClassNameProps & SwitchField & CommonProps;

const Switch = ({
    title,
    when,
    name,
    content,
    onUpdate,
    className,
    defaultValue,
    disabledWhen,
}: SwitchProps) => {
    const value = getValueByPath(content, name) ?? defaultValue ?? false;
    const disabled = Boolean(disabledWhen && matchesConditions(content, disabledWhen));

    return (
        <Base content={content} when={when} onUpdate={onUpdate}>
            <BaseInput title={title} className={className}>
                <SwitchUIKIT
                    name={name}
                    onUpdate={(v) => {
                        if (!disabled) {
                            onUpdate(name, v);
                        }
                    }}
                    checked={value}
                    disabled={disabled}
                />
            </BaseInput>
        </Base>
    );
};

export default Switch;
