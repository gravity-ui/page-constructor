import * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render, screen, waitFor} from '@testing-library/react';

import FormGenerator from '../../../form-generator-v2/FormGenerator';
import type {Content} from '../../../form-generator-v2/types';
import {ThemeContext} from '../../../gravity-blocks/context/theme';
import {LayoutItemProps, Theme} from '../../../models';
import LayoutItem from '../LayoutItem';
import {form} from '../form';

const Editor = ({initial}: {initial: Content}) => {
    const [content, setContent] = React.useState(initial);
    const [theme, setTheme] = React.useState(Theme.Light);

    return (
        <ThemeProvider theme="light">
            <ThemeContext.Provider value={{theme}}>
                <FormGenerator blockConfig={form} contentConfig={content} onUpdate={setContent} />
                <button type="button" onClick={() => setTheme(Theme.Dark)}>
                    Dark preview
                </button>
                <div data-qa="preview">
                    <LayoutItem {...(content as unknown as LayoutItemProps)} />
                </div>
                <output data-qa="saved-content">{JSON.stringify(content)}</output>
            </ThemeContext.Provider>
        </ThemeProvider>
    );
};

const savedContent = () => JSON.parse(screen.getByTestId('saved-content').textContent || '{}');

const chooseSelectOption = (container: HTMLElement, path: string, option: string) => {
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
    const hidden = container.querySelector<HTMLInputElement>(`[name="${path}"]`);
    // eslint-disable-next-line testing-library/no-node-access
    const button = hidden?.parentElement?.querySelector('button');
    expect(button).toBeInTheDocument();
    fireEvent.click(button as HTMLButtonElement);
    fireEvent.click(screen.getAllByRole('option', {name: option}).at(-1) as HTMLElement);
};

describe('LayoutItem editor form', () => {
    beforeAll(() => {
        jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
        window.matchMedia = (query) =>
            ({
                media: query,
                matches: false,
                onchange: null,
                addEventListener: () => undefined,
                removeEventListener: () => undefined,
                addListener: () => undefined,
                removeListener: () => undefined,
                dispatchEvent: () => true,
            }) as MediaQueryList;
    });

    afterAll(() => jest.restoreAllMocks());

    test('edits a legacy card without setting a media type', async () => {
        const {container} = render(
            <Editor
                initial={{
                    content: {title: 'Original title', text: 'Original text'},
                    media: {image: '/plain.png'},
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const title = container.querySelector<HTMLInputElement>('input[name="content.title"]');
        expect(title).not.toBeNull();
        fireEvent.change(title as HTMLInputElement, {target: {value: 'Edited title'}});

        await waitFor(() => {
            expect(screen.getByTestId('preview')).toHaveTextContent('Edited title');
        });
        expect(savedContent().content.title).toBe('Edited title');
        expect(savedContent().media.image).toBe('/plain.png');
        expect(savedContent()).not.toHaveProperty('_mediaType');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.image"]')).toBeNull();
    });

    test('keeps object titles and themed image paths while changing the preview theme', async () => {
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'image',
                    content: {title: {text: 'Object title', url: '/title'}, theme: 'default'},
                    media: {
                        light: {image: {src: '/light.png', alt: 'Light'}},
                        dark: {image: {src: '/dark.png', alt: 'Dark'}},
                    },
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const title = container.querySelector<HTMLInputElement>('input[name="content.title.text"]');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const light = container.querySelector<HTMLInputElement>(
            'input[name="media.light.image.src"]',
        );
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const alt = container.querySelector<HTMLInputElement>(
            'input[name="media.light.image.alt"]',
        );
        expect(title).not.toBeNull();
        expect(light).not.toBeNull();
        fireEvent.change(title as HTMLInputElement, {target: {value: 'Updated object title'}});
        fireEvent.change(light as HTMLInputElement, {target: {value: '/new-light.png'}});
        fireEvent.change(alt as HTMLInputElement, {target: {value: 'Updated light image'}});

        await waitFor(() => {
            expect(savedContent().content.title).toEqual({
                text: 'Updated object title',
                url: '/title',
            });
        });
        expect(savedContent().media.light.image).toEqual({
            src: '/new-light.png',
            alt: 'Updated light image',
        });
        // eslint-disable-next-line testing-library/no-node-access
        const previewImage = screen.getByTestId('preview').querySelector('img');
        expect(previewImage).toHaveAttribute('src', '/new-light.png');
        expect(previewImage).toHaveAttribute('alt', 'Updated light image');

        fireEvent.click(screen.getByRole('button', {name: 'Dark preview'}));
        expect(savedContent().media.dark.image.src).toBe('/dark.png');
        expect(previewImage).toHaveAttribute('src', '/dark.png');
        expect(screen.getByTestId('preview')).toHaveTextContent('Updated object title');

        const textHeader = screen.getByRole('button', {name: 'Text'});
        // eslint-disable-next-line testing-library/no-node-access
        const clearMenu = textHeader.parentElement?.querySelector(
            '.g-dropdown-menu__switcher-button',
        );
        fireEvent.click(clearMenu as HTMLButtonElement);
        fireEvent.click(screen.getByText('Clear all fields'));
        fireEvent.click(screen.getByRole('button', {name: 'Approve'}));
        await waitFor(() => expect(savedContent().content).not.toHaveProperty('title'));
    });

    test('edits a legacy image URL without changing its shape or the other theme', () => {
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'image',
                    content: {title: 'Card'},
                    media: {light: {image: '/light.png'}, dark: {image: '/dark.png'}},
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const url = container.querySelector<HTMLInputElement>('input[name="media.light.image"]');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.light.image.alt"]')).toBeNull();
        expect(url).toHaveValue('/light.png');
        fireEvent.change(url as HTMLInputElement, {target: {value: '/updated-light.png'}});

        expect(savedContent().media.light.image).toBe('/updated-light.png');
        expect(savedContent().media.dark.image).toBe('/dark.png');
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/updated-light.png',
        );
    });

    test('does not expose single image inputs for an image array', () => {
        const images = ['/first.png', '/second.png'];
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'image',
                    content: {title: 'Card'},
                    media: {image: images, disableImageSliderForArrayInput: true},
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name^="media.image"]')).toBeNull();
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/first.png',
        );
        expect(savedContent().media.image).toEqual(images);
    });

    test.each([
        {name: 'with a light image', light: {image: '/light.png'}},
        {name: 'with an empty light branch', light: {}},
    ])('clears only advanced image settings ($name)', ({light}) => {
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'image',
                    content: {title: 'Card'},
                    media: {light, dark: {image: '/dark.png'}},
                }}
            />,
        );

        fireEvent.click(screen.getByRole('button', {name: 'Advanced settings'}));
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const parallax = container.querySelector<HTMLInputElement>(
            'input[name="media.light.parallax"]',
        );
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const animation = container.querySelector<HTMLInputElement>(
            'input[name="media.light.animated"]',
        );
        expect(parallax).not.toBeNull();
        expect(animation).not.toBeNull();
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.dark.parallax"]')).toBeNull();

        fireEvent.click(parallax as HTMLInputElement);
        fireEvent.click(animation as HTMLInputElement);
        expect(savedContent().media.light.parallax).toBe(true);
        expect(savedContent().media.light.animated).toBe(true);
        expect(savedContent().media.dark).toEqual({image: '/dark.png'});

        fireEvent.click(screen.getByRole('button', {name: 'Dark preview'}));

        const header = screen.getByRole('button', {name: 'Advanced settings'});
        // eslint-disable-next-line testing-library/no-node-access
        const clearMenu = header.parentElement?.querySelector('.g-dropdown-menu__switcher-button');
        fireEvent.click(clearMenu as HTMLButtonElement);
        fireEvent.click(screen.getByText('Clear all fields'));
        fireEvent.click(screen.getByRole('button', {name: 'Approve'}));

        expect(savedContent().media).toEqual({
            light,
            dark: {image: '/dark.png'},
        });
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/dark.png',
        );
    });

    test('adds Meta info strings through the section button and updates the preview', () => {
        const {container} = render(<Editor initial={{content: {title: 'Card'}}} />);

        fireEvent.click(screen.getByRole('button', {name: 'Meta info'}));
        expect(savedContent().metaInfo).toEqual(['']);

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const first = container.querySelector<HTMLInputElement>('input[name="metaInfo[0]"]');
        expect(first).not.toBeNull();
        fireEvent.change(first as HTMLInputElement, {target: {value: 'First label'}});
        expect(savedContent().metaInfo).toEqual(['First label']);
        expect(screen.getByTestId('preview')).toHaveTextContent('First label');

        fireEvent.click(screen.getByRole('button', {name: 'Meta item 1'}));
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const second = container.querySelector<HTMLInputElement>('input[name="metaInfo[1]"]');
        expect(second).not.toBeNull();
        fireEvent.change(second as HTMLInputElement, {target: {value: 'Second label'}});
        expect(savedContent().metaInfo).toEqual(['First label', 'Second label']);

        fireEvent.click(screen.getByRole('button', {name: 'Remove Meta item 0'}));
        expect(savedContent().metaInfo).toEqual(['Second label']);
        fireEvent.click(screen.getByRole('button', {name: 'Remove Meta item 0'}));
        expect(savedContent().metaInfo).toEqual([]);
    });

    test('clears only Meta info through the section menu and accepts a new item', () => {
        const {container} = render(
            <Editor initial={{content: {title: 'Card'}, metaInfo: ['First', 'Second']}} />,
        );

        const header = screen.getByRole('button', {name: 'Meta info'});
        // eslint-disable-next-line testing-library/no-node-access
        const clearMenu = header.parentElement?.querySelector('.g-dropdown-menu__switcher-button');
        fireEvent.click(clearMenu as HTMLButtonElement);
        fireEvent.click(screen.getByText('Clear all fields'));
        fireEvent.click(screen.getByRole('button', {name: 'Approve'}));

        expect(savedContent()).not.toHaveProperty('metaInfo');
        expect(savedContent().content.title).toBe('Card');
        expect(screen.getByTestId('preview')).not.toHaveTextContent('First');

        fireEvent.click(screen.getByRole('button', {name: 'Meta info'}));
        expect(savedContent().metaInfo).toEqual(['']);
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="metaInfo[0]"]')).not.toBeNull();
    });

    test('edits the Content list URL icon directly in the item card', () => {
        const {container} = render(<Editor initial={{content: {title: 'Card', list: []}}} />);

        fireEvent.click(screen.getByRole('button', {name: 'Content list'}));
        expect(savedContent().content.list).toHaveLength(1);
        expect(screen.getByRole('button', {name: 'Item 1'})).toBeInTheDocument();

        expect(screen.queryByRole('button', {name: 'URL icon'})).not.toBeInTheDocument();
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const iconUrl = container.querySelector<HTMLInputElement>(
            'input[name="content.list[0].icon"]',
        );
        expect(iconUrl).not.toBeNull();
        fireEvent.change(iconUrl as HTMLInputElement, {target: {value: '/icon.svg'}});

        expect(savedContent().content.list[0].icon).toBe('/icon.svg');
        // eslint-disable-next-line testing-library/no-node-access
        const previewIcon = screen.getByTestId('preview').querySelector('img');
        expect(previewIcon).toHaveAttribute('src', '/icon.svg');
    });

    test('keeps existing themed Content list icons when opening the form and switching preview theme', () => {
        const {container} = render(
            <Editor
                initial={{
                    content: {
                        title: 'Card',
                        list: [
                            {
                                title: 'Point',
                                icon: {
                                    light: {src: '/light.svg', alt: 'Light'},
                                    dark: '/dark.svg',
                                },
                            },
                        ],
                    },
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const iconUrl = container.querySelector<HTMLInputElement>(
            'input[name="content.list[0].icon"]',
        );
        expect(iconUrl).not.toBeNull();
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="content.list[0].icon.light.src"]')).toBeNull();

        expect(savedContent().content.list[0].icon).toEqual({
            light: {src: '/light.svg', alt: 'Light'},
            dark: '/dark.svg',
        });
        // eslint-disable-next-line testing-library/no-node-access
        const previewIcon = screen.getByTestId('preview').querySelector('img');
        expect(previewIcon).toHaveAttribute('src', '/light.svg');

        fireEvent.click(screen.getByRole('button', {name: 'Dark preview'}));
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/dark.svg',
        );
    });

    test('adds, edits, removes, and adds button rows while enabling control position', async () => {
        const {container} = render(<Editor initial={{content: {title: 'Card', buttons: []}}} />);

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const footer = container.querySelector<HTMLInputElement>(
            'input[name="controlPosition"][value="footer"]',
        );
        expect(footer).toBeDisabled();

        fireEvent.click(screen.getByRole('button', {name: 'Buttons'}));
        await waitFor(() => expect(savedContent().content.buttons).toHaveLength(1));
        expect(footer).not.toBeDisabled();

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const firstText = container.querySelector<HTMLInputElement>(
            'input[name="content.buttons[0].text"]',
        );
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const firstUrl = container.querySelector<HTMLInputElement>(
            'input[name="content.buttons[0].url"]',
        );
        fireEvent.change(firstText as HTMLInputElement, {target: {value: 'First button'}});
        fireEvent.change(firstUrl as HTMLInputElement, {target: {value: '/first'}});
        expect(screen.getByTestId('preview')).toHaveTextContent('First button');

        fireEvent.click(screen.getByRole('button', {name: 'Button 1'}));
        expect(savedContent().content.buttons[0]).not.toHaveProperty('_iconType');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const secondText = container.querySelector<HTMLInputElement>(
            'input[name="content.buttons[1].text"]',
        );
        fireEvent.change(secondText as HTMLInputElement, {target: {value: 'Second button'}});
        chooseSelectOption(container, 'content.buttons[1]._iconType', 'Image URL');
        expect(savedContent().content.buttons[1]._iconType).toBe('image');
        expect(savedContent().content.buttons[1]).not.toHaveProperty('img');

        fireEvent.click(screen.getByRole('button', {name: 'Remove Button 0'}));
        expect(savedContent().content.buttons).toHaveLength(1);
        expect(savedContent().content.buttons[0]).toMatchObject({
            text: 'Second button',
            _iconType: 'image',
        });

        fireEvent.click(screen.getByRole('button', {name: 'Remove Button 0'}));
        expect(savedContent().content.buttons).toEqual([]);
        expect(footer).toBeDisabled();
        fireEvent.click(screen.getByRole('button', {name: 'Buttons'}));
        expect(savedContent().content.buttons).toHaveLength(1);
    });

    test('passes clean array rows to the editor key update callback', () => {
        const onUpdateByKey = jest.fn();
        render(
            <ThemeProvider theme="light">
                <FormGenerator
                    blockConfig={form}
                    contentConfig={{content: {buttons: [{text: 'Existing'}]}}}
                    onUpdateByKey={onUpdateByKey}
                />
            </ThemeProvider>,
        );

        fireEvent.click(screen.getByRole('button', {name: 'Button 1'}));
        expect(onUpdateByKey).toHaveBeenCalledWith('content.buttons', [{text: 'Existing'}, {}]);
    });

    test('keeps the image visible while selecting an icon without an automatic URL', () => {
        const {container} = render(
            <Editor initial={{content: {title: 'Card'}, media: {image: '/old-image.png'}}} />,
        );

        chooseSelectOption(container, '_mediaType', 'Icon');
        expect(savedContent()._mediaType).toBe('icon');
        expect(savedContent()).not.toHaveProperty('icon');
        expect(savedContent().media.image).toBe('/old-image.png');
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/old-image.png',
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const icon = container.querySelector<HTMLInputElement>('input[name="icon.light.value"]');
        expect(icon).toHaveValue('');
        fireEvent.change(icon as HTMLInputElement, {target: {value: '/icon.svg'}});
        expect(savedContent().icon).toEqual({light: {value: '/icon.svg'}});
        expect(savedContent().media.image).toBe('/old-image.png');
    });

    test('does not create video until a URL is entered and disables source-dependent controls', () => {
        const {container} = render(
            <Editor initial={{content: {title: 'Card'}, media: {image: '/old-image.png'}}} />,
        );

        chooseSelectOption(container, '_mediaType', 'Video');

        expect(savedContent()._mediaType).toBe('video');
        expect(savedContent().media).toEqual({image: '/old-image.png'});
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/old-image.png',
        );

        fireEvent.click(screen.getByRole('button', {name: 'Advanced settings'}));
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const muted = container.querySelector<HTMLInputElement>('input[name="media.video.muted"]');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const videoUrl = container.querySelector<HTMLInputElement>(
            'input[name="media.video.src[0]"]',
        );
        const player = screen.getByRole('combobox', {name: 'Default'});
        expect(videoUrl).toHaveValue('');
        expect(player).toBeDisabled();
        expect(muted).toBeDisabled();

        fireEvent.change(videoUrl as HTMLInputElement, {target: {value: '/movie.mp4'}});
        expect(player).not.toBeDisabled();
        expect(player).toHaveTextContent('Default');
        expect(muted).not.toBeDisabled();
        expect(savedContent().media.video).toEqual({src: ['/movie.mp4']});

        fireEvent.click(muted as HTMLInputElement);
        chooseSelectOption(container, 'media.video.type', 'Player');
        expect(savedContent().media.video).toEqual({
            src: ['/movie.mp4'],
            muted: true,
            type: 'player',
        });

        fireEvent.change(videoUrl as HTMLInputElement, {target: {value: ''}});
        expect(player).toBeDisabled();
        expect(muted).toBeDisabled();
        expect(savedContent().media.video.muted).toBe(true);
    });

    test('edits the light video without changing the saved dark video or image fallbacks', () => {
        const dark = {image: '/dark.png', video: {src: ['/dark.mp4']}};
        const {container} = render(
            <Editor
                initial={{
                    content: {title: 'Card'},
                    media: {
                        light: {image: '/light.png', video: {src: ['/light.mp4']}},
                        dark,
                    },
                }}
            />,
        );

        chooseSelectOption(container, '_mediaType', 'Video');
        expect(screen.queryByText('Light theme')).not.toBeInTheDocument();
        expect(screen.queryByText('Dark theme')).not.toBeInTheDocument();

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const url = container.querySelector<HTMLInputElement>(
            'input[name="media.light.video.src[0]"]',
        );
        expect(url).toHaveValue('/light.mp4');
        fireEvent.change(url as HTMLInputElement, {target: {value: '/new-light.mp4'}});
        expect(savedContent().media.light).toEqual({
            image: '/light.png',
            video: {src: ['/new-light.mp4']},
        });
        expect(savedContent().media.dark).toEqual(dark);

        chooseSelectOption(container, '_mediaType', 'Image');
        expect(savedContent()._mediaType).toBe('image');
        expect(url).not.toBeInTheDocument();
        expect(savedContent().media.light.video.src).toEqual(['/new-light.mp4']);
        expect(savedContent().media.dark).toEqual(dark);
    });

    test('sends one field update to the editor when changing a themed preview', () => {
        const onUpdateByKey = jest.fn();
        const light = {image: '/fallback.png', video: {src: ['/movie.mp4']}};
        const {container} = render(
            <ThemeProvider theme="light">
                <FormGenerator
                    blockConfig={form}
                    contentConfig={{_mediaType: 'video', media: {light}}}
                    onUpdateByKey={onUpdateByKey}
                />
            </ThemeProvider>,
        );
        onUpdateByKey.mockClear();

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const preview = container.querySelector<HTMLInputElement>(
            'input[name="media.light.previewImg"]',
        );
        fireEvent.change(preview as HTMLInputElement, {target: {value: '/preview.png'}});

        expect(onUpdateByKey).toHaveBeenCalledTimes(1);
        expect(onUpdateByKey).toHaveBeenCalledWith('media.light.previewImg', '/preview.png');
    });

    test('keeps the preview URL when changing from Video to YouTube', () => {
        const media = {video: {src: ['/old.mp4']}, previewImg: '/old.png', ratio: 'auto'};
        const {container} = render(
            <Editor initial={{_mediaType: 'video', content: {title: 'Card'}, media}} />,
        );

        chooseSelectOption(container, '_mediaType', 'YouTube');

        expect(savedContent()._mediaType).toBe('youtube');
        expect(savedContent().media).toEqual(media);
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.previewImg"]')).toHaveValue('/old.png');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.youtube"]')).toHaveValue('');
    });

    test('keeps the hidden light ratio and dark image when switching from default video to image', () => {
        const media = {light: {ratio: 'auto'}, dark: {image: '/dark.png'}};
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'video',
                    content: {title: 'Card'},
                    media,
                }}
            />,
        );

        expect(screen.queryByText('Ratio')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Dark preview'}));
        chooseSelectOption(container, '_mediaType', 'Image');

        expect(savedContent().media).toEqual(media);
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/dark.png',
        );
    });

    test.each([
        {
            type: 'YouTube',
            path: 'youtube',
            url: 'https://www.youtube.com/watch?v=0Qd3T6skprA',
            darkUrl: 'https://www.youtube.com/watch?v=m0AKJMGxwpE',
        },
        {
            type: 'Video iframe',
            path: 'videoIframe',
            url: 'https://example.com/embed/light',
            darkUrl: 'https://example.com/embed/dark',
        },
    ])('edits the $type URL without overwriting the dark theme', ({type, path, url, darkUrl}) => {
        const media = {light: {image: '/light.png'}, dark: {image: '/dark.png', [path]: darkUrl}};
        const {container} = render(<Editor initial={{content: {title: 'Card'}, media}} />);

        chooseSelectOption(container, '_mediaType', type);

        expect(savedContent()._mediaType).toBe(path);
        expect(screen.queryByText('Ratio')).not.toBeInTheDocument();
        expect(savedContent().media).toEqual(media);
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const urlInput = container.querySelector<HTMLInputElement>(
            `input[name="media.light.${path}"]`,
        );
        expect(urlInput).toHaveValue('');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector(`input[name="media.dark.${path}"]`)).toBeNull();

        fireEvent.change(urlInput as HTMLInputElement, {target: {value: url}});
        expect(savedContent().media).toEqual({...media, light: {...media.light, [path]: url}});
    });

    test('preserves the selected type when editing unrelated content with an empty iframe URL', () => {
        const {container} = render(
            <Editor initial={{content: {title: 'Card'}, media: {image: '/fallback.png'}}} />,
        );

        chooseSelectOption(container, '_mediaType', 'Video iframe');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const title = container.querySelector<HTMLInputElement>('input[name="content.title"]');
        fireEvent.change(title as HTMLInputElement, {target: {value: 'Edited title'}});

        expect(savedContent()._mediaType).toBe('videoIframe');
        expect(savedContent().content.title).toBe('Edited title');
        expect(savedContent().media).toEqual({image: '/fallback.png'});
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="media.videoIframe"]')).toHaveValue('');
    });

    test('edits the light icon position while retaining the dark icon and position', () => {
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: 'icon',
                    content: {title: 'Card'},
                    icon: {
                        light: {value: '/light.svg'},
                        dark: {value: '/dark.svg', position: 'top'},
                    },
                }}
            />,
        );

        expect(savedContent().icon.light).not.toHaveProperty('position');

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const left = container.querySelector<HTMLInputElement>(
            'input[name="icon.light.position"][value="left"]',
        );
        expect(left).toBeInTheDocument();
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        expect(container.querySelector('input[name="icon.dark.position"]')).toBeNull();
        fireEvent.click(left as HTMLInputElement);

        expect(savedContent().icon.light.position).toBe('left');
        expect(savedContent().icon.dark.position).toBe('top');
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('.pc-icon-wrapper')).toHaveClass(
            'pc-icon-wrapper_icon-position_left',
        );

        fireEvent.click(screen.getByRole('button', {name: 'Dark preview'}));
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('img')).toHaveAttribute(
            'src',
            '/dark.svg',
        );
        // eslint-disable-next-line testing-library/no-node-access
        expect(screen.getByTestId('preview').querySelector('.pc-icon-wrapper')).toHaveClass(
            'pc-icon-wrapper_icon-position_top',
        );
    });

    test.each([
        {shape: 'string', img: '/second-icon.png'},
        {
            shape: 'object',
            img: {
                url: '/second-icon.png',
                alt: 'Second icon',
                position: 'right',
                className: 'custom-icon',
            },
        },
    ])('None clears a $shape button icon and optional link target', async ({img}) => {
        const {container} = render(
            <Editor
                initial={{
                    content: {
                        title: 'Card',
                        buttons: [
                            {text: 'First button', url: '/first', img: '/first-icon.png'},
                            {text: 'Second button', url: '/second', img},
                        ],
                        links: [{text: 'Link', url: '/link', theme: 'normal', target: '_blank'}],
                    },
                }}
            />,
        );

        chooseSelectOption(container, 'content.buttons[1]._iconType', 'None');
        chooseSelectOption(container, 'content.links[0].target', 'None');
        await waitFor(() => {
            expect(savedContent().content.buttons[1]).not.toHaveProperty('img');
        });
        expect(savedContent().content.links[0]).not.toHaveProperty('target');
        expect(savedContent().content.buttons[0].img).toBe('/first-icon.png');
        expect(savedContent().content.buttons[1].url).toBe('/second');
        expect(savedContent().content.links[0].url).toBe('/link');
        expect(savedContent().content.buttons[1]._iconType).toBe('none');
    });

    test('removes nested analytics events without clearing the button', () => {
        render(
            <Editor
                initial={{
                    content: {
                        buttons: [
                            {
                                text: 'Learn more',
                                url: '/details',
                                analyticsEvents: [{name: 'First'}, {name: 'Second'}],
                            },
                        ],
                    },
                }}
            />,
        );

        fireEvent.click(screen.getByRole('button', {name: 'Remove Event 0'}));
        expect(savedContent().content.buttons[0].analyticsEvents).toEqual([{name: 'Second'}]);

        const header = screen.getByRole('button', {name: 'Analytics tracking'});
        // eslint-disable-next-line testing-library/no-node-access
        const clearMenu = header.parentElement?.querySelector('.g-dropdown-menu__switcher-button');
        fireEvent.click(clearMenu as HTMLButtonElement);
        fireEvent.click(screen.getByText('Clear all fields'));
        fireEvent.click(screen.getByRole('button', {name: 'Approve'}));

        expect(savedContent().content.buttons[0]).toEqual({text: 'Learn more', url: '/details'});
    });

    test('Link Arrow remains saved while disabled for Underline', () => {
        const {container} = render(
            <Editor
                initial={{
                    content: {
                        title: 'Card',
                        links: [{text: 'Link', url: '/link', theme: 'file-link', arrow: true}],
                    },
                }}
            />,
        );

        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const arrow = container.querySelector<HTMLInputElement>(
            'input[name="content.links[0].arrow"]',
        );
        expect(arrow).toBeDisabled();
        expect(savedContent().content.links[0].arrow).toBe(true);

        chooseSelectOption(container, 'content.links[0].theme', 'Default');
        expect(arrow).not.toBeDisabled();
        fireEvent.click(arrow as HTMLInputElement);
        expect(savedContent().content.links[0].arrow).toBe(false);
    });

    test.each([
        {
            type: 'image',
            media: {image: '/old-image.png', height: 120},
            afterClear: {height: 120},
        },
        {
            type: 'video',
            media: {video: {src: ['/old.mp4', '/keep.mp4']}, height: 120},
            afterClear: {video: {src: ['/keep.mp4']}, height: 120},
        },
    ])('clears the editable $type source', async ({type, media, afterClear}) => {
        const {container} = render(
            <Editor
                initial={{
                    _mediaType: type,
                    content: {title: 'Keep title', text: 'Keep text'},
                    media,
                    icon: {value: '/old-icon.svg'},
                    fullscreen: true,
                }}
            />,
        );

        const mediaHeader = screen.getByRole('button', {name: 'Media'});
        // eslint-disable-next-line testing-library/no-node-access
        const menu = mediaHeader.parentElement?.querySelector('.g-dropdown-menu__switcher-button');
        expect(menu).not.toBeNull();
        fireEvent.click(menu as HTMLButtonElement);
        fireEvent.click(screen.getByText('Clear all fields'));
        fireEvent.click(screen.getByRole('button', {name: 'Approve'}));

        await waitFor(() => {
            expect(savedContent().media).toEqual(afterClear);
        });
        expect(savedContent()).not.toHaveProperty('_mediaType');
        expect(savedContent()).not.toHaveProperty('fullscreen');
        expect(savedContent()).not.toHaveProperty('icon');
        expect(savedContent().content).toMatchObject({title: 'Keep title', text: 'Keep text'});

        fireEvent.click(mediaHeader);
        chooseSelectOption(container, '_mediaType', 'Image');
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        const image = container.querySelector<HTMLInputElement>('input[name="media.image.src"]');
        expect(image).toHaveValue('');
        fireEvent.change(image as HTMLInputElement, {target: {value: '/new-image.png'}});
        expect(savedContent().media.image.src).toBe('/new-image.png');
        expect(savedContent()._mediaType).toBe('image');
    });
});
