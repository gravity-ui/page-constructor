import * as React from 'react';

import {Popup, useActionHandlers} from '@gravity-ui/uikit';

import {Foldable, ToggleArrow, YFMWrapper} from '../../../components';
import Link from '../../../components/Link/Link';
import {FoldableListBlockItemProps} from '../../../models';
import {block} from '../../../utils';

import './FoldableListBlockItem.scss';

const b = block('FoldableListBlockItem');

const copyAnchorLink = async (
    event: React.MouseEvent<HTMLDivElement>,
): Promise<HTMLButtonElement | null> => {
    if (!(event.target instanceof Element)) {
        return null;
    }

    const anchor = event.target.closest<HTMLButtonElement>('button.yfm-clipboard-anchor');
    const href = anchor?.dataset.href;

    if (!anchor || !href || !event.currentTarget.contains(anchor)) {
        return null;
    }

    event.preventDefault();
    event.stopPropagation();

    const url = new URL(href, window.location.href).href;

    try {
        await navigator.clipboard.writeText(url);
    } catch {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            if (!document.execCommand('copy')) {
                return null;
            }
        } finally {
            textarea.remove();
            anchor.focus({preventScroll: true});
        }
    }

    return anchor;
};

export const FoldableListBlockItem = ({
    title: itemTitle,
    text: itemText,
    link,
    listStyle = 'dash',
    isOpened,
    onClick,
}: FoldableListBlockItemProps) => {
    const {onKeyDown} = useActionHandlers(onClick);
    const [copiedAnchor, setCopiedAnchor] = React.useState<HTMLButtonElement | null>(null);
    const copyTimeoutRef = React.useRef<ReturnType<typeof setTimeout>>();

    React.useEffect(() => () => clearTimeout(copyTimeoutRef.current), []);

    const handleContentClick = async (event: React.MouseEvent<HTMLDivElement>) => {
        const anchor = await copyAnchorLink(event);

        if (anchor) {
            clearTimeout(copyTimeoutRef.current);
            setCopiedAnchor(anchor);
            copyTimeoutRef.current = setTimeout(() => setCopiedAnchor(null), 1500);
        }
    };

    return (
        <div className={b()} itemScope role={'listitem'}>
            <button
                className={b('button')}
                onClick={onClick}
                aria-expanded={isOpened}
                onKeyDown={onKeyDown}
            >
                <YFMWrapper
                    tagName="h3"
                    className={b('title-container')}
                    contentClassName={b('title')}
                    content={itemTitle}
                    modifiers={{
                        constructor: true,
                    }}
                    onClick={onClick}
                    tabIndex={0}
                >
                    <ToggleArrow
                        open={isOpened}
                        size={16}
                        type={'vertical'}
                        iconType="navigation"
                        className={b('arrow')}
                    />
                </YFMWrapper>
            </button>
            <Foldable isOpened={isOpened}>
                <div
                    className={b('text')}
                    aria-hidden={!isOpened}
                    onClickCapture={handleContentClick}
                >
                    <YFMWrapper
                        content={itemText}
                        modifiers={{
                            constructor: true,
                            constructorListStyle: true,
                            constructorListStyleDash: listStyle === 'dash',
                        }}
                    />
                    {link && <Link {...link} tabIndex={isOpened ? 0 : -1} className={b('link')} />}
                </div>
            </Foldable>
            <Popup
                open={Boolean(copiedAnchor) && isOpened}
                anchorElement={copiedAnchor}
                placement="top"
                hasArrow
                role="tooltip"
            >
                <div className={b('copied-message')} role="status">
                    Copied
                </div>
            </Popup>
        </div>
    );
};
