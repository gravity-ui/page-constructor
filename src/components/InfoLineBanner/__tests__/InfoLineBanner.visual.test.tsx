import {expect, test} from '../../../../playwright/core/index';
import InfoLineBanner from '../InfoLineBanner';

import {Default, WithLabel} from './helpers';

const figmaText = 'Открыта регистрация на\u00a0конференцию Yandex AI\u00a0Studio Series.';

test.describe('InfoLineBanner', () => {
    test('default desktop banner', async ({mount, page, expectScreenshot, defaultDelay}) => {
        await page.setViewportSize({width: 1200, height: 200});
        await mount(
            <div style={{width: 1160}}>
                <Default />
            </div>,
        );
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('banner with label and text suffix', async ({
        mount,
        page,
        expectScreenshot,
        defaultDelay,
    }) => {
        await page.setViewportSize({width: 1200, height: 200});
        await mount(
            <div style={{width: 1160}}>
                <WithLabel />
            </div>,
        );
        await expect(page.locator('.pc-info-line-banner__link')).toHaveCSS('font-size', '13px');
        await expect(page.locator('.pc-info-line-banner__link')).toHaveCSS('line-height', '18px');
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('font-size', '11px');
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('line-height', '16px');
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('height', '16px');
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('width', '32px');
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('tablet banner with info icon', async ({mount, page, expectScreenshot, defaultDelay}) => {
        await page.setViewportSize({width: 808, height: 200});
        await mount(
            <div style={{width: 768}}>
                <InfoLineBanner
                    text={figmaText}
                    url="https://example.com/conference"
                    prefix={{type: 'icon'}}
                />
            </div>,
        );
        await expect(page.locator('.pc-info-line-banner')).toHaveCSS('height', '40px');
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('width', '24px');
        await expect(page.locator('.pc-info-line-banner__prefix > svg')).toHaveCSS('width', '16px');
        await expect(page.locator('.pc-info-line-banner__suffix')).toHaveCSS('width', '24px');
        await expect(page.locator('.pc-info-line-banner__suffix > svg')).toHaveCSS('width', '16px');
        await expect(page.locator('.pc-info-line-banner__close')).toHaveCSS('right', '8px');
        await expect(page.locator('.pc-info-line-banner__close > svg')).toHaveCSS('width', '16px');
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('switches to mobile below 577px', async ({mount, page}) => {
        await page.setViewportSize({width: 577, height: 200});
        await mount(<InfoLineBanner text={figmaText} url="https://example.com/conference" />);

        await expect(page.locator('.pc-info-line-banner__link')).toHaveCSS('white-space', 'nowrap');

        await page.setViewportSize({width: 576, height: 200});
        await expect(page.locator('.pc-info-line-banner__link')).toHaveCSS('white-space', 'normal');
    });

    test('mobile banner with shorter text', async ({
        mount,
        page,
        expectScreenshot,
        defaultDelay,
    }) => {
        await page.setViewportSize({width: 375, height: 200});
        await mount(
            <div style={{width: 335}}>
                <InfoLineBanner
                    text={figmaText}
                    mobileText="Регистрация открыта"
                    url="https://example.com/conference"
                    prefix={{type: 'square-label', text: 'NEW'}}
                />
            </div>,
        );
        await expect(page.locator('.pc-info-line-banner__prefix')).toBeHidden();
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('mobile wrapped banner with icon', async ({
        mount,
        page,
        expectScreenshot,
        defaultDelay,
    }) => {
        await page.setViewportSize({width: 415, height: 200});
        await mount(
            <div style={{width: 375}}>
                <InfoLineBanner
                    text={figmaText}
                    url="https://example.com/conference"
                    prefix={{type: 'icon'}}
                />
            </div>,
        );
        const bannerBounds = await page.locator('.pc-info-line-banner').boundingBox();
        expect(bannerBounds?.height).toBeGreaterThanOrEqual(52);
        expect(bannerBounds?.height).toBeLessThan(53);
        await expect(page.locator('.pc-info-line-banner__suffix')).toHaveCSS('width', '16px');
        await expect(page.locator('.pc-info-line-banner__close')).toHaveCSS('right', '12px');
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('custom palette banner', async ({mount, page, expectScreenshot, defaultDelay}) => {
        await page.setViewportSize({width: 1200, height: 200});
        await mount(
            <div style={{width: 1160}}>
                <InfoLineBanner
                    text="Открыта регистрация на конференцию"
                    url="https://example.com/conference"
                    variant="custom"
                    backgroundColor="#a171f2"
                    textColor="#ffffff"
                    prefix={{type: 'rounded-label', text: 'New'}}
                    suffix={{type: 'text', text: 'Подробнее'}}
                />
            </div>,
        );
        await expect(page.locator('.pc-info-line-banner__prefix')).toHaveCSS('height', '20px');
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });
});
