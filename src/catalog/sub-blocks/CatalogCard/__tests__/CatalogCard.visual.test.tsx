import {expect, test} from '../../../../../playwright/core/index';
import {CatalogCard} from '../CatalogCard';

import data from '../__stories__/data.json';

test.describe('CatalogCard', () => {
    const layouts = [
        {logoPosition: 'above', inset: false, width: 360, radius: 20},
        {logoPosition: 'overlay', inset: true, width: 392, radius: 20},
        {logoPosition: 'overlay', inset: false, width: 400, radius: 24},
    ] as const;

    for (const {logoPosition, inset, width, radius} of layouts) {
        test(`keeps the ${width}px cover with and without a logo`, async ({mount, page}) => {
            await mount(
                <div style={{width: 400}}>
                    <CatalogCard {...data.default} logoPosition={logoPosition} inset={inset} />
                    <CatalogCard
                        {...data.default}
                        logoPosition={logoPosition}
                        inset={inset}
                        logo={undefined}
                    />
                </div>,
            );

            const cards = page.locator('article');

            await expect(cards).toHaveCount(2);

            for (const card of await cards.all()) {
                const media = card.locator('.pc-catalog-card__media');

                await expect(media).toHaveCSS('width', `${width}px`);
                await expect(media).toHaveCSS('border-bottom-left-radius', `${radius}px`);

                const box = await media.boundingBox();

                expect(box?.height).toBeCloseTo((width * 9) / 16, 0);
                await expect(card.locator('.pc-catalog-card__body')).toHaveCSS('width', '360px');
            }
            if (logoPosition === 'overlay') {
                const plate = cards.first().locator('.pc-catalog-card__logo');

                await expect(plate).toHaveCSS('bottom', inset ? '16px' : '20px');
                await expect(plate).toHaveCSS('border-radius', '12px');
            }
        });
    }

    test('lifts the linked card on hover and respects reduced motion', async ({mount, page}) => {
        await mount(
            <div style={{width: 400}}>
                <CatalogCard {...data.default} />
            </div>,
        );

        const card = page.locator('article');
        const getCardTop = async () => (await card.boundingBox())?.y;
        const initialTop = await getCardTop();

        await card.hover();
        await expect.poll(getCardTop).toBe((initialTop ?? 0) - 8);

        await page.emulateMedia({reducedMotion: 'reduce'});
        await expect.poll(getCardTop).toBe(initialTop);
    });

    test('wraps tags and keeps the bookmark beside the last metadata line', async ({
        mount,
        page,
    }) => {
        await mount(
            <div style={{width: 280}}>
                <CatalogCard
                    {...data.default}
                    title={'A long example title for a catalog item '.repeat(5)}
                    tags={['Lorem ipsum dolor', 'Consectetur adipiscing elit']}
                    metadata={['October 12, 2026', 'Updated yesterday', '7 min read']}
                    onSaveChange={() => {}}
                />
            </div>,
        );

        const card = page.locator('article');
        const tags = card.locator('.pc-catalog-card__tags');

        await page.setViewportSize({width: 1080, height: 900});
        await expect(tags).toHaveCSS('flex-wrap', 'nowrap');

        await page.setViewportSize({width: 375, height: 900});
        await expect(tags).toHaveCSS('flex-wrap', 'wrap');
        await expect(card.locator('.pc-catalog-card__heading')).toHaveCSS(
            '-webkit-line-clamp',
            '3',
        );

        const lastItem = await card.locator('.pc-catalog-card__metadata span').last().boundingBox();
        const save = card.locator('button');
        const button = await save.boundingBox();

        expect(button?.y).toBeCloseTo(lastItem?.y ?? -1, 0);

        const url = page.url();

        await save.click();
        expect(page.url()).toBe(url);

        await card.locator('a').click();
        await expect(page).toHaveURL(/#reports$/);
    });
});
