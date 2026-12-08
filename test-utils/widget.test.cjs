const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {join} = require('node:path');
const {test} = require('node:test');

const {chromium, expect} = require('@playwright/test');

test('the editor can inject the widget and render a lazy video player without sibling scripts', async (t) => {
    const entry = await readFile(join(__dirname, '../widget/index.js'));
    const {default: bundle} = await import(
        'data:text/javascript;base64,' + entry.toString('base64')
    );
    assert.equal(typeof bundle, 'string');

    const browser = await chromium.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    const errors = [];
    const scripts = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', (route) => {
        const {pathname} = new URL(route.request().url());
        if (pathname === '/') {
            return route.fulfill({
                contentType: 'text/html',
                body: '<iframe src="/frame"></iframe>',
            });
        }
        if (pathname === '/frame') {
            return route.fulfill({
                contentType: 'text/html',
                body: '<html><head></head><body></body></html>',
            });
        }
        if (route.request().resourceType() === 'script') {
            scripts.push(pathname);
        }
        return route.fulfill({status: 204});
    });

    await page.goto('http://widget.example/');
    await page.evaluate((source) => {
        const iframe = document.querySelector('iframe');
        window.addEventListener('message', function handleMessage(event) {
            if (
                event.source === iframe.contentWindow &&
                event.data?.type === 'PC_EDITOR_DEVICE_MESSAGE_READY'
            ) {
                window.removeEventListener('message', handleMessage);
                document.body.dataset.widgetReady = 'true';
            }
        });

        const script = iframe.contentDocument.createElement('script');
        script.appendChild(iframe.contentDocument.createTextNode(source));
        iframe.contentDocument.head.appendChild(script);
    }, bundle);
    await expect(page.locator('body')).toHaveAttribute('data-widget-ready', 'true');

    const postUpdate = (block) =>
        page.evaluate((item) => {
            document.querySelector('iframe').contentWindow.postMessage(
                {
                    type: 'PC_EDITOR_DEVICE_MESSAGE_UPDATE',
                    data: {
                        providerProps: {},
                        constructorProps: {content: {animated: false, blocks: [item]}},
                    },
                },
                location.origin,
            );
        }, block);

    const frame = page.frameLocator('iframe');
    await postUpdate({type: 'content-layout-block', textContent: {title: 'Widget update'}});
    await expect(frame.getByText('Widget update', {exact: true})).toBeVisible();

    const media = {video: {type: 'player', src: '/video.mp4'}};
    await postUpdate({type: 'media-block', size: 'l', media: {light: media, dark: media}});
    await expect(frame.locator('video')).toHaveCount(1);
    assert.deepEqual(errors, []);
    assert.deepEqual(scripts, []);
});
