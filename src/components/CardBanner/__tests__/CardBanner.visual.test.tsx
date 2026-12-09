import {test} from '../../../../playwright/core/index';

import {Backgrounds, Dark, Default, Images, Sizes} from './helpers';

test.describe('CardBanner', () => {
    test('default card with an inset image', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Default />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('dark card', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Dark />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('image and text-only variants', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Images />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('background palettes', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Backgrounds />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('content sizes', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Sizes />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });
});
