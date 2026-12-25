import {collectImages} from '../collect-images';

test('selects only the active media theme and ignores unrelated media sources', () => {
    const media = {light: {image: '/light.jpg'}, dark: {image: '/dark.jpg'}};
    const blocks = [{media: {src: '/video.mp4'}}, {media}, {media: {video: {src: '/clip.mp4'}}}];
    const page = {blocks};
    expect(collectImages(page, {limit: 3})).toEqual([{src: '/light.jpg.webp'}]);
    expect(collectImages(page, {limit: 3, theme: 'dark'})).toEqual([{src: '/dark.jpg.webp'}]);
});

const content = {
    background: {image: {light: '/bg.svg', dark: '/night.svg'}},
    blocks: [
        {type: 'header-block', image: {desktop: '/d.png', mobile: '/m.png', tablet: '/t.png'}},
        {
            type: 'layout',
            children: [
                {media: {image: ['/bg.svg', {src: '/card.png'}]}},
                {background: {url: 'https://cdn.test/bg.jpg'}},
                {images: [{image: 'img/slide.avif'}, '/slide2.webp']},
                {previewImg: '/poster.jpg'},
            ],
        },
    ],
};

test.each([1, 3, 10])('selects the first %i distinct logical images in config order', (limit) => {
    const result = collectImages(content, {limit});
    expect(result).toEqual(
        [
            {src: '/bg.svg'},
            {src: '/d.png.webp', mobile: '/m.png.webp', tablet: '/t.png.webp'},
            {src: '/card.png.webp'},
            {src: 'https://cdn.test/bg.jpg.webp'},
            {src: 'img/slide.avif'},
            {src: '/slide2.webp'},
            {src: '/poster.jpg'},
        ].slice(0, limit),
    );
});

test('ignores unrelated URLs, malformed entries and hidden images', () => {
    const block = {
        shareImage: '/share.jpg',
        url: '/link.png',
        video: {src: ['/video.mp4']},
        icon: 'arrow',
        images: [
            null,
            'data:image/gif;base64,abc',
            'blob:https://cloud.test/a.png',
            // eslint-disable-next-line no-script-url -- Verify that the collector rejects script URLs.
            'javascript:example.jpg',
            {src: '/hidden.png', hide: true},
            {src: '/lazy.png', loading: 'lazy'},
            {src: '/low.png', fetchPriority: 'low'},
            {src: 1},
        ],
    };
    const blocks: unknown[] = [block];
    blocks.push(blocks);
    expect(collectImages({blocks}, {limit: 3})).toEqual([]);
    expect(collectImages(undefined, {limit: 3})).toEqual([]);
});

test('uses the desktop compression setting for all variants and deduplicates final URLs', () => {
    const images = [
        {src: '/a.JPEG', tablet: '/t.webp', mobile: '/m.png'},
        '/a.JPEG.webp',
        {src: '/b.jpg', disableCompress: true, mobile: '/m.jpg'},
        {src: '/c.png?v=1', mobile: '/small.jpg'},
    ];
    expect(collectImages({images}, {limit: 3})).toEqual([
        {src: '/a.JPEG.webp', tablet: '/t.webp', mobile: '/m.png.webp'},
        {src: '/b.jpg', mobile: '/m.jpg'},
        {src: '/c.png?v=1', mobile: '/small.jpg'},
    ]);
});

test('matches custom paths across arrays and shared objects without mutating content', () => {
    const media = Object.freeze({desktop: {src: '/hero.jpg'}});
    const page = Object.freeze({ignored: media, cards: [{media}], image: '/last.png'});
    const customPaths = ['cards[].media.desktop.src'];
    expect(collectImages(page, {limit: 2, customPaths, disableCompress: true})).toEqual([
        {src: '/hero.jpg'},
        {src: '/last.png'},
    ]);
});

test('prefers block rules over generic overrides and skips videos', () => {
    const customPaths = [
        {blockType: 'card', path: 'image', disableCompress: true},
        {path: 'image', disableCompress: false},
    ];
    const blocks = [{type: 'card', image: '/a.png'}, {image: '/clip.mp4'}, {image: '/b.png'}];
    expect(collectImages({blocks}, {limit: 3, customPaths})).toEqual([
        {src: '/a.png'},
        {src: '/b.png.webp'},
    ]);
});

test('stops reading content as soon as the limit is reached', () => {
    const page = {
        image: '/first.svg',
        get children() {
            throw new Error('Unexpected traversal');
        },
    };
    expect(collectImages(page, {limit: 0})).toEqual([]);
    expect(collectImages(page, {limit: 1})).toEqual([{src: '/first.svg'}]);
});

test.each([-1, 0.5, NaN, Infinity])(
    'rejects invalid limits (%s) before reading content',
    (limit) => {
        const page = {
            get image() {
                throw new Error('Unexpected traversal');
            },
        };
        expect(collectImages(page, {limit})).toEqual([]);
    },
);

test('prefers longer paths and then later rules of the same length', () => {
    const customPaths = [
        {path: 'background.image', disableCompress: true},
        {path: 'image', disableCompress: false},
        {path: 'poster', disableCompress: false},
    ];
    const page = {background: {image: '/bg.png'}, poster: '/poster.jpg'};
    expect(collectImages(page, {limit: 2, customPaths})).toEqual([
        {src: '/bg.png'},
        {src: '/poster.jpg.webp'},
    ]);
});

test('resolves responsive sources with independent compression and custom breakpoints', () => {
    const customPaths = [
        {
            blockType: 'hero',
            path: 'media',
            sources: {desktop: 'large.src', tablet: 'medium.src', mobile: 'small.src'},
            independentSources: true,
            mobileMaxWidth: 480,
            tabletMaxWidth: 960,
        },
    ];
    const media = {
        large: {src: '/large.svg'},
        medium: {src: '/medium.png'},
        small: {src: '/small.jpg'},
    };
    expect(collectImages({type: 'hero', media}, {limit: 1, customPaths})).toEqual([
        {
            src: '/large.svg',
            tablet: '/medium.png.webp',
            mobile: '/small.jpg.webp',
            mobileMaxWidth: 480,
            tabletMaxWidth: 960,
        },
    ]);
});

test('falls back to the light theme and inherits compression settings from ancestors', () => {
    const page = {disableCompress: true, children: [{image: {light: '/day.jpg'}}]};
    expect(collectImages(page, {theme: 'dark', limit: 1})).toEqual([{src: '/day.jpg'}]);
});
