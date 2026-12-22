import {expect, test} from '../../../../playwright/core';
import AnimateBlock from '../AnimateBlock';

test('notifies again when a marker returns to its scrolling panel', async ({mount, page}) => {
    let entries = 0;
    await mount(
        <div data-qa="panel" style={{height: 200, overflowY: 'auto'}}>
            <div style={{height: 400}} />
            <AnimateBlock animate offset={100} onScroll={() => entries++} qa="marker">
                Content
            </AnimateBlock>
            <div style={{height: 400}} />
        </div>,
    );

    const panel = page.locator('[data-qa="panel"]');
    const marker = page.locator('[data-qa="marker"]');
    const scrollTo = (top: number) =>
        panel.evaluate(async (element, to) => {
            element.scrollTo({top: to});
            await new Promise<void>((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            );
        }, top);

    await scrollTo(230);
    await expect(marker).not.toHaveClass(/\banimate\b/);

    // A deep link can place the marker above the panel before it ever enters the viewport.
    await scrollTo(650);
    expect(await marker.evaluate((node) => node.getBoundingClientRect().bottom)).toBeLessThan(
        await panel.evaluate((node) => node.getBoundingClientRect().top),
    );
    await expect(marker).toHaveClass(/\banimate\b/);
    await expect.poll(() => entries).toBe(1);
    await scrollTo(0);
    await scrollTo(350);
    await expect.poll(() => entries).toBe(2);
});
