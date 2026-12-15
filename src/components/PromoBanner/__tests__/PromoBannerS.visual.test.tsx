import {expect, test} from '../../../../playwright/core';
import PromoBannerS from '../PromoBannerS';

test('PromoBannerS layouts and card interactions', async ({mount, expectScreenshot, page}) => {
    let clicks = 0;
    const image = {src: '/story-assets/img_8-12_light.png'};
    const component = await mount(
        <div style={{display: 'grid', gap: 24}}>
            <PromoBannerS
                title="Explore the tools"
                description="Get started with your next project"
                image={image}
                href="#details"
                target="_blank"
            />
            <PromoBannerS
                title="Open project details"
                description="Learn more about the tools available for your project"
                image={image}
                size="m"
                theme="dark"
                onClick={() => {
                    clicks += 1;
                }}
            />
            <PromoBannerS
                title="Your next project"
                description="Ideas and resources for getting started"
                image={image}
                size="l"
            />
        </div>,
    );

    const link = component.locator('a');
    const button = component.locator('button');
    await expect(link).toHaveAccessibleName(/Explore the tools/);
    await expect(button).toHaveAccessibleName(/Open project details/);
    await expect(link).toHaveAttribute('href', '#details');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(button).toHaveAttribute('type', 'button');

    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expectScreenshot();

    await button.hover();
    await expect(button).toHaveCSS('background-color', 'rgb(76, 76, 76)');
    await button.press('Enter');
    await expect.poll(() => clicks).toBe(1);
});
