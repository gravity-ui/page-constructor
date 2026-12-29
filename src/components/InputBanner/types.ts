import type * as React from 'react';

import type {CheckboxProps, TextInputProps} from '@gravity-ui/uikit';

import type {ContentBlockProps, ContentTheme} from '../../models';
import type {BannerBackgroundPreset} from '../../utils/bannerBackground';
import type {ThemeSupporting} from '../../utils/theme';
import type {ButtonProps} from '../Button/Button';

export type InputBannerState = 'default' | 'success';
export type InputBannerBackgroundPreset = BannerBackgroundPreset;
export type InputBannerBackground = ThemeSupporting<InputBannerBackgroundPreset | string>;

type InputBannerButtonProps = Omit<ButtonProps, 'url' | 'urlTitle' | 'target' | 'extraProps'> & {
    extraProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
};

interface InputBannerContentProps {
    title: NonNullable<ContentBlockProps['title']>;
    description?: ContentBlockProps['text'];
}

export interface InputBannerSuccessContentProps extends InputBannerContentProps {
    button?: InputBannerButtonProps;
}

interface InputBannerBaseProps {
    content: InputBannerContentProps;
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
