import * as React from 'react';

const clampedAttribute = 'data-pc-description-clamped';
const heightProperty = '--pc-description-max-height';
const linesProperty = '--pc-description-max-lines';

interface DescriptionLimitOptions {
    paddingContainerSelector?: string;
    actionsBelow?: boolean;
}

function getVerticalMargin(element: HTMLElement) {
    const {marginTop, marginBottom} = getComputedStyle(element);
    return parseFloat(marginTop) + parseFloat(marginBottom);
}

function getOuterHeight(element: HTMLElement | null) {
    return element ? element.getBoundingClientRect().height + getVerticalMargin(element) : 0;
}

export function useDescriptionLimit(
    cardRef: React.RefObject<HTMLElement>,
    {paddingContainerSelector, actionsBelow = false}: DescriptionLimitOptions = {},
) {
    React.useEffect(() => {
        const card = cardRef.current;
        if (!card) {
            return undefined;
        }

        const paddingContainer = paddingContainerSelector
            ? (card.querySelector<HTMLElement>(paddingContainerSelector) ?? card)
            : card;
        const descriptions = Array.from(card.querySelectorAll<HTMLElement>('.pc-content')).flatMap(
            (content) => {
                const body = content.querySelector<HTMLElement>('.pc-content__text');
                const text = body?.querySelector<HTMLElement>('.yfm');
                const title = content.querySelector<HTMLElement>('.pc-content__title');
                const buttons = actionsBelow
                    ? content.querySelector<HTMLElement>('.pc-content__buttons')
                    : null;

                return body && text ? [{body, text, title, buttons}] : [];
            },
        );
        if (!descriptions.length) {
            return undefined;
        }

        const fitDescriptions = () => {
            const {maxHeight} = getComputedStyle(card);
            const {paddingTop, paddingBottom} = getComputedStyle(paddingContainer);
            const innerHeight =
                parseFloat(maxHeight) - parseFloat(paddingTop) - parseFloat(paddingBottom);

            for (const {body, text, title, buttons} of descriptions) {
                const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
                if (!Number.isFinite(innerHeight) || !lineHeight) {
                    text.removeAttribute(clampedAttribute);
                    text.style.removeProperty(heightProperty);
                    text.style.removeProperty(linesProperty);
                    continue;
                }

                const availableHeight = Math.max(
                    0,
                    innerHeight -
                        getOuterHeight(title) -
                        getOuterHeight(buttons) -
                        getVerticalMargin(body),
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
        if (paddingContainer !== card) {
            observer?.observe(paddingContainer);
        }
        for (const {body, title, buttons} of descriptions) {
            for (const element of [body, title, buttons]) {
                if (element) {
                    observer?.observe(element);
                }
            }
        }
        window.addEventListener('resize', fitDescriptions);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', fitDescriptions);
        };
    });
}
