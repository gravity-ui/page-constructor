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
            page.locator('.pc-input-banner_background_contrast .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgb(0, 0, 0)');
        await expect(
            page.locator('.pc-input-banner_background_outline .pc-input-banner__card'),
        ).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(page.locator('[data-qa="custom-card"]')).toHaveCSS(
            'background-color',
            'rgb(233, 184, 255)',
        );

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
            await expect(page.locator('.pc-input-banner__theme.g-root_theme_dark')).toHaveCount(2);
            await expectScreenshot({skipTheme: 'dark'});
        });
    }
});
