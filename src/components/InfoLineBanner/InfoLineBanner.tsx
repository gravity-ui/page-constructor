import * as React from 'react';

import {ArrowRight, CircleExclamation, Xmark} from '@gravity-ui/icons';
import {Icon} from '@gravity-ui/uikit';

import {LocationContext} from '../../context/locationContext';
import {useTheme} from '../../context/theme';
import {useAnalytics} from '../../hooks';
import {DefaultEventNames, InfoLineBannerProps} from '../../models';
import {block, getLinkProps, getThemedValue} from '../../utils';

import {i18n} from './i18n';

import './InfoLineBanner.scss';

const b = block('info-line-banner');

export const InfoLineBanner = ({
    text,
    mobileText,
    url,
    target,
    background: themedBackground = 'contrast',
    prefix,
    suffix = {type: 'icon'},
    showCloseButton = true,
    className,
    analyticsEvents,
    closeAnalyticsEvents,
    qa,
    onClick,
    onClose,
}: InfoLineBannerProps) => {
    const theme = useTheme();
    const {hostname} = React.useContext(LocationContext);
    const [isClosed, setIsClosed] = React.useState(false);
    const handleAnalytics = useAnalytics(DefaultEventNames.Link, url);
    const handleCloseAnalytics = useAnalytics(DefaultEventNames.InfoLineBannerClose, url);

    React.useEffect(() => {
        if (!showCloseButton) {
            setIsClosed(false);
        }
    }, [showCloseButton]);

    if (isClosed) {
        return null;
    }

    const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
        handleAnalytics(analyticsEvents);
        onClick?.(event);
    };

    const handleClose = () => {
        handleCloseAnalytics(closeAnalyticsEvents);
        setIsClosed(true);
        onClose?.();
    };

    const background = getThemedValue(themedBackground, theme);
    const backgroundPreset =
        background === 'contrast' || background === 'brand' ? background : undefined;
    const style = backgroundPreset ? undefined : {backgroundColor: background};

    return (
        <div
            className={b({background: backgroundPreset ?? 'custom'}, className)}
            style={style}
            data-qa={qa}
        >
            <a
                className={b('link', {'with-close': showCloseButton})}
                href={url}
                onClick={handleClick}
                {...getLinkProps(url, hostname, target)}
            >
                {prefix && (
                    <span className={b('prefix', {type: prefix.type})} aria-hidden="true">
                        {prefix.type === 'icon'
                            ? (prefix.icon ?? <Icon data={CircleExclamation} size={16} />)
                            : prefix.text}
                    </span>
                )}
                <span className={b('message')}>
                    <span className={b('text', {'desktop-only': Boolean(mobileText)})}>{text}</span>
                    {mobileText && <span className={b('text', {mobile: true})}>{mobileText}</span>}
                    {suffix.type === 'icon' ? (
                        <span className={b('suffix', {type: 'icon'})} aria-hidden="true">
                            {suffix.icon ?? (
                                <Icon className={b('arrow')} data={ArrowRight} size={16} />
                            )}
                        </span>
                    ) : (
                        <span className={b('suffix', {type: 'text'})}>{suffix.text}</span>
                    )}
                </span>
            </a>
            {showCloseButton && (
                <button
                    className={b('close')}
                    type="button"
                    aria-label={i18n('close')}
                    onClick={handleClose}
                >
                    <Icon data={Xmark} size={16} />
                </button>
            )}
        </div>
    );
};

export default InfoLineBanner;
