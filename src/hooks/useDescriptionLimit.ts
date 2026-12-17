import * as React from 'react';

const clampedAttribute = 'data-pc-description-clamped';
const heightProperty = '--pc-description-max-height';
const linesProperty = '--pc-description-max-lines';

function getVerticalMargin(element: HTMLElement) {
    const {marginTop, marginBottom} = getComputedStyle(element);
    return parseFloat(marginTop) + parseFloat(marginBottom);
}

export function useDescriptionLimit(cardRef: React.RefObject<HTMLElement>) {
    React.useEffect(() => {
        const card = cardRef.current;
        if (!card) {
            return undefined;
        }

        const descriptions = Array.from(card.querySelectorAll<HTMLElement>('.pc-content')).flatMap(
            (content) => {
                const body = content.querySelector<HTMLElement>('.pc-content__text');
                const text = body?.querySelector<HTMLElement>('.yfm');
                const title = content.querySelector<HTMLElement>('.pc-content__title');
                return body && text ? [{body, text, title}] : [];
            },
        );

        const fitDescriptions = () => {
            const {maxHeight, paddingTop, paddingBottom} = getComputedStyle(card);
            const innerHeight =
                parseFloat(maxHeight) - parseFloat(paddingTop) - parseFloat(paddingBottom);

            for (const {body, text, title} of descriptions) {
                const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
                if (!Number.isFinite(innerHeight) || !lineHeight) {
                    text.removeAttribute(clampedAttribute);
                    text.style.removeProperty(heightProperty);
                    text.style.removeProperty(linesProperty);
                    continue;
                }

                const titleHeight = title
                    ? title.getBoundingClientRect().height + getVerticalMargin(title)
                    : 0;
                const availableHeight = Math.max(
                    0,
                    innerHeight - titleHeight - getVerticalMargin(body),
                );
                if (
                    !text.hasAttribute(clampedAttribute) &&
                    body.getBoundingClientRect().height <= availableHeight
                ) {
                    continue;
                }

                text.setAttribute(clampedAttribute, '');
                text.style.setProperty(heightProperty, `${availableHeight}px`);
                text.style.setProperty(
                    linesProperty,
                    String(Math.max(1, Math.floor(availableHeight / lineHeight))),
                );
            }
        };

        fitDescriptions();
        const observer =
            typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fitDescriptions);
        observer?.observe(card);
        for (const {body, title} of descriptions) {
            observer?.observe(body);
            if (title) {
                observer?.observe(title);
            }
        }
        window.addEventListener('resize', fitDescriptions);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', fitDescriptions);
        };
    });
}
