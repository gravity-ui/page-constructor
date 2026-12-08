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
        await mount(
            <div>
                <Default />
                <Contrast />
                <Brand />
                <Outline />
                <Custom />
            </div>,
        );

        await expect(
            page.locator('.pc-input-banner_variant_contrast .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgb(0, 0, 0)');
        await expect(
            page.locator('.pc-input-banner_variant_brand .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgb(42, 159, 255)');
        const brandButtonColor = await page
            .locator('.pc-input-banner_variant_brand .pc-input-banner__button')
            .first()
            .evaluate((button) => getComputedStyle(button, '::before').backgroundColor);
        expect(brandButtonColor).toBe('rgb(255, 255, 255)');
        const brandButton = page
            .locator('.pc-input-banner_variant_brand .pc-input-banner__button')
            .first();
        const brandButtonTextColor = await brandButton.evaluate(
            (button) => getComputedStyle(button).color,
        );
        await brandButton.hover();
        await expect(brandButton).toHaveCSS('color', brandButtonTextColor);
        await page.mouse.move(0, 0);
        for (const variant of ['outline', 'custom']) {
            const buttonColor = await page
                .locator(`.pc-input-banner_variant_${variant} .pc-input-banner__button`)
                .first()
                .evaluate((button) => getComputedStyle(button, '::before').backgroundColor);
            expect(buttonColor).toBe('rgb(42, 159, 255)');
        }
        await expect(
            page.locator('.pc-input-banner_variant_outline .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgb(255, 255, 255)');
        await expect(
            page.locator('.pc-input-banner_variant_custom .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgb(233, 184, 255)');
        await expect(
            page.locator(
                '.pc-input-banner_variant_brand .pc-input-banner__panel_default .pc-title-item__text',
            ),
        ).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(
            page.locator(
                '.pc-input-banner_variant_custom .pc-input-banner__panel_default .pc-title-item',
            ),
        ).toHaveCSS('color', 'rgb(35, 5, 44)');

        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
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
            await expect(page.locator('.pc-input-banner')).toHaveCount(2);
            await expectScreenshot({skipTheme: 'dark'});
        });
    }
});
