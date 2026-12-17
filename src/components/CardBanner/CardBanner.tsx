import {useTheme} from '../../context/theme';
import {Theme} from '../../models/common';
import Content from '../../sub-blocks/Content/Content';
import {block, getThemedValue} from '../../utils';
import Button from '../Button/Button';
import Image from '../Image/Image';
import {getMediaImage} from '../Media/Image/utils';

import type {CardBannerProps} from './types';

import './CardBanner.scss';

const b = block('card-banner');

export const CardBanner = ({
    title,
    description,
    contentSize = 'l',
    theme = 'default',
    image,
    buttons = [],
    background: themedBackground = 'base',
    className,
    style,
    qa,
}: CardBannerProps) => {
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
    const imageProps = image ? getMediaImage(getThemedValue(image.src, resolvedTheme)) : undefined;
    const {hasPadding = true, hasRadius = true} = image || {};
    const bannerButtons = buttons
        .slice(0, 2)
        .map((button, index) => (
            <Button
                {...button}
                key={`${button.url || button.text}-${index}`}
                size={button.size ?? (contentSize === 's' ? 'l' : 'xl')}
            />
        ));

    return (
        <div
            className={b({background: isDarkBase ? 'dark' : backgroundPreset}, className)}
            style={style}
            data-qa={qa}
        >
            <div
                className={b('card')}
                style={isPreset ? undefined : {backgroundColor: background}}
                data-qa={qa && `${qa}-card`}
            >
                {imageProps && (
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
                )}
                <div className={b('body')}>
                    <Content
                        title={title}
                        text={description}
                        size={contentSize}
                        theme={theme}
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
