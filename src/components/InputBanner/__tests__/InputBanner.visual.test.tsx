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
    LongContent,
    Outline,
    Success,
} from './helpers';

test.describe('InputBanner', () => {
    test('shrinks the card and fades between panels on submit', async ({mount, page}) => {
        await page.setViewportSize({width: 415, height: 900});
        const banner = await mount(<Default />);
        const card = banner.locator('.pc-input-banner__card');
        await page.evaluate(() => document.fonts.ready);
        await banner.locator('input[type="email"]').fill('reader@example.com');
        await banner.locator('.g-checkbox__indicator').click();

        const transitionState = await card.evaluate(async (element) => {
            const input = element.querySelector('.g-text-input__content');
            if (!input) {
                throw new Error('InputBanner field was not rendered');
            }
            const inputColors = () => {
                const {backgroundColor, borderColor, color} = getComputedStyle(input);
                return {backgroundColor, borderColor, color};
            };
            const colorsBefore = inputColors();
            const before = element.getBoundingClientRect().height;
            element.querySelector('form')?.requestSubmit();
            await Promise.resolve();

            const colorsOnSubmit = inputColors();
            const panels = Array.from(element.querySelectorAll('.pc-input-banner__panel'));
            const transitions = panels.flatMap((panel) => panel.getAnimations());
            const crossfadeTime = 125;
            for (const transition of transitions) {
                transition.currentTime = crossfadeTime;
            }
            const middle = element.getBoundingClientRect().height;
            const opacities = panels.map((panel) => Number(getComputedStyle(panel).opacity));
            transitions.forEach((transition) => transition.finish());
            const after = element.getBoundingClientRect().height;
            return {before, middle, after, opacities, colorsBefore, colorsOnSubmit};
        });

        expect(transitionState.colorsOnSubmit).toEqual(transitionState.colorsBefore);
        await expect(banner.locator('input[type="email"]')).toBeDisabled();
        await expect(banner.locator('form button')).toBeDisabled();
        expect(transitionState.middle).toBeLessThan(transitionState.before);
        expect(transitionState.middle).toBeGreaterThan(transitionState.after);
        for (const opacity of transitionState.opacities) {
            expect(opacity).toBeGreaterThan(0);
            expect(opacity).toBeLessThan(1);
        }

        await page.emulateMedia({reducedMotion: 'reduce'});
        await banner.locator('.pc-input-banner__button_success').click();
        expect(await card.evaluate((element) => element.getBoundingClientRect().height)).toBe(
            transitionState.before,
        );
    });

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

    test('limits long content on desktop and restores it below the desktop breakpoint', async ({
        mount,
        page,
    }) => {
        await page.setViewportSize({width: 1368, height: 900});
        const banner = await mount(<LongContent />);
        const card = banner.locator('.pc-input-banner__card');
        const panel = card.locator('.pc-input-banner__panel_default');
        const title = panel.locator('.pc-title-item');
        const description = panel.locator('.pc-content__text > .yfm');
        const form = panel.locator('form');

        await expect(description).toHaveAttribute('data-pc-description-clamped', '');
        const [desktopCard, desktopDescription, desktopForm] = await Promise.all([
            card.boundingBox(),
            description.boundingBox(),
            form.boundingBox(),
        ]);
        if (!desktopCard || !desktopDescription || !desktopForm) {
            throw new Error('Desktop InputBanner content was not rendered');
        }
        expect(desktopCard.height).toBeLessThanOrEqual(292);
        expect(desktopForm.y).toBeGreaterThanOrEqual(desktopCard.y);
        expect(desktopForm.y + desktopForm.height).toBeLessThanOrEqual(
            desktopCard.y + desktopCard.height,
        );
        await expect(title).toHaveCSS('-webkit-line-clamp', '3');

        await page.setViewportSize({width: 768, height: 900});
        await expect(description).not.toHaveAttribute('data-pc-description-clamped', '');
        await expect(title).toHaveCSS('-webkit-line-clamp', 'none');
        const tabletDescription = await description.boundingBox();
        expect(tabletDescription?.height).toBeGreaterThan(desktopDescription.height);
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
        const brandPanel = brandCard.locator('.pc-input-banner__panel_default');
        const brandTitle = brandPanel.locator('.pc-title-item .yfm');
        const brandBackground = await brandCard.evaluate(
            (card) => getComputedStyle(card).backgroundColor,
        );
        const white = 'rgb(255, 255, 255)';
        await expect(brandTitle).toHaveCSS('color', white);
        await expect(brandPanel.locator('.pc-content__text .yfm p')).toHaveCSS('color', white);
        await expect(brandPanel.locator('.g-text-input__content')).toHaveCSS('border-color', white);
        const checkbox = brandPanel.locator('.g-checkbox__indicator');
        const checkboxBorder = () =>
            checkbox.evaluate((indicator) => getComputedStyle(indicator, '::before').border);
        expect(await checkboxBorder()).toBe(`1px solid ${white}`);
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

        await checkbox.click();
        await page.mouse.move(0, 0);
        expect(await checkboxBorder()).toBe(`1px solid ${white}`);
        await expect(checkbox.locator('.g-checkbox__icon')).toHaveCSS('color', white);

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
