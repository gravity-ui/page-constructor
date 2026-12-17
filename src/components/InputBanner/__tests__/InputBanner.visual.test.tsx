import {expect, test} from '../../../../playwright/core/index';

import {
    Brand,
    ContentSizes,
    Contrast,
    Custom,
    DarkSuccess,
    DarkTheme,
    Default,
    LongButton,
    Outline,
    Success,
} from './helpers';

test.describe('InputBanner', () => {
    test('keeps a longer submit button inside the form', async ({mount, page}) => {
        await page.setViewportSize({width: 1368, height: 900});
        await mount(<LongButton />);

        const buttonFits = await page
            .locator('form .pc-input-banner__button')
            .evaluate((button) => {
                const form = button.closest('form');
                return (
                    form &&
                    button.getBoundingClientRect().right <= form.getBoundingClientRect().right
                );
            });
        expect(buttonFits).toBe(true);
    });

    test('background variants use their palettes', async ({
        mount,
        page,
        expectScreenshot,
        defaultDelay,
    }) => {
        await page.setViewportSize({width: 1368, height: 1200});
        const examples = await mount(
            <div>
                <Default />
                <Contrast />
                <Brand />
                <Outline />
                <Custom />
            </div>,
        );

        const contrastCard = page.locator('[data-qa="contrast-card"]');
        await expect(contrastCard).toHaveCSS('background-color', 'rgb(0, 0, 0)');
        const brandCard = page.locator('.pc-input-banner_background_brand .pc-input-banner__card');
        const brandTitle = brandCard.locator('.pc-input-banner__panel_default .pc-title-item .yfm');
        const brandBackground = await brandCard.evaluate(
            (card) => getComputedStyle(card).backgroundColor,
        );
        await expect(brandTitle).toHaveCSS('color', 'rgba(255, 255, 255, 0.85)');
        const outlineCard = page.locator(
            '.pc-input-banner_background_outline .pc-input-banner__card',
        );
        await expect(outlineCard).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        const outlineShadow = await outlineCard.evaluate(
            (card) => getComputedStyle(card).boxShadow,
        );
        expect(outlineShadow).toContain('inset');
        await expect(page.locator('[data-qa="custom-card"]')).toHaveCSS(
            'background-color',
            'rgb(233, 184, 255)',
        );

        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});

        await contrastCard.evaluate((card: HTMLElement) =>
            card.style.setProperty('--pc-color-base-contrast', '#123456'),
        );
        await expect(contrastCard).toHaveCSS('background-color', 'rgb(18, 52, 86)');

        await examples.update(
            <div>
                <Brand theme="light" />
                <Outline theme="dark" />
            </div>,
        );

        await expect(brandCard).toHaveCSS('background-color', brandBackground);
        await expect(brandTitle).toHaveCSS('color', 'rgba(0, 0, 0, 0.85)');
        await expect(outlineCard).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(outlineCard.locator('../..')).toHaveCSS('background-color', 'rgb(34, 29, 34)');
        await expect(outlineCard).toHaveCSS('box-shadow', /rgba\(255, 255, 255, 0\.15\).*inset/);
        await expect(outlineCard.locator('.pc-input-banner__theme')).toHaveClass(
            /g-root_theme_dark/,
        );
    });

    for (const [label, width] of [
        ['desktop', 1328],
        ['mobile', 375],
    ] as const) {
        test(`content sizes ${label}`, async ({mount, page, expectScreenshot, defaultDelay}) => {
            await page.setViewportSize({width: width + 40, height: 1600});
            await mount(
                <div style={{width}}>
                    <ContentSizes />
                </div>,
            );
            await defaultDelay();
            await expect(page.locator('.pc-input-banner')).toHaveCount(4);
            await expectScreenshot({skipTheme: 'dark'});
        });
    }

    for (const [label, width] of [
        ['desktop', 1328],
        ['tablet', 768],
        ['mobile', 375],
    ] as const) {
        test(`default ${label}`, async ({mount, page, expectScreenshot, defaultDelay}) => {
            await page.setViewportSize({width: width + 40, height: 900});
            await mount(
                <div style={{width}}>
                    <Default />
                </div>,
            );
            await defaultDelay();
            await expect(page.locator('.pc-input-banner')).toBeVisible();
            await expectScreenshot({skipTheme: 'dark'});
        });

        test(`success ${label}`, async ({mount, page, expectScreenshot, defaultDelay}) => {
            await page.setViewportSize({width: width + 40, height: 900});
            await mount(
                <div style={{width}}>
                    <Success />
                </div>,
            );
            await defaultDelay();
            await expect(page.locator('.pc-input-banner')).toBeVisible();
            await expectScreenshot({skipTheme: 'dark'});
        });
    }

    for (const [label, width] of [
        ['desktop', 1328],
        ['tablet', 768],
        ['mobile', 375],
    ] as const) {
        test(`dark ${label}`, async ({mount, page, expectScreenshot, defaultDelay}) => {
            await page.setViewportSize({width: width + 40, height: 1500});
            await mount(
                <div style={{width}}>
                    <DarkTheme />
                    <DarkSuccess />
                </div>,
            );
            await defaultDelay();
            await expect(page.locator('.pc-input-banner__theme.g-root_theme_dark')).toHaveCount(2);
            const cards = page.locator('.pc-input-banner__card');
            for (const [index, panel] of ['default', 'success'].entries()) {
                const card = cards.nth(index);
                const content = card.locator(`.pc-input-banner__panel_${panel}`);
                await expect(card).toHaveCSS('background-color', 'rgb(0, 0, 0)');
                await expect(content.locator('.pc-title-item .yfm')).toHaveCSS(
                    'color',
                    'rgb(255, 255, 255)',
                );
                const buttonBackground = await content
                    .locator('button')
                    .evaluate((button) => getComputedStyle(button, '::before').backgroundColor);
                expect(buttonBackground).toBe('rgb(255, 255, 255)');
            }
            await expectScreenshot({skipTheme: 'dark'});
        });
    }
});
