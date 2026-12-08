import * as React from 'react';

import {Checkbox, TextInput} from '@gravity-ui/uikit';

import {useTheme} from '../../context/theme';
import {Theme} from '../../models/common';
import Content from '../../sub-blocks/Content/Content';
import {block, getThemedValue} from '../../utils';
import Button from '../Button/Button';

import type {InputBannerProps} from './types';

import './InputBanner.scss';

const b = block('input-banner');

// eslint-disable-next-line complexity
export const InputBanner = ({
    title,
    description,
    successContent,
    state = 'default',
    contentSize = 'l',
    variant = 'base',
    background,
    input,
    button,
    checkbox,
    onSubmit,
    className,
    style,
    qa,
}: InputBannerProps) => {
    const [inputValue, setInputValue] = React.useState(input.value ?? input.defaultValue ?? '');
    const [checkboxChecked, setCheckboxChecked] = React.useState(
        checkbox?.checked ?? checkbox?.defaultChecked ?? false,
    );
    const theme = useTheme();
    let bannerTheme: Theme | undefined = theme;
    if (variant === 'contrast') {
        bannerTheme = theme === Theme.Dark ? Theme.Light : Theme.Dark;
    } else if (variant === 'brand') {
        bannerTheme = undefined;
    }
    const isSuccess = state === 'success';
    const contentTheme = variant === 'custom' ? undefined : bannerTheme;
    const inputName = input.name ?? 'input-banner-value';
    const checkboxName = checkbox?.name ?? 'input-banner-checkbox';
    const cardStyle: React.CSSProperties =
        variant === 'custom' && background
            ? {
                  backgroundColor: getThemedValue(background.color, theme),
                  color: background.textColor && getThemedValue(background.textColor, theme),
              }
            : {};
    const defaultButtonTheme =
        bannerTheme === Theme.Dark || variant === 'brand' ? 'normal-contrast' : 'contrast';
    const submitButtonClassName = b('button', {default: !button.theme}, button.className);
    const successButtonClassName =
        successContent?.button &&
        b(
            'button',
            {success: true, default: !successContent.button.theme},
            successContent.button.className,
        );

    const handleInputUpdate = (nextValue: string) => {
        setInputValue(nextValue);
        input.onUpdate?.(nextValue);
    };

    const handleCheckboxUpdate = (nextChecked: boolean) => {
        setCheckboxChecked(nextChecked);
        checkbox?.onUpdate?.(nextChecked);
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        onSubmit?.(
            input.value ?? inputValue,
            checkbox ? (checkbox.checked ?? checkboxChecked) : false,
            event,
        );
    };

    return (
        <div
            className={b(
                {
                    state,
                    variant,
                    theme: bannerTheme,
                },
                className,
            )}
            style={style}
            data-qa={qa}
        >
            <div className={b('card')} style={cardStyle} data-qa={qa && `${qa}-card`}>
                <div className={b('panels')}>
                    <div className={b('panel', {default: true})} aria-hidden={isSuccess}>
                        <Content
                            className={b('content')}
                            title={title}
                            text={description}
                            size={contentSize}
                            theme={contentTheme}
                            colSizes={{all: 12}}
                        />
                        <form className={b('form')} onSubmit={handleSubmit}>
                            <div className={b('controls')}>
                                <TextInput
                                    {...input}
                                    className={b('input', input.className)}
                                    size={input.size ?? 'xl'}
                                    name={inputName}
                                    onUpdate={handleInputUpdate}
                                    disabled={isSuccess || input.disabled}
                                />
                                <Button
                                    {...button}
                                    className={submitButtonClassName}
                                    size={button.size ?? 'xl'}
                                    theme={button.theme ?? defaultButtonTheme}
                                    extraProps={{
                                        ...button.extraProps,
                                        type: 'submit',
                                        disabled: isSuccess || button.extraProps?.disabled,
                                    }}
                                />
                            </div>
                            {checkbox && (
                                <Checkbox
                                    {...checkbox}
                                    className={b('checkbox', checkbox.className)}
                                    size={checkbox.size ?? 'xl'}
                                    name={checkboxName}
                                    onUpdate={handleCheckboxUpdate}
                                    disabled={isSuccess || checkbox.disabled}
                                />
                            )}
                        </form>
                    </div>
                    {successContent && (
                        <div
                            className={b('panel', {success: true})}
                            aria-hidden={!isSuccess}
                            role="status"
                        >
                            <Content
                                className={b('content')}
                                title={successContent.title}
                                text={successContent.description}
                                size={contentSize}
                                theme={contentTheme}
                                colSizes={{all: 12}}
                            />
                            {successContent.button && (
                                <Button
                                    {...successContent.button}
                                    className={successButtonClassName}
                                    size={successContent.button.size ?? 'xl'}
                                    theme={successContent.button.theme ?? defaultButtonTheme}
                                    extraProps={{
                                        ...successContent.button.extraProps,
                                        type: 'button',
                                        disabled:
                                            !isSuccess ||
                                            successContent.button.extraProps?.disabled,
                                    }}
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InputBanner;
