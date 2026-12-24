import {expect, test} from '../../../../playwright/core/index';

import {Background, Buttons, ContentSize, Default, Image, LongTitle, Theme} from './helpers';

test.describe('CardBanner', () => {
    test('default card with an inset image', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Default />);
        await defaultDelay();
        await expectScreenshot();
    });

    test('limits a long title to three lines on desktop', async ({mount, page}) => {
        await page.setViewportSize({width: 1368, height: 900});
        const banner = await mount(<LongTitle />);
        const title = banner.locator('.pc-title-item');

        await expect(title).toHaveCSS('-webkit-line-clamp', '3');
        const desktopHeight = (await title.boundingBox())?.height ?? 0;
        expect(desktopHeight).toBeGreaterThan(0);

        await page.setViewportSize({width: 768, height: 900});
        await expect(title).toHaveCSS('-webkit-line-clamp', 'none');
        expect((await title.boundingBox())?.height).toBeGreaterThan(desktopHeight);
    });

    test('theme examples', async ({mount, expectScreenshot, defaultDelay}) => {
        const examples = await mount(<Theme />);
        const dark = examples.locator('section').filter({hasText: 'Dark monochrome'});
        await expect(dark.locator('.pc-card-banner__card')).toHaveCSS(
            'background-color',
            'rgb(0, 0, 0)',
        );
        await expect(dark.locator('.pc-title-item .yfm')).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(dark.locator('.pc-content__text .yfm p')).toHaveCSS(
            'color',
            'rgb(255, 255, 255)',
        );
        const actionBackground = await dark
            .locator('.pc-content__buttons a')
            .evaluate((link) => getComputedStyle(link, '::before').backgroundColor);
        expect(actionBackground).toBe('rgb(255, 255, 255)');
        await defaultDelay();
        await expectScreenshot();

        const inherited = examples.locator('section').filter({hasText: 'Default'});
        await expect(inherited.locator('.pc-card-banner__card')).toHaveCSS(
            'background-color',
            'rgb(38, 38, 38)',
        );
    });

    test('image and text-only variants', async ({mount, expectScreenshot, defaultDelay}) => {
        const examples = await mount(<Image />);
        const media = examples.locator('.pc-card-banner__media');
        await expect(media).toHaveCount(3);
        for (const container of await media.all()) {
            expect(await container.boundingBox()).toMatchObject({width: 400, height: 225});
            await expect(container).toHaveCSS('padding-bottom', '0px');
        }

        const inset = examples.locator('section').filter({hasText: 'With padding'});
        expect(await inset.locator('img').boundingBox()).toMatchObject({width: 392, height: 221});
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('background palettes', async ({mount, expectScreenshot, defaultDelay}) => {
        const examples = await mount(<Background />);
        const contrast = examples.locator('section').filter({hasText: 'Contrast'});
        await expect(contrast.locator('.pc-title-item .yfm')).toHaveCSS(
            'color',
            'rgb(255, 255, 255)',
        );
        const outline = examples.locator('section').filter({hasText: 'Outline'});
        const card = outline.locator('.pc-card-banner__card');
        await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await defaultDelay();
        await expectScreenshot();

        await expect(card.locator('../..')).toHaveCSS('background-color', 'rgb(34, 29, 34)');
        await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    });

    test('content sizes', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<ContentSize />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('button variants', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Buttons />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });
});
