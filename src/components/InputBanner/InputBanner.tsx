import * as React from 'react';

import {Checkbox, TextInput, ThemeProvider} from '@gravity-ui/uikit';

import {useTheme} from '../../context/theme';
import {useDescriptionLimit} from '../../hooks/useDescriptionLimit';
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
    theme = 'default',
    background: themedBackground = 'base',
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
    const pageTheme = useTheme();
    const resolvedTheme = theme === 'default' ? pageTheme : (theme as Theme);
    const background = getThemedValue(themedBackground, resolvedTheme);
    const isDarkBase = theme === 'dark' && background === 'base';
    const isPreset =
        background === 'base' ||
        background === 'contrast' ||
        background === 'brand' ||
        background === 'outline';
    const backgroundPreset = isPreset ? background : undefined;
    const isSuccess = state === 'success';
    const inputName = input.name ?? 'input-banner-value';
    const checkboxName = checkbox?.name ?? 'input-banner-checkbox';
    const cardRef = React.useRef<HTMLDivElement>(null);
    useDescriptionLimit(cardRef);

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
                    background: isDarkBase ? 'dark' : backgroundPreset,
                },
                className,
            )}
            style={style}
            data-qa={qa}
        >
            <div
                ref={cardRef}
                className={b('card')}
                style={isPreset ? undefined : {backgroundColor: background}}
                data-qa={qa && `${qa}-card`}
            >
                <ThemeProvider theme={resolvedTheme} scoped rootClassName={b('theme')}>
                    <div className={b('panels')}>
                        <div className={b('panel', {default: true})} aria-hidden={isSuccess}>
                            <Content
                                className={b('content')}
                                title={title}
                                text={description}
                                size={contentSize}
                                theme={theme}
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
                                        className={b('button', button.className)}
                                        size={button.size ?? 'xl'}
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
                                    theme={theme}
                                    colSizes={{all: 12}}
                                />
                                {successContent.button && (
                                    <Button
                                        {...successContent.button}
                                        className={b(
                                            'button',
                                            {success: true},
                                            successContent.button.className,
                                        )}
                                        size={successContent.button.size ?? 'xl'}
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
                </ThemeProvider>
            </div>
        </div>
    );
};

export default InputBanner;
