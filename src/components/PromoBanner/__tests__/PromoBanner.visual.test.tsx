import * as React from 'react';

import type {Page} from '@playwright/test';

import {expect, test} from '../../../../playwright/core';
import {Theme} from '../../../models';
import PromoBanner from '../PromoBanner';
import type {PromoBannerProps, PromoBannerSize} from '../types';

const title = 'Tell a story and build a narrative';
const description =
    '<p>We are all storytellers. Stories are a powerful way to communicate ideas and share information. The right story can lead to a better <a href="/understanding">understanding</a> of a situation, make us laugh, or even inspire us to do something in the future.</p>';
const paletteDescription =
    '<p>A <strong>story</strong> with <a href="/details">more details</a>.</p>';
const buttons: NonNullable<PromoBannerProps['buttons']> = [
    {text: 'Learn more', url: '/learn'},
    {text: 'Learn more', url: '/details'},
];
const designTheme = {
    '--g-color-base-brand': '#2a9fff',
    '--g-color-base-brand-hover': '#1b8add',
    '--g-color-text-brand-contrast': '#fff',
} as React.CSSProperties;
const waitForFonts = (page: Page) =>
    page.evaluate(async () => {
        await document.fonts.ready;
    });

const sizes: PromoBannerSize[] = ['l', 'm', 's'];

test.describe('PromoBanner', () => {
    for (const size of sizes) {
        test(`${size} desktop layout`, async ({mount, expectScreenshot, page}) => {
            await page.setViewportSize({width: 1440, height: 900});
            const component = await mount(
                <div style={{width: 1328, ...designTheme}}>
                    <PromoBanner
                        size={size}
                        title={title}
                        description={description}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                    />
                </div>,
            );

            const card = await component.locator('.pc-promo-banner__card').boundingBox();
            const content = await component.locator('.pc-promo-banner__content').boundingBox();
            const media = await component.locator('.pc-promo-banner__media').boundingBox();

            if (!card || !content || !media) {
                throw new Error('Banner layout was not rendered');
            }

            expect(Math.round(content.width)).toBe(Math.round(media.width));
            expect(Math.round(media.height)).toBe(Math.round(card.height));
            expect(content.x + content.width).toBe(media.x);
            await expect(component.locator('.pc-content__buttons .pc-button-block')).toHaveCount(2);
            await waitForFonts(page);
            const titleText = component.locator('.pc-title-item .yfm');
            await expect(titleText).toHaveCSS('font-family', /^Inter,/);
            await expect(titleText).toHaveCSS('font-weight', '600');
            await expectScreenshot({
                skipTheme: size === 'l' ? undefined : 'dark',
            });

            await component.evaluate((element) => {
                element.style.setProperty('--g-text-display-font-family', 'Georgia, serif');
                element.style.setProperty('--g-text-display-font-weight', '700');
                element.style.setProperty('--g-text-header-font-weight', '400');
            });
            await expect(titleText).toHaveCSS('font-family', 'Georgia, serif');
            await expect(titleText).toHaveCSS('font-weight', size === 's' ? '400' : '700');
        });
    }

    test('short content stays aligned to the top in every size', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 1328}}>
                {sizes.map((size) => (
                    <PromoBanner
                        key={size}
                        size={size}
                        title="A short title"
                        image={{src: '/story-assets/img_8-12_light.png'}}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        for (const size of sizes) {
            const banner = component.locator(`.pc-promo-banner_size_${size}`);
            const card = await banner.locator('.pc-promo-banner__card').boundingBox();
            const heading = await banner.locator('.pc-title-item').boundingBox();

            if (!card || !heading) {
                throw new Error('Short banner content was not rendered');
            }

            expect(card.height).toBe(208);
            expect(heading.y - card.y).toBe(64);
        }
    });

    test('long content is capped only at desktop widths in every size', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 'calc(100vw - 40px)'}}>
                {sizes.map((size) => (
                    <PromoBanner
                        key={size}
                        size={size}
                        title={title}
                        description={`<p>${'A longer description for the banner. '.repeat(60)}</p>`}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                    />
                ))}
            </div>,
        );

        await waitForFonts(page);
        for (const width of [1440, 1100, 1081, 1080, 768, 375]) {
            await page.setViewportSize({width, height: 1000});
            for (const size of sizes) {
                const card = component.locator(
                    `.pc-promo-banner_size_${size} .pc-promo-banner__card`,
                );
                const geometry = await card.evaluate((element) => ({
                    isDesktop: window.matchMedia('(min-width: 1081px)').matches,
                    height: element.getBoundingClientRect().height,
                    clientHeight: element.clientHeight,
                    scrollHeight: element.scrollHeight,
                }));

                await expect(card).toHaveCSS('overflow', 'hidden');
                if (geometry.isDesktop) {
                    expect(geometry.height).toBe(472);
                    expect(geometry.scrollHeight).toBeGreaterThan(geometry.clientHeight);
                } else {
                    expect(geometry.height).toBeGreaterThan(472);
                    expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight + 1);
                }
            }
        }
    });

    test('mobile reverse layout', async ({mount, expectScreenshot, page}) => {
        await page.setViewportSize({width: 415, height: 900});
        const component = await mount(
            <div style={{width: 375, ...designTheme}}>
                <PromoBanner
                    size="s"
                    title={title}
                    description={description}
                    image={{src: '/story-assets/img_8-12_light.png', position: 'reverse'}}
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

    test('brand palette and custom text and button overrides are respected', async ({
        mount,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 900});
        const component = await mount(
            <div style={{width: 1328, ...designTheme}}>
                <PromoBanner
                    size="m"
                    image={false}
                    title="Brand"
                    variant="brand"
                    buttons={[{text: 'Brand action', url: '/brand'}]}
                    qa="brand-banner"
                />
                <PromoBanner
                    size="m"
                    image={false}
                    title="Custom"
                    variant="custom"
                    background={{color: '#000', textColor: '#fff'}}
                    buttons={[{text: 'Custom action', url: '/custom', theme: 'normal-contrast'}]}
                    qa="custom-banner"
                />
            </div>,
        );

        await expect(component.locator('[data-qa="brand-banner-card"]')).toHaveCSS(
            'color',
            'rgb(255, 255, 255)',
        );
        await expect(component.locator('[data-qa="custom-banner-card"]')).toHaveCSS(
            'color',
            'rgb(255, 255, 255)',
        );
        await expect(component.locator('[data-qa="brand-banner"]')).toHaveClass(
            /pc-promo-banner_brand-colors/,
        );
        await expect(component.locator('[data-qa="custom-banner"] .pc-button-block')).toHaveClass(
            /pc-button-block_theme_normal-contrast/,
        );
    });

    test('brand primary button has dark text on a light background', async ({
        mount,
        expectScreenshot,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 900});
        const component = await mount(
            <div style={{width: 1328, ...designTheme}}>
                <PromoBanner
                    title={title}
                    description={description}
                    image={{src: '/story-assets/img_8-12_light.png'}}
                    variant="brand"
                    buttons={buttons}
                />
            </div>,
        );
        const primaryButton = component.locator('.pc-button-block').first();

        for (const theme of [Theme.Light, Theme.Dark, Theme.Light]) {
            await page.emulateMedia({colorScheme: theme});
            await expect(primaryButton).toHaveCSS('color', 'rgb(0, 0, 0)');
            await expect
                .poll(() =>
                    primaryButton.evaluate(
                        (button) => getComputedStyle(button, '::before').backgroundColor,
                    ),
                )
                .toBe('rgb(255, 255, 255)');
            await expect
                .poll(() =>
                    component
                        .locator('.pc-button-block')
                        .nth(1)
                        .evaluate((button) => getComputedStyle(button, '::before').borderTopColor),
                )
                .toBe('color(srgb 1 1 1 / 0.5)');
            await primaryButton.hover();
            await expect(primaryButton).toHaveCSS('color', 'rgb(0, 0, 0)');
            await page.mouse.move(0, 0);
        }

        await waitForFonts(page);
        await expectScreenshot();
    });

    test('palettes follow page theme changes without changing layout', async ({
        mount,
        expectScreenshot,
        page,
    }) => {
        await page.setViewportSize({width: 1440, height: 1000});
        const component = await mount(
            <div style={{width: 1328, ...designTheme}}>
                <PromoBanner
                    size="m"
                    image={false}
                    title="Base"
                    description={paletteDescription}
                    buttons={buttons}
                    qa="base"
                />
                <PromoBanner
                    size="m"
                    image={false}
                    title="Contrast"
                    description={paletteDescription}
                    variant="contrast"
                    buttons={buttons}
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
                    <PromoBanner
                        size="m"
                        image={false}
                        title="Brand"
                        description={paletteDescription}
                        variant="brand"
                        buttons={buttons}
                        qa="brand"
                    />
                </div>
                <PromoBanner
                    size="m"
                    image={false}
                    title="Custom"
                    description={paletteDescription}
                    variant="custom"
                    background={{
                        color: {light: '#e9b8ff', dark: '#382345'},
                        textColor: {light: '#311143', dark: '#f5f0ff'},
                    }}
                    buttons={[buttons[0], {...buttons[1], theme: 'flat'}]}
                    qa="custom"
                />
            </div>,
        );
        const tokenColor = (token: string) =>
            component.evaluate((element, name) => {
                const probe = document.createElement('span');
                probe.style.color = `var(${name})`;
                element.appendChild(probe);
                const color = getComputedStyle(probe).color;
                probe.remove();
                return color;
            }, token);
        const cardGeometry = () =>
            component.locator('.pc-promo-banner__card').evaluateAll((cards) =>
                cards.map((card) => {
                    const {x, y, width, height} = card.getBoundingClientRect();
                    return {x, y, width, height};
                }),
            );

        await waitForFonts(page);
        const initialGeometry = await cardGeometry();

        for (const theme of [Theme.Light, Theme.Dark, Theme.Light]) {
            await page.emulateMedia({colorScheme: theme});
            const isDark = theme === Theme.Dark;
            await expect(component.locator('[data-qa="base"]')).toHaveClass(
                new RegExp(`pc-promo-banner_text-theme_${theme}`),
            );
            await expect(component.locator('[data-qa="contrast"]')).toHaveClass(
                new RegExp(`pc-promo-banner_text-theme_${isDark ? 'light' : 'dark'}`),
            );
            await expect(component.locator('[data-qa="base-card"]')).toHaveCSS(
                'background-color',
                isDark ? 'rgb(0, 0, 0)' : 'rgb(231, 235, 244)',
            );
            const baseTextColor = isDark
                ? 'rgb(255, 255, 255)'
                : await tokenColor('--g-color-text-primary');
            await expect(component.locator('[data-qa="base-card"]')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="base"] .pc-content__text strong')).toHaveCSS(
                'color',
                baseTextColor,
            );
            await expect(component.locator('[data-qa="contrast-card"]')).toHaveCSS(
                'background-color',
                await tokenColor('--g-color-base-contrast'),
            );
            await expect(component.locator('[data-qa="contrast-card"]')).toHaveCSS(
                'color',
                await tokenColor('--g-color-text-inverted-primary'),
            );
            await expect(
                component.locator('[data-qa="contrast"] .pc-content__text strong'),
            ).toHaveCSS('color', await tokenColor('--g-color-text-inverted-primary'));
            await expect(component.locator('[data-qa="base"] .pc-button-block').nth(1)).toHaveCSS(
                'color',
                baseTextColor,
            );
            if (isDark) {
                const primaryButton = component
                    .locator('[data-qa="base"] .pc-button-block')
                    .first();
                const secondaryButton = component
                    .locator('[data-qa="base"] .pc-button-block')
                    .nth(1);

                await expect(primaryButton).toHaveCSS('color', 'rgb(0, 0, 0)');
                expect(
                    await primaryButton.evaluate(
                        (button) => getComputedStyle(button, '::before').backgroundColor,
                    ),
                ).toBe('rgb(255, 255, 255)');
                expect(
                    await secondaryButton.evaluate(
                        (button) => getComputedStyle(button, '::before').borderTopColor,
                    ),
                ).toBe('rgba(255, 255, 255, 0.5)');
            }
            await expect(
                component.locator('[data-qa="contrast"] .pc-button-block').nth(1),
            ).toHaveCSS('color', await tokenColor('--g-color-text-inverted-primary'));
            await expect(component.locator('[data-qa="brand-card"]')).toHaveCSS(
                'color',
                'rgb(27, 20, 0)',
            );
            await expect(component.locator('[data-qa="brand"] .pc-content__text strong')).toHaveCSS(
                'color',
                'rgb(27, 20, 0)',
            );
            await expect(component.locator('[data-qa="brand"] .pc-button-block').nth(1)).toHaveCSS(
                'color',
                'rgb(27, 20, 0)',
            );
            await expect(component.locator('[data-qa="brand"] .pc-button-block').first()).toHaveCSS(
                'color',
                'rgb(0, 0, 0)',
            );
            await expect(component.locator('[data-qa="custom-card"]')).toHaveCSS(
                'background-color',
                isDark ? 'rgb(56, 35, 69)' : 'rgb(233, 184, 255)',
            );
            await expect(component.locator('[data-qa="custom-card"]')).toHaveCSS(
                'color',
                isDark ? 'rgb(245, 240, 255)' : 'rgb(49, 17, 67)',
            );
            await expect(
                component.locator('[data-qa="custom"] .pc-content__text strong'),
            ).toHaveCSS('color', isDark ? 'rgb(245, 240, 255)' : 'rgb(49, 17, 67)');
            await expect(
                component.locator('[data-qa="custom"] .pc-button-block').first(),
            ).toHaveClass(
                new RegExp(`pc-button-block_theme_${isDark ? 'normal-contrast' : 'action'}`),
            );
            await expect(
                component.locator('[data-qa="custom"] .pc-button-block').nth(1),
            ).toHaveClass(/pc-button-block_theme_flat/);
            expect(await cardGeometry()).toEqual(initialGeometry);
        }

        await expectScreenshot();
    });

    test('background variants preserve card geometry', async ({mount, page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        const variants = [
            {variant: 'base', background: undefined},
            {variant: 'contrast', background: undefined},
            {variant: 'brand', background: undefined},
            {variant: 'outline', background: undefined},
            {variant: 'custom', background: {color: '#e9b8ff'}},
        ] as const;
        const component = await mount(
            <div style={{width: 1328, ...designTheme}}>
                {variants.map((appearance, index) => (
                    <PromoBanner
                        key={index}
                        title={title}
                        description={description}
                        image={{src: '/story-assets/img_8-12_light.png'}}
                        buttons={buttons}
                        {...appearance}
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
    });

    for (const size of sizes) {
        test(`${size} disabling image radius also removes padding`, async ({mount, page}) => {
            await page.setViewportSize({width: 1440, height: 900});
            const component = await mount(
                <PromoBanner
                    size={size}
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
