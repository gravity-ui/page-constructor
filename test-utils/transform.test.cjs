const assert = require('node:assert/strict');
const {test} = require('node:test');

const {collectImages, contentTransformer, transformMarkdown} = require('../server');

test('preserves Markdown classes and heading IDs by default', () => {
    const {html} = transformMarkdown('Text {.custom}\n\n## Heading {#stable-id}', {lang: 'en'});

    assert.match(html, /<p class="custom">Text<\/p>/);
    assert.match(html, /<h2 id="stable-id">/);
    assert.doesNotMatch(html, /\{#stable-id\}/);
});

test('allows callers to disable Markdown attributes', () => {
    const {html} = transformMarkdown('Text {.custom}', {lang: 'en', enableMarkdownAttrs: false});

    assert.match(html, /Text \{\.custom\}/);
    assert.doesNotMatch(html, /class="custom"/);
});

test('uses a caller-provided code highlighter', () => {
    const {html} = transformMarkdown('```text\n<example>\n```', {
        lang: 'en',
        highlighter: (source) => ({html: source.replace('<example>', '<b>example</b>')}),
    });

    assert.match(html, /<b>example<\/b>/);
    assert.doesNotMatch(html, /&lt;example&gt;/);
});

test('filters blocks using Liquid expressions', () => {
    const kept = {type: 'header-block', title: 'Kept', when: 'audience == "external"'};
    const hidden = {type: 'header-block', title: 'Hidden', when: 'audience == "internal"'};

    const result = contentTransformer({
        content: {blocks: [kept, hidden]},
        options: {lang: 'en', vars: {audience: 'external'}},
    });

    assert.deepEqual(result.blocks, [kept]);
});

test('preserves the original result without preload options', () => {
    const content = {blocks: [{type: 'hero', image: '/hero.jpg'}]};
    assert.deepEqual(contentTransformer({content, options: {lang: 'en'}}), content);
});

test('collects only transformed blocks and forwards preload options', () => {
    const content = {
        blocks: [
            {type: 'hero', image: '/hidden.jpg', when: 'audience == "internal"'},
            {type: 'hero', cover: 'hero'},
            {type: 'hero', image: '/next.jpg'},
        ],
    };
    const customConfig = {
        hero: {
            fields: ['cover'],
            transformer: (_, name) => ({light: `/${name}-day.png`, dark: `/${name}-night.png`}),
        },
    };
    const preloadImages = {limit: 1, customPaths: ['cover'], theme: 'dark', disableCompress: true};
    const {blocks, images} = contentTransformer({
        content,
        options: {lang: 'en', vars: {audience: 'external'}, customConfig, preloadImages},
    });

    assert.equal(images.length, 1);
    assert.equal(images[0].src, '/hero-night.png');
    assert.deepEqual(images, collectImages({blocks}, preloadImages));
});

test('returns an empty image list when preloading an empty page', () => {
    const result = contentTransformer({
        content: {},
        options: {lang: 'en', preloadImages: {limit: 3}},
    });
    assert.deepEqual(result, {blocks: [], images: []});
});

test('keeps transformed blocks when image collection fails', () => {
    const content = {blocks: [{type: 'hero', title: 'original'}]};
    const customConfig = {hero: {fields: ['title'], transformer: () => 'transformed'}};
    const preloadImages = {
        limit: 1,
        get customPaths() {
            throw new Error('Image paths unavailable');
        },
    };

    const result = contentTransformer({
        content,
        options: {lang: 'en', customConfig, preloadImages},
    });
    assert.deepEqual(result, {blocks: [{type: 'hero', title: 'transformed'}], images: []});
});

test('still propagates block transformation errors when preloading is enabled', () => {
    const content = {blocks: [{type: 'hero', title: 'original'}]};
    const customConfig = {
        hero: {
            fields: ['title'],
            transformer() {
                throw new Error('Transformation failed');
            },
        },
    };
    const options = {lang: 'en', customConfig, preloadImages: {limit: 1}};

    assert.throws(() => contentTransformer({content, options}), /Transformation failed/);
});
