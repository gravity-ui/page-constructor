import * as React from 'react';

import {useTheme} from '../../context/theme';
import {Theme} from '../../models/common';
import Content from '../../sub-blocks/Content/Content';
import {block, getThemedValue} from '../../utils';
import Button from '../Button/Button';
import type {ButtonProps} from '../Button/Button';
import Image from '../Image/Image';

import type {CardBannerProps} from './types';

import './CardBanner.scss';

const b = block('card-banner');

const getDefaultButtonTheme = (dark: boolean, index: number): ButtonProps['theme'] => {
    if (dark) {
        return index === 0 ? 'normal-contrast' : 'outlined-contrast';
    }

    return index === 0 ? 'action' : 'outlined';
};

export const CardBanner = ({
    title,
    description,
    size = 'l',
    image,
    imageBorder = true,
    buttons = [],
    variant = 'base',
    background,
    className,
    style,
    qa,
}: CardBannerProps) => {
    const theme = useTheme();
    let contentTheme: Theme | undefined = theme;

    if (variant === 'contrast') {
        contentTheme = theme === Theme.Dark ? Theme.Light : Theme.Dark;
    } else if (variant === 'brand' || variant === 'custom') {
        contentTheme = undefined;
    }
    const imageProps = image && getThemedValue(image, theme);
    const cardStyle: React.CSSProperties =
        variant === 'custom' && background
            ? {
                  backgroundColor: getThemedValue(background.color, theme),
                  color: background.textColor && getThemedValue(background.textColor, theme),
              }
            : {};
    const darkButtons = contentTheme === Theme.Dark || variant === 'brand';
    const bannerButtons = buttons.slice(0, 2).map((button, index) => (
        <Button
            {...button}
            key={`${button.url || button.text}-${index}`}
            className={b(
                'button',
                {
                    primary: index === 0 && !button.theme,
                    secondary: index === 1 && !button.theme,
                },
                button.className,
            )}
            size={button.size ?? (size === 's' ? 'l' : 'xl')}
            theme={button.theme ?? getDefaultButtonTheme(darkButtons, index)}
        />
    ));

    return (
        <div
            className={b(
                {
                    variant,
                    'text-theme': contentTheme,
                    'content-size': size,
                    'image-border': Boolean(imageProps) && imageBorder,
                    'has-image': Boolean(imageProps),
                },
                className,
            )}
            style={style}
            data-qa={qa}
        >
            <div className={b('card')} style={cardStyle} data-qa={qa && `${qa}-card`}>
                {imageProps && (
                    <div className={b('media')} data-qa={qa && `${qa}-media`}>
                        <Image
                            {...imageProps}
                            alt={imageProps.alt ?? ''}
                            hide={false}
                            className={b('image')}
                            qa={qa && `${qa}-image`}
                        />
                    </div>
                )}
                <div className={b('body')}>
                    <Content
                        className={b('content')}
                        title={title}
                        text={description}
                        size={size}
                        theme={contentTheme}
                        colSizes={{all: 12}}
                        buttons={bannerButtons.length ? bannerButtons : undefined}
                        qa={qa && `${qa}-content`}
                    />
                </div>
            </div>
        </div>
    );
};

export default CardBanner;
