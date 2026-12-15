import * as React from 'react';

import type {ThemeType} from '@gravity-ui/uikit';

import {block} from '../../utils';

import './PromoBannerS.scss';

const b = block('promo-banner-s');

export interface PromoBannerSProps {
    title: string;
    image: {src: string; alt?: string};
    description?: string;
    href?: string;
    target?: React.HTMLAttributeAnchorTarget;
    size?: 's' | 'm' | 'l';
    theme?: ThemeType;
    className?: string;
    qa?: string;
    onClick?: () => void;
}

export const PromoBannerS = ({
    title,
    image,
    description,
    href,
    target,
    size = 's',
    theme = 'light',
    className,
    qa,
    onClick,
}: PromoBannerSProps) => {
    const props = {className: b({size, theme}, className), 'data-qa': qa};
    const content = (
        <React.Fragment>
            <span className={b('image-container')}>
                <img className={b('image')} src={image.src} alt={image.alt ?? ''} />
            </span>
            <span className={b('content')}>
                <span className={b('title')}>{title}</span>
                {description && <span className={b('description')}>{description}</span>}
            </span>
        </React.Fragment>
    );

    if (href) {
        return (
            <a
                {...props}
                href={href}
                target={target}
                rel={target === '_blank' ? 'noopener noreferrer' : undefined}
                onClick={onClick}
            >
                {content}
            </a>
        );
    }

    if (onClick) {
        return (
            <button {...props} type="button" onClick={onClick}>
                {content}
            </button>
        );
    }

    return <div {...props}>{content}</div>;
};

export default PromoBannerS;
