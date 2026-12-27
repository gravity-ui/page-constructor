import * as React from 'react';

import type {Locator, Page} from '@playwright/test';

import {expect, test} from '../../../../playwright/core';
import {Theme} from '../../../models';
import PromoBannerL from '../PromoBannerL';
import PromoBannerM from '../PromoBannerM';
import {
    getBackgroundVariants,
    largeDefaultArgs,
    largeStoryData,
    mediumDefaultArgs,
    mediumStoryData,
    prepareExample,
    prepareVariants,
} from '../__stories__/exampleData';
import {
    LargeComparison,
    LargeExample,
    MediumComparison,
    MediumExample,
} from '../__stories__/examples';
import type {PromoBannerContentSize, PromoBannerLProps} from '../types';

const title = 'Tell a story and build a narrative';
const description =
    '<p>We are all storytellers. Stories are a powerful way to communicate ideas and share information. The right story can lead to a better <a href="/understanding">understanding</a> of a situation, make us laugh, or even inspire us to do something in the future.</p>';
const paletteDescription =
    '<p>A <strong>story</strong> with <a href="/details">more details</a>.</p>';
const buttons: NonNullable<PromoBannerLProps['buttons']> = [
    {text: 'Learn more', url: '/learn', theme: 'action'},
    {text: 'Learn more', url: '/details', theme: 'outlined'},
];
const contrastButtons: NonNullable<PromoBannerLProps['buttons']> = [
    {...buttons[0], theme: 'normal-contrast'},
    {...buttons[1], theme: 'outlined-contrast'},
];
const brandButtons: NonNullable<PromoBannerLProps['buttons']> = [contrastButtons[0], buttons[1]];
const waitForFonts = (page: Page) =>
    page.evaluate(async () => {
        await document.fonts.ready;
    });
const isTextClipped = (text: Locator) =>
    text.evaluate((element) => element.scrollHeight > element.clientHeight);
const tokenColor = (scope: Locator, token: string) =>
    scope.evaluate((element, name) => {
        const probe = document.createElement('span');
        probe.style.color = `var(${name})`;
        element.appendChild(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, token);

const contentSizes: PromoBannerContentSize[] = ['xl', 'l', 'm', 's'];

test.describe('PromoBanner', () => {
    for (const width of [1440, 768, 375]) {
        test(`medium small content at ${width}px`, async ({mount, expectScreenshot, page}) => {
            await page.setViewportSize({width, height: 1000});
            const component = await mount(
                <div style={{maxWidth: 1328}}>
                    <MediumExample
                        contentSize="s"
                        title={title}
                        description={description}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                    />
                </div>,
            );

            await waitForFonts(page);
            for (const button of await component.locator('.pc-button-block').all()) {
                await expect(button).toHaveCSS('height', '44px');
                await expect(button).toHaveCSS('font-size', '15px');
            }
            await expect(component.locator('.pc-title-item')).toHaveCSS('font-size', '20px');
            await expectScreenshot();
        });

        test(`medium layout at ${width}px`, async ({mount, expectScreenshot, page}) => {
            await page.setViewportSize({width, height: 1000});
            const component = await mount(<MediumExample {...prepareExample(mediumDefaultArgs)} />);

            await waitForFonts(page);
            const card = await component.locator('.pc-promo-banner__card').boundingBox();
            const media = await component.locator('.pc-promo-banner__media picture').boundingBox();
            const heading = await component.locator('.pc-title-item').boundingBox();
            const actions = await component.locator('.pc-content__buttons').boundingBox();

            if (!card || !media || !heading || !actions) {
                throw new Error('Medium banner layout was not rendered');
            }

            expect(media.width).toBe(media.height);
            if (width >= 1081) {
                expect(media.height).toBe(card.height - 8);
                expect(heading.x).toBe(media.x + media.width + 36);
                expect(actions.x).toBeGreaterThan(heading.x + heading.width);
                expect(actions.y + actions.height / 2).toBe(card.y + card.height / 2);
            } else {
                expect(media.width).toBe(104);
                expect(media.x - card.x).toBe(32);
                expect(media.y - card.y).toBe(32);
                expect(heading.y - media.y - media.height).toBe(32);
                expect(actions.y).toBeGreaterThan(heading.y + heading.height);
            }

            await expect(component.locator('.pc-title-item')).toHaveCSS(
                'font-size',
                width < 577 ? '28px' : '32px',
            );
            await expectScreenshot();
        });
    }

    test('medium title-only content aligns with the actions at each breakpoint', async ({
        mount,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{maxWidth: 1328}}>
                {contentSizes.map((contentSize) => (
                    <div key={contentSize}>
                        <PromoBannerM
                            contentSize={contentSize}
                            title="A short title"
                            image={{src: '/story-assets/img_8-12_light.png'}}
                            buttons={buttons}
                        />
                        <PromoBannerM
                            contentSize={contentSize}
                            title="A short title"
                            image={false}
                            buttons={buttons}
                        />
                    </div>
                ))}
            </div>,
        );

        await waitForFonts(page);
        const banners = await component.locator('.pc-promo-banner').all();
        for (const banner of banners) {
            const centers = await banner.evaluate((element) => {
                const center = (selector: string) => {
                    const box = element.querySelector(selector)?.getBoundingClientRect();
                    return box && box.y + box.height / 2;
                };

                return {
                    card: center('.pc-promo-banner__card'),
                    title: center('.pc-title-item'),
                    buttons: center('.pc-content__buttons'),
                };
            });

            expect(centers.title).toBe(centers.card);
            expect(centers.buttons).toBe(centers.card);
        }

        for (const width of [768, 375]) {
            await page.setViewportSize({width, height: 1000});
            for (const banner of banners) {
                const card = await banner.locator('.pc-promo-banner__card').boundingBox();
                const heading = await banner.locator('.pc-title-item').boundingBox();
                const actions = await banner.locator('.pc-content__buttons').boundingBox();

                if (!card || !heading || !actions) {
                    throw new Error('Medium title-only banner was not rendered');
                }

                expect(heading.x - card.x).toBe(32);
                expect(actions.x).toBe(heading.x);
            }
        }
    });

    test('medium long content is clipped to three title lines on desktop', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <PromoBannerM
                title={`${title} `.repeat(8)}
                description={`<p>${'A longer description for the banner. '.repeat(60)}</p>`}
                image={{src: '/story-assets/img_8-12_light.png'}}
                buttons={buttons}
            />,
        );

        await waitForFonts(page);
        for (const width of [1440, 1081, 1080, 375]) {
            await page.setViewportSize({width, height: 1000});
            const isDesktop = width >= 1081;
            const cardElement = component.locator('.pc-promo-banner__card');
            const headingElement = component.locator('.pc-title-item');
            const descriptionText = component.locator('.pc-content__text .yfm');
            await expect(cardElement).toHaveCSS('max-height', isDesktop ? '308px' : 'none');
            await expect.poll(() => isTextClipped(descriptionText)).toBe(isDesktop);
            expect(await isTextClipped(headingElement)).toBe(isDesktop);
            const card = await cardElement.boundingBox();
            const heading = await headingElement.boundingBox();
            const actions = await component.locator('.pc-content__buttons').boundingBox();

            if (!card || !heading || !actions) {
                throw new Error('Medium long content was not rendered');
            }

            if (isDesktop) {
                expect(card.height).toBeLessThanOrEqual(308);
                expect(heading.y - card.y).toBe(32);
                expect(heading.height).toBe(120);
                expect(actions.y + actions.height).toBeLessThan(card.y + card.height);
                await expect
                    .poll(async () => {
                        const picture = await component
                            .locator('.pc-promo-banner__media picture')
                            .boundingBox();
                        return picture && [picture.width, picture.height];
                    })
                    .toEqual([card.height - 8, card.height - 8]);
            } else {
                expect(card.height).toBeGreaterThan(308);
                expect(heading.y - card.y).toBe(168);
                expect(heading.height).toBeGreaterThan(120);
            }
        }
    });

    test('medium image settings preserve compact layout across the breakpoint', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <div style={{maxWidth: 1328}}>
                {[true, false].map((hasRadius) => (
                    <PromoBannerM
                        key={String(hasRadius)}
                        title={title}
                        description={description}
                        image={{
                            src: '/story-assets/img_8-12_light.png',
                            hasPadding: false,
                            hasRadius,
                        }}
                        buttons={buttons}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        for (const width of [1440, 1081, 1080, 768, 375]) {
            await page.setViewportSize({width, height: 1000});
            for (const [index, banner] of (
                await component.locator('.pc-promo-banner').all()
            ).entries()) {
                await expect
                    .poll(() =>
                        banner.evaluate((element) => {
                            const card = element.querySelector('.pc-promo-banner__card');
                            const picture = element.querySelector('picture');
                            const cardBox = card?.getBoundingClientRect();
                            const pictureBox = picture?.getBoundingClientRect();

                            return Boolean(
                                cardBox &&
                                    pictureBox &&
                                    pictureBox.width === pictureBox.height &&
                                    pictureBox.height ===
                                        (window.innerWidth >= 1081 ? cardBox.height : 104),
                            );
                        }),
                    )
                    .toBe(true);
                const card = await banner.locator('.pc-promo-banner__card').boundingBox();
                const picture = await banner.locator('picture').boundingBox();
                const content = await banner.locator('.pc-promo-banner__content').boundingBox();

                if (!card || !picture || !content) {
                    throw new Error('Medium layout was not rendered');
                }

                expect(picture.width).toBe(picture.height);
                if (width >= 1081) {
                    expect(picture.height).toBe(card.height);
                    expect(picture.x + picture.width).toBe(content.x);
                } else {
                    expect(picture.width).toBe(104);
                    expect(picture.x - card.x).toBe(32);
                    expect(picture.y - card.y).toBe(32);
                    expect(picture.y + picture.height).toBe(content.y);
                    await expect(banner.locator('picture')).toHaveCSS(
                        'border-radius',
                        index === 0 ? '20px' : '0px',
                    );
                }
            }
        }

        await component.evaluate((element) => {
            element.style.setProperty('--pc-border-radius', '32px');
            element.style.setProperty('--pc-image-padding', '8px');
        });
        await expect(component.locator('picture').first()).toHaveCSS('border-radius', '24px');
        await expect(component.locator('picture').nth(1)).toHaveCSS('border-radius', '0px');
    });

    for (const contentSize of contentSizes) {
        test(`${contentSize} desktop layout`, async ({mount, expectScreenshot, page}) => {
            await page.setViewportSize({width: 1440, height: 900});
            const component = await mount(
                <div style={{width: 1328}}>
                    {contentSize === 'l' ? (
                        <LargeExample {...prepareExample(largeDefaultArgs)} />
                    ) : (
                        <LargeExample
                            contentSize={contentSize}
                            title={title}
                            description={description}
                            image={{src: '/story-assets/img_8-12_light.png'}}
                            buttons={buttons}
                        />
                    )}
                </div>,
            );

            await waitForFonts(page);
            const card = await component.locator('.pc-promo-banner__card').boundingBox();
            const content = await component.locator('.pc-promo-banner__content').boundingBox();
            const media = await component.locator('.pc-promo-banner__media').boundingBox();

            if (!card || !content || !media) {
                throw new Error('Banner layout was not rendered');
            }

            expect(Math.round(content.width)).toBe(Math.round(media.width));
            expect(Math.round(media.height)).toBe(Math.round(card.height));
            expect(content.x + content.width).toBe(media.x);
            await expect(component.locator('.pc-content__buttons .pc-button-block')).toHaveCount(
                contentSize === 'l' ? 1 : 2,
            );
            await expect(component.locator('.pc-content__text .yfm')).not.toHaveAttribute(
                'data-pc-description-clamped',
                '',
            );
            const titleText = component.locator('.pc-title-item .yfm');
            await expect(titleText).toHaveCSS('font-family', /^Inter,/);
            const weightToken =
                contentSize === 's'
                    ? '--g-text-header-font-weight'
                    : '--g-text-display-font-weight';
            const titleWeight = await titleText.evaluate(
                (element, token) => getComputedStyle(element).getPropertyValue(token).trim(),
                weightToken,
            );
            await expect(titleText).toHaveCSS('font-weight', titleWeight);
            await expectScreenshot({
                skipTheme: contentSize === 'l' ? undefined : 'dark',
            });

            await component.evaluate((element, token) => {
                element.style.setProperty('--g-font-family-sans', 'Georgia, serif');
                element.style.setProperty(token, '700');
            }, weightToken);
            await expect(titleText).toHaveCSS('font-family', 'Georgia, serif');
            await expect(titleText).toHaveCSS('font-weight', '700');
        });
    }

    test('short content stays aligned to the top in every content size', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 1328}}>
                {contentSizes.map((contentSize) => (
                    <PromoBannerL
                        key={contentSize}
                        contentSize={contentSize}
                        title="A short title"
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        qa={`banner-${contentSize}`}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        for (const contentSize of contentSizes) {
            const banner = component.locator(`[data-qa="banner-${contentSize}"]`);
            const card = await banner.locator('.pc-promo-banner__card').boundingBox();
            const heading = await banner.locator('.pc-title-item').boundingBox();

            if (!card || !heading) {
                throw new Error('Short banner content was not rendered');
            }

            expect(card.height).toBe(208);
            expect(heading.y - card.y).toBe(64);
        }
    });

    test('large banner truncates long text and keeps actions visible in every content size', async ({
        mount,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 'calc(100vw - 40px)'}}>
                {contentSizes.map((contentSize) => (
                    <PromoBannerL
                        key={contentSize}
                        contentSize={contentSize}
                        title={`${title} `.repeat(8)}
                        description={`<p>${'A longer description for the banner. '.repeat(60)}</p>`}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                        qa={`banner-${contentSize}`}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        for (const width of [1440, 936, 880, 879, 375]) {
            await page.setViewportSize({width, height: 1000});
            const isDesktop = await page.evaluate(
                () => window.matchMedia('(min-width: 880px)').matches,
            );
            for (const contentSize of contentSizes) {
                const card = component.locator(`[data-qa="banner-${contentSize}-card"]`);
                const descriptionText = card.locator('.pc-content__text .yfm');
                await expect.poll(() => isTextClipped(descriptionText)).toBe(isDesktop);
                const geometry = await card.evaluate((element) => ({
                    cardBottom: element.getBoundingClientRect().bottom,
                    cardHeight: element.getBoundingClientRect().height,
                    actionsBottom: element
                        .querySelector('.pc-content__buttons')
                        ?.getBoundingClientRect().bottom,
                }));

                if (isDesktop) {
                    expect(geometry.cardHeight).toBeLessThanOrEqual(472);
                    const titleLines = await card.locator('.pc-title-item').evaluate((element) => {
                        const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
                        return element.getBoundingClientRect().height / lineHeight;
                    });
                    expect(titleLines).toBe(3);
                } else {
                    expect(geometry.cardHeight).toBeGreaterThan(472);
                }
                expect(geometry.actionsBottom).toBeDefined();
                expect(geometry.actionsBottom).toBeLessThan(geometry.cardBottom);
            }
        }
    });

    test('mobile reverse layout', async ({mount, expectScreenshot, page}) => {
        await page.setViewportSize({width: 415, height: 900});
        const component = await mount(
            <div style={{width: 375}}>
                <LargeExample
                    contentSize="s"
                    title={title}
                    description={description}
                    image={{src: '/story-assets/img_8-12_light.png'}}
                    position="reverse"
                    buttons={buttons}
                />
            </div>,
        );

        const content = await component.locator('.pc-promo-banner__content').boundingBox();
        const media = await component.locator('.pc-promo-banner__media').boundingBox();

        if (!content || !media) {
            throw new Error('Mobile banner layout was not rendered');
        }

        expect(media.y).toBeGreaterThanOrEqual(content.y + content.height);
        await waitForFonts(page);
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('background palettes and custom button overrides are respected', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        const component = await mount(
            <div style={{width: 1328}}>
                <PromoBannerM
                    image={false}
                    title="Brand"
                    background="brand"
                    buttons={[{text: 'Brand action', url: '/brand'}]}
                    qa="brand-banner"
                />
                <PromoBannerM
                    image={false}
                    title="Custom"
                    background="#e9b8ff"
                    buttons={[{text: 'Custom action', url: '/custom', theme: 'normal-contrast'}]}
                    qa="custom-banner"
                />
                <PromoBannerM
                    image={false}
                    title="Outline"
                    background="outline"
                    style={{'--g-color-line-generic': '#aabbcc'} as React.CSSProperties}
                    qa="outline-banner"
                />
            </div>,
        );

        await expect(
            component.locator('[data-qa="brand-banner"] .pc-content__title .yfm'),
        ).toHaveCSS('color', await tokenColor(component, '--g-color-text-primary'));
        await expect(component.locator('[data-qa="custom-banner-card"]')).toHaveCSS(
            'color',
            await component.evaluate((element) => getComputedStyle(element).color),
        );
        await expect(component.locator('[data-qa="brand-banner"]')).toHaveClass(
            /pc-promo-banner_background_brand/,
        );
        await expect(component.locator('[data-qa="brand-banner"] .pc-button-block')).toHaveClass(
            /pc-button-block_theme_normal\b/,
        );
        await expect(component.locator('[data-qa="custom-banner"] .pc-button-block')).toHaveClass(
            /pc-button-block_theme_normal-contrast/,
        );
        await expect(component.locator('[data-qa="outline-banner-card"]')).toHaveCSS(
            'background-color',
            'rgba(0, 0, 0, 0)',
        );
        await expect(component.locator('[data-qa="outline-banner-card"]')).toHaveCSS(
            'box-shadow',
            'rgb(170, 187, 204) 0px 0px 0px 1px inset',
        );

        const themeCases = [
            ['light', Theme.Dark, 'rgb(231, 235, 244)'],
            ['dark', Theme.Light, 'rgb(0, 0, 0)'],
            ['default', Theme.Light, 'rgb(231, 235, 244)'],
            ['default', Theme.Dark, 'rgb(38, 38, 38)'],
        ] as const;
        const textTokens = {
            default: '--g-color-text-primary',
            light: '--g-color-text-dark-primary',
            dark: '--g-color-text-light-primary',
        };
        for (const [theme, pageTheme, baseColor] of themeCases) {
            await page.emulateMedia({colorScheme: pageTheme});
            await expect(page.locator('body')).toHaveClass(
                new RegExp(`\\bg-root_theme_${pageTheme}\\b`),
            );
            const backgrounds = {
                base: undefined,
                contrast: 'contrast',
                brand: 'brand',
                custom: '#e9b8ff',
            } as const;
            const paletteButtons = [contrastButtons[0]] as const;
            await component.update(
                <div style={{width: 1328}}>
                    {Object.entries(backgrounds).map(([name, background]) => (
                        <div key={name}>
                            <MediumExample
                                image={false}
                                title={name}
                                description={paletteDescription}
                                background={background}
                                theme={theme}
                                buttons={paletteButtons}
                                qa={`${name}-m`}
                            />
                            <LargeExample
                                image={{src: '/story-assets/img_8-12_light.png'}}
                                title={name}
                                description={paletteDescription}
                                background={background}
                                theme={theme}
                                buttons={paletteButtons}
                                qa={`${name}-l`}
                            />
                        </div>
                    ))}
                </div>,
            );

            const textColor = await tokenColor(component, textTokens[theme]);
            const darkPrimary = await tokenColor(component, '--g-color-text-dark-primary');
            const buttonBackground = await tokenColor(component, '--g-color-base-contrast-light');
            const backgroundColors = {
                base: baseColor,
                contrast: await tokenColor(component, '--pc-color-base-contrast'),
                brand: await tokenColor(component, '--g-color-base-brand'),
                custom: 'rgb(233, 184, 255)',
            };
            for (const [name, backgroundColor] of Object.entries(backgroundColors)) {
                const expectedTextColor =
                    theme === 'dark' && (name === 'base' || name === 'contrast')
                        ? 'rgb(255, 255, 255)'
                        : textColor;
                for (const size of ['m', 'l']) {
                    const banner = component.locator(`[data-qa="${name}-${size}"]`);
                    await expect(banner.locator('.pc-promo-banner__card')).toHaveCSS(
                        'background-color',
                        backgroundColor,
                    );
                    await expect(banner.locator('.pc-content__title .yfm')).toHaveCSS(
                        'color',
                        expectedTextColor,
                    );
                    await expect(banner.locator('.pc-content__text strong')).toHaveCSS(
                        'color',
                        expectedTextColor,
                    );
                    const button = banner.locator('.pc-button-block');
                    await expect(button).toHaveCSS('color', darkPrimary);
                    await expect
                        .poll(() =>
                            button.evaluate(
                                (element) => getComputedStyle(element, '::before').backgroundColor,
                            ),
                        )
                        .toBe(buttonBackground);
                }
            }
        }
    });

    test('large background examples render a legible brand variant', async ({
        mount,
        expectScreenshot,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 3200});
        const component = await mount(
            <div style={{width: 1328}}>
                <LargeComparison
                    variants={prepareVariants(getBackgroundVariants(largeStoryData))}
                />
            </div>,
        );
        const brand = component.locator('.pc-promo-banner_background_brand');
        const button = brand.locator('.pc-button-block');
        await expect(button).toHaveClass(/pc-button-block_theme_normal-contrast/);
        await expect(button).toHaveCSS(
            'color',
            await tokenColor(component, '--g-color-text-dark-primary'),
        );
        const lightTextColor = await tokenColor(component, '--g-color-text-light-primary');
        await expect(brand.locator('.pc-content__title .yfm')).toHaveCSS('color', lightTextColor);
        await expect(brand.locator('.pc-content__text .yfm')).toHaveCSS('color', lightTextColor);

        await waitForFonts(page);
        await expectScreenshot({screenshotName: 'PromoBanner L Background'});
    });

    test('medium background examples and palette changes', async ({
        mount,
        expectScreenshot,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 1328}}>
                <PromoBannerM
                    image={false}
                    title="Base"
                    description={paletteDescription}
                    buttons={buttons}
                    qa="base"
                />
                <PromoBannerM
                    image={false}
                    title="Contrast"
                    description={paletteDescription}
                    background="contrast"
                    theme="dark"
                    buttons={contrastButtons}
                    qa="contrast"
                />
                <div
                    style={
                        {
                            '--g-color-base-brand': '#ffdb4d',
                            '--g-color-text-brand-contrast': '#1b1400',
                        } as React.CSSProperties
                    }
                >
                    <PromoBannerM
                        image={false}
                        title="Brand"
                        description={paletteDescription}
                        background="brand"
                        buttons={brandButtons}
                        qa="brand"
                    />
                </div>
                <PromoBannerM
                    image={false}
                    title="Custom"
                    description={paletteDescription}
                    background={{
                        light: '#e9b8ff',
                        dark: '#382345',
                    }}
                    buttons={[
                        {text: 'Learn more', url: '/learn'},
                        {...buttons[1], theme: 'flat'},
                    ]}
                    qa="custom"
                />
            </div>,
        );
        const cards = component.locator('.pc-promo-banner__card');
        const cardGeometry = () =>
            cards.evaluateAll((elements) =>
                elements.map((card) => {
                    const {x, y, width, height} = card.getBoundingClientRect();
                    return {x, y, width, height};
                }),
            );

        await expect(cards).toHaveCount(4);
        await waitForFonts(page);
        const initialGeometry = await cardGeometry();

        for (const theme of [Theme.Light, Theme.Dark, Theme.Light]) {
            await page.emulateMedia({colorScheme: theme});
            await expect(page.locator('body')).toHaveClass(
                new RegExp(`\\bg-root_theme_${theme}\\b`),
            );
            const isDark = theme === Theme.Dark;
            await expect(component.locator('[data-qa="base"] .pc-content')).toHaveClass(
                /pc-content_theme_default/,
            );
            await expect(component.locator('[data-qa="contrast"] .pc-content')).toHaveClass(
                /pc-content_theme_dark/,
            );
            await expect(component.locator('[data-qa="base-card"]')).toHaveCSS(
                'background-color',
                await tokenColor(component, '--pc-color-base-neutral'),
            );
            const baseTextColor = await tokenColor(component, '--g-color-text-primary');
            await expect(component.locator('[data-qa="base"] .pc-content__title .yfm')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="base"] .pc-content__text strong')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="contrast-card"]')).toHaveCSS(
                'background-color',
                await tokenColor(component, '--pc-color-base-contrast'),
            );
            await expect(
                component.locator('[data-qa="contrast"] .pc-content__title .yfm'),
            ).toHaveCSS('color', 'rgb(255, 255, 255)');
            await expect(
                component.locator('[data-qa="contrast"] .pc-content__text strong'),
            ).toHaveCSS('color', 'rgb(255, 255, 255)');
            await expect(component.locator('[data-qa="base"] .pc-button-block').nth(1)).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(
                component.locator('[data-qa="contrast"] .pc-button-block').nth(1),
            ).toHaveCSS('color', 'rgb(255, 255, 255)');
            await expect(component.locator('[data-qa="brand-card"]')).toHaveCSS(
                'background-color',
                'rgb(255, 219, 77)',
            );
            await expect(component.locator('[data-qa="brand"] .pc-content__title .yfm')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="brand"] .pc-content__text strong')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="custom-card"]')).toHaveCSS(
                'background-color',
                isDark ? 'rgb(56, 35, 69)' : 'rgb(233, 184, 255)',
            );
            await expect(component.locator('[data-qa="custom"] .pc-content__title .yfm')).toHaveCSS(
                'color',
                await tokenColor(component, '--g-color-text-primary'),
            );
            await expect(
                component.locator('[data-qa="custom"] .pc-content__text strong'),
            ).toHaveCSS('color', await tokenColor(component, '--g-color-text-primary'));
            await expect(
                component.locator('[data-qa="custom"] .pc-button-block').first(),
            ).toHaveClass(/pc-button-block_theme_normal\b/);
            await expect(
                component.locator('[data-qa="custom"] .pc-button-block').nth(1),
            ).toHaveClass(/pc-button-block_theme_flat/);
            expect(await cardGeometry()).toEqual(initialGeometry);
        }

        await component.unmount();
        await page.setViewportSize({width: 1440, height: 1800});
        await mount(
            <div style={{width: 1328}}>
                <MediumComparison
                    variants={prepareVariants(getBackgroundVariants(mediumStoryData))}
                />
            </div>,
        );
        await waitForFonts(page);
        await expectScreenshot({screenshotName: 'PromoBanner M Background'});
    });

    test('background variants preserve card geometry', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        const backgrounds = [
            'base',
            'contrast',
            'brand',
            'outline',
            '#e9b8ff',
            {light: '#e9b8ff', dark: '#382345'},
        ] as const;
        const component = await mount(
            <div style={{width: 1328}}>
                {backgrounds.map((background, index) => (
                    <PromoBannerL
                        key={index}
                        title={title}
                        description={description}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                        background={background}
                        qa={typeof background === 'object' ? 'themed-background' : undefined}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        const geometry = await component.locator('.pc-promo-banner__card').evaluateAll((cards) =>
            cards.map((card) => {
                const content = card.querySelector('.pc-promo-banner__content');
                const media = card.querySelector('.pc-promo-banner__media');
                const button = card.querySelector('.pc-button-block');
                const cardRect = card.getBoundingClientRect();
                const buttonRect = button?.getBoundingClientRect();

                return {
                    cardHeight: cardRect.height,
                    contentWidth: content?.getBoundingClientRect().width,
                    mediaWidth: media?.getBoundingClientRect().width,
                    buttonX: buttonRect && buttonRect.x - cardRect.x,
                    buttonY: buttonRect && buttonRect.y - cardRect.y,
                    buttonWidth: buttonRect?.width,
                    buttonHeight: buttonRect?.height,
                };
            }),
        );

        for (const item of geometry.slice(1)) {
            expect(item).toEqual(geometry[0]);
        }

        for (const theme of [Theme.Dark, Theme.Light]) {
            await page.emulateMedia({colorScheme: theme});
            await expect(page.locator('body')).toHaveClass(
                new RegExp(`\\bg-root_theme_${theme}\\b`),
            );
            await expect(
                component.locator('.pc-promo-banner_background_base .pc-promo-banner__card'),
            ).toHaveCSS('background-color', await tokenColor(component, '--pc-color-base-neutral'));
            await expect(
                component.locator('.pc-promo-banner_background_contrast .pc-promo-banner__card'),
            ).toHaveCSS(
                'background-color',
                await tokenColor(component, '--pc-color-base-contrast'),
            );
        }

        const overrides = [
            ['base', '--pc-color-base-neutral', 'rgb(17, 34, 51)'],
            ['contrast', '--pc-color-base-contrast', 'rgb(68, 85, 102)'],
            ['brand', '--g-color-base-brand', 'rgb(119, 136, 153)'],
            ['outline', '--g-color-line-generic', 'rgb(170, 187, 204)'],
        ] as const;

        for (const [preset, variable, color] of overrides) {
            const banner = component.locator(`.pc-promo-banner_background_${preset}`);
            await banner.evaluate(
                (element, value) => element.style.setProperty(value.variable, value.color),
                {variable, color},
            );
            const card = banner.locator('.pc-promo-banner__card');
            if (preset === 'outline') {
                await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
                await expect(card).toHaveCSS('box-shadow', `${color} 0px 0px 0px 1px inset`);
            } else {
                await expect(card).toHaveCSS('background-color', color);
            }
        }
    });

    for (const contentSize of contentSizes) {
        test(`${contentSize} disabling image radius also removes padding`, async ({
            mount,
            page,
        }) => {
            await page.setViewportSize({width: 1440, height: 900});
            const component = await mount(
                <PromoBannerL
                    contentSize={contentSize}
                    title={title}
                    image={{
                        src: '/story-assets/img_8-12_light.png',
                        hasPadding: true,
                        hasRadius: false,
                    }}
                />,
            );

            await waitForFonts(page);
            await expect(component.locator('.pc-promo-banner__media picture')).toHaveCSS(
                'border-top-left-radius',
                '0px',
            );
            expect(
                await component.locator('.pc-promo-banner__media picture').boundingBox(),
            ).toEqual(await component.locator('.pc-promo-banner__media').boundingBox());
        });
    }
});
