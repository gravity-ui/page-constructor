import * as React from 'react';

function getOuterHeight(element: HTMLElement | null): number {
    if (!element) {
        return 0;
    }

    const {marginTop, marginBottom} = getComputedStyle(element);
    return (
        element.getBoundingClientRect().height + parseFloat(marginTop) + parseFloat(marginBottom)
    );
}

export function useDescriptionLimit(
    cardRef: React.RefObject<HTMLDivElement>,
    {actionsBelow = false}: {actionsBelow?: boolean} = {},
) {
    React.useEffect(() => {
        const card = cardRef.current;
        const content = card?.querySelector<HTMLElement>('.pc-promo-banner__content');
        const body = content?.querySelector<HTMLElement>('.pc-content__text');
        const text = body?.querySelector<HTMLElement>('.yfm');

        if (!card || !content || !body || !text) {
            return undefined;
        }

        const title = content.querySelector<HTMLElement>('.pc-content__title');
        const buttons = actionsBelow
            ? content.querySelector<HTMLElement>('.pc-content__buttons')
            : null;

        const fitDescription = () => {
            const maxHeight = parseFloat(getComputedStyle(card).maxHeight);
            const {paddingTop, paddingBottom} = getComputedStyle(content);
            const {marginTop, marginBottom} = getComputedStyle(body);
            const availableHeight = Math.max(
                0,
                maxHeight -
                    parseFloat(paddingTop) -
                    parseFloat(paddingBottom) -
                    getOuterHeight(title) -
                    getOuterHeight(buttons) -
                    parseFloat(marginTop) -
                    parseFloat(marginBottom),
            );
            const lineHeight = parseFloat(getComputedStyle(text).lineHeight);

            if (!Number.isFinite(availableHeight) || !lineHeight) {
                text.removeAttribute('data-promo-banner-clamped');
                text.style.removeProperty('--pc-promo-banner-description-height');
                text.style.removeProperty('--pc-promo-banner-description-lines');
                return;
            }

            if (
                !text.hasAttribute('data-promo-banner-clamped') &&
                body.getBoundingClientRect().height <= availableHeight
            ) {
                return;
            }

            text.setAttribute('data-promo-banner-clamped', '');
            text.style.setProperty('--pc-promo-banner-description-height', `${availableHeight}px`);
            text.style.setProperty(
                '--pc-promo-banner-description-lines',
                String(Math.max(1, Math.floor(availableHeight / lineHeight))),
            );
        };

        fitDescription();
        const observer =
            typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fitDescription);
        for (const element of [content, title, buttons]) {
            if (element) {
                observer?.observe(element);
            }
        }
        window.addEventListener('resize', fitDescription);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', fitDescription);
        };
    });
}
