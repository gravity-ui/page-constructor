import * as React from 'react';

import {useTheme} from '../../context/theme';
import Content from '../../sub-blocks/Content/Content';
import {block, getThemedValue} from '../../utils';
import Button from '../Button/Button';
import Image from '../Image/Image';
import {getMediaImage} from '../Media/Image/utils';

import type {PromoBannerProps} from './types';
import {getContentTheme, getDefaultButtonTheme} from './utils';

import './PromoBanner.scss';

const b = block('promo-banner');

export const PromoBanner = ({
    title,
    description,
    size = 'l',
    image,
    variant = 'base',
    background,
    buttons = [],
    style,
    className,
    qa,
}: PromoBannerProps) => {
    const theme = useTheme();
    const imageProps = image ? getMediaImage(getThemedValue(image.src, theme)) : undefined;
    const {position: imagePosition = 'default', hasPadding = true, hasRadius = true} = image || {};
    const hasMedia = Boolean(imageProps);
    const contentTheme = getContentTheme(variant, theme);
    const cardStyle: React.CSSProperties =
        variant === 'custom' && background
            ? {
                  backgroundColor: getThemedValue(background.color, theme),
                  color: background.textColor && getThemedValue(background.textColor, theme),
              }
            : {};

    const mediaElement = hasMedia && (
        <div
            className={b('media', {
                padding: hasPadding && hasRadius,
                'no-inner-radius': !hasRadius,
            })}
            data-qa={qa && `${qa}-media`}
        >
            <Image
                alt=""
                {...imageProps}
                hide={false}
                className={b('image')}
                qa={qa && `${qa}-image`}
            />
        </div>
    );

    const bannerButtons = buttons.slice(0, 2).map((button, index) => (
        <Button
            {...button}
            key={`${button.url}-${index}`}
            className={b(
                'button',
                {
                    primary: index === 0 && !button.theme,
                    secondary: index === 1 && !button.theme,
                },
                button.className,
            )}
            size={button.size ?? (size === 's' ? 'l' : 'xl')}
            theme={button.theme ?? getDefaultButtonTheme(contentTheme === 'dark', index)}
        />
    ));

    const content = (
        <div className={b('content')}>
            <Content
                title={title}
                text={description}
                size={size}
                colSizes={{all: 12}}
                qa={qa && `${qa}-content`}
                buttons={bannerButtons.length > 0 ? bannerButtons : undefined}
            />
        </div>
    );

    return (
        <div
            className={b(
                {
                    size,
                    background: variant,
                    'text-theme': contentTheme,
                    'brand-colors': variant === 'brand',
                    'image-position': imagePosition,
                    'has-media': hasMedia,
                },
                className,
            )}
            data-qa={qa}
            style={style}
        >
            <div className={b('card')} style={cardStyle} data-qa={qa && `${qa}-card`}>
                {content}
                {mediaElement}
            </div>
        </div>
    );
};

export default PromoBanner;
