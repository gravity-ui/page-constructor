import * as React from 'react';

import {useTheme} from '../../context/theme';
import {useDescriptionLimit} from '../../hooks/useDescriptionLimit';
import {Theme} from '../../models';
import Content from '../../sub-blocks/Content/Content';
import {block, getThemedValue} from '../../utils';
import Button from '../Button/Button';
import Image from '../Image/Image';
import {getMediaImage} from '../Media/Image/utils';

import type {PromoBannerLProps} from './types';
import {getBackgroundStyle, isBackgroundPreset} from './utils';

import './PromoBannerL.scss';

const b = block('promo-banner');

export const PromoBannerL = ({
    title,
    description,
    contentSize = 'l',
    theme: contentTheme = 'default',
    image,
    position = 'default',
    background: themedBackground = 'base',
    buttons = [],
    style,
    className,
    qa,
}: PromoBannerLProps) => {
    const contextTheme = useTheme();
    const theme = contentTheme === 'default' ? contextTheme : (contentTheme as Theme);
    const background = getThemedValue(themedBackground, theme);
    const isDarkBase = contentTheme === 'dark' && background === 'base';
    const backgroundPreset = isBackgroundPreset(background) ? background : undefined;
    const imageProps = getMediaImage(getThemedValue(image.src, theme));
    const {hasPadding = true, hasRadius = true} = image;
    const cardRef = React.useRef<HTMLDivElement>(null);
    useDescriptionLimit(cardRef, {
        paddingContainerSelector: `.${b('content')}`,
        actionsBelow: true,
    });

    const bannerButtons = buttons
        .slice(0, 2)
        .map((button, index) => (
            <Button
                {...button}
                key={`${button.url}-${index}`}
                size={button.size ?? (contentSize === 's' ? 'l' : 'xl')}
            />
        ));

    return (
        <div
            className={b(
                {
                    size: 'l',
                    background: isDarkBase ? 'dark' : backgroundPreset,
                    'image-position': position,
                },
                className,
            )}
            data-qa={qa}
            style={style}
        >
            <div
                ref={cardRef}
                className={b('card')}
                style={getBackgroundStyle(background)}
                data-qa={qa && `${qa}-card`}
            >
                <div className={b('content')}>
                    <Content
                        title={title}
                        text={description}
                        size={contentSize}
                        theme={contentTheme}
                        colSizes={{all: 12}}
                        qa={qa && `${qa}-content`}
                        buttons={bannerButtons.length > 0 ? bannerButtons : undefined}
                    />
                </div>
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
            </div>
        </div>
    );
};

export default PromoBannerL;
