import type * as React from 'react';

import type {CheckboxProps, TextInputProps} from '@gravity-ui/uikit';

import type {ContentBlockProps, ContentTheme} from '../../models';
import type {ThemeSupporting} from '../../utils/theme';
import type {ButtonProps} from '../Button/Button';

export type InputBannerState = 'default' | 'success';
export type InputBannerBackgroundPreset = 'base' | 'contrast' | 'brand' | 'outline';
export type InputBannerBackground = ThemeSupporting<InputBannerBackgroundPreset | string>;

type InputBannerButtonProps = Omit<ButtonProps, 'url' | 'urlTitle' | 'target' | 'extraProps'> & {
    extraProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
};

export interface InputBannerSuccessContentProps {
    title: NonNullable<ContentBlockProps['title']>;
    description?: ContentBlockProps['text'];
    button?: InputBannerButtonProps;
}

interface InputBannerBaseProps {
    title: NonNullable<ContentBlockProps['title']>;
    description?: ContentBlockProps['text'];
    contentSize?: ContentBlockProps['size'];
    theme?: ContentTheme;
    background?: InputBannerBackground;
    input: Omit<TextInputProps, 'controlRef'>;
    button: InputBannerButtonProps;
    checkbox?: Omit<CheckboxProps, 'children' | 'content' | 'controlRef'> & {
        content: React.ReactNode;
    };
    onSubmit?: (
        value: string,
        checkboxChecked: boolean,
        event: React.FormEvent<HTMLFormElement>,
    ) => void;
    className?: string;
    style?: React.CSSProperties;
    qa?: string;
}

export type InputBannerProps = InputBannerBaseProps &
    (
        | {state?: 'default'; successContent?: InputBannerSuccessContentProps}
        | {state: 'success'; successContent: InputBannerSuccessContentProps}
    );
