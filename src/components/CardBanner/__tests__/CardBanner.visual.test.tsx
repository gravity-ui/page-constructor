import {test} from '../../../../playwright/core/index';

import {Background, ContentSize, Default, Image, Theme} from './helpers';

test.describe('CardBanner', () => {
    test('default card with an inset image', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Default />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('theme examples', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Theme />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('image and text-only variants', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Image />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('background palettes', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<Background />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });

    test('content sizes', async ({mount, expectScreenshot, defaultDelay}) => {
        await mount(<ContentSize />);
        await defaultDelay();
        await expectScreenshot({skipTheme: 'dark'});
    });
});
