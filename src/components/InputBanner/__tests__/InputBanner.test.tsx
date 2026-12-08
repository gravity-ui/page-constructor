import type * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {ThemeContext} from '../../../context/theme';
import {Theme} from '../../../models/common';
import InputBanner from '../InputBanner';
import type {InputBannerProps} from '../types';

const baseProps: InputBannerProps = {
    title: 'Get the guide',
    description: 'We will send it to your email.',
    input: {
        type: 'email',
        placeholder: 'name@example.com',
        controlProps: {'aria-label': 'Email', required: true},
    },
    button: {text: 'Send'},
    checkbox: {content: 'I agree', controlProps: {required: true}},
    qa: 'input-banner',
    successContent: {
        title: 'Done!',
        description: 'Check your inbox.',
        button: {text: 'Send again'},
    },
};

const renderBanner = (props: InputBannerProps) =>
    render(
        <ThemeProvider theme="light">
            <InputBanner {...props} />
        </ThemeProvider>,
    );

describe('InputBanner', () => {
    test('renders the form without success content', () => {
        renderBanner({...baseProps, state: 'default', successContent: undefined});

        expect(screen.getByRole('textbox', {name: 'Email'})).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    test('submits the field value and checkbox state', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        renderBanner({...baseProps, onSubmit});

        await user.type(screen.getByRole('textbox', {name: 'Email'}), 'reader@example.com');
        await user.click(screen.getByRole('checkbox', {name: 'I agree'}));
        const formButton = screen.getByRole('button', {name: 'Send'});
        expect(formButton).toHaveAttribute('type', 'submit');
        await user.click(formButton);

        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith('reader@example.com', true, expect.any(Object));
    });

    test('keeps initial values and forwards field updates', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        const onInputUpdate = jest.fn();
        const onCheckboxUpdate = jest.fn();
        renderBanner({
            ...baseProps,
            input: {
                ...baseProps.input,
                defaultValue: 'reader@example.com',
                onUpdate: onInputUpdate,
            },
            checkbox: {
                content: 'I agree',
                defaultChecked: true,
                onUpdate: onCheckboxUpdate,
            },
            onSubmit,
        });

        const input = screen.getByRole('textbox', {name: 'Email'});
        expect(input).toHaveValue('reader@example.com');
        expect(screen.getByRole('checkbox', {name: 'I agree'})).toBeChecked();

        await user.clear(input);
        await user.type(input, 'next@example.com');
        await user.click(screen.getByRole('checkbox', {name: 'I agree'}));
        await user.click(screen.getByRole('button', {name: 'Send'}));

        expect(onInputUpdate).toHaveBeenLastCalledWith('next@example.com');
        expect(onCheckboxUpdate).toHaveBeenCalledWith(false);
        expect(onSubmit).toHaveBeenCalledWith('next@example.com', false, expect.any(Object));
    });

    test('uses externally controlled field values and supports no checkbox', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        const {rerender} = renderBanner({
            ...baseProps,
            input: {...baseProps.input, value: 'first@example.com'},
            checkbox: undefined,
            onSubmit,
        });

        await user.click(screen.getByRole('button', {name: 'Send'}));
        expect(onSubmit).toHaveBeenLastCalledWith('first@example.com', false, expect.any(Object));

        rerender(
            <ThemeProvider theme="light">
                <InputBanner
                    {...baseProps}
                    input={{...baseProps.input, value: 'second@example.com'}}
                    checkbox={undefined}
                    onSubmit={onSubmit}
                />
            </ThemeProvider>,
        );

        await user.click(screen.getByRole('button', {name: 'Send'}));
        expect(onSubmit).toHaveBeenLastCalledWith('second@example.com', false, expect.any(Object));
    });

    test('switches to success content and runs the success action', async () => {
        const user = userEvent.setup();
        const onButtonClick = jest.fn();
        const {rerender} = renderBanner(baseProps);

        rerender(
            <ThemeProvider theme="light">
                <InputBanner
                    {...baseProps}
                    state="success"
                    successContent={{
                        ...baseProps.successContent,
                        title: 'Done!',
                        button: {text: 'Send again', onClick: onButtonClick},
                    }}
                />
            </ThemeProvider>,
        );

        expect(screen.getByTestId('input-banner')).toHaveClass('pc-input-banner_state_success');
        expect(screen.getByText('Done!')).toBeInTheDocument();
        expect(screen.getByRole('textbox', {hidden: true})).toBeDisabled();

        const successButton = screen.getByRole('button', {name: 'Send again'});
        expect(successButton).toHaveAttribute('type', 'button');
        await user.click(successButton);
        expect(onButtonClick).toHaveBeenCalledTimes(1);
    });

    test('allows custom themed colors, compact content, and spacing overrides', () => {
        renderBanner({
            ...baseProps,
            variant: 'custom',
            background: {color: {light: '#eeeeee', dark: '#111111'}, textColor: 'white'},
            contentSize: 'm',
            style: {'--pc-input-banner-padding': '0'} as React.CSSProperties,
            checkbox: undefined,
        });
        const banner = screen.getByTestId('input-banner');

        expect(banner).toHaveClass('pc-input-banner_variant_custom');
        expect(screen.getByRole('heading', {name: 'Get the guide'})).toHaveClass(
            'pc-title-item_size_sm',
        );
        expect(banner).toHaveStyle({'--pc-input-banner-padding': '0'});
        expect(screen.getByTestId('input-banner-card')).toHaveStyle({
            backgroundColor: '#eeeeee',
            color: 'white',
        });
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    test('resolves custom colors from the page theme', () => {
        const props = {
            ...baseProps,
            variant: 'custom' as const,
            background: {color: {light: '#eeeeee', dark: '#111111'}},
        };
        const {rerender} = render(
            <ThemeContext.Provider value={{theme: Theme.Dark}}>
                <ThemeProvider theme="dark">
                    <InputBanner {...props} />
                </ThemeProvider>
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('input-banner')).toHaveClass('pc-input-banner_theme_dark');
        expect(screen.getByTestId('input-banner-card')).toHaveStyle({backgroundColor: '#111111'});

        rerender(
            <ThemeContext.Provider value={{theme: Theme.Light}}>
                <ThemeProvider theme="light">
                    <InputBanner {...props} />
                </ThemeProvider>
            </ThemeContext.Provider>,
        );

        expect(screen.getByTestId('input-banner')).toHaveClass('pc-input-banner_theme_light');
        expect(screen.getByTestId('input-banner-card')).toHaveStyle({backgroundColor: '#eeeeee'});
    });

    test('uses a contrasting palette for the contrast variant', () => {
        renderBanner({...baseProps, variant: 'contrast'});

        const banner = screen.getByTestId('input-banner');
        expect(banner).toHaveClass('pc-input-banner_variant_contrast');
        expect(banner).toHaveClass('pc-input-banner_theme_dark');
        expect(screen.getByRole('button', {name: 'Send'})).toHaveClass(
            'pc-button-block_theme_normal-contrast',
        );
    });

    test('preserves an explicit button theme on the brand variant', () => {
        renderBanner({
            ...baseProps,
            variant: 'brand',
            button: {text: 'Send', theme: 'outlined'},
        });

        expect(screen.getByRole('button', {name: 'Send'})).toHaveClass(
            'pc-button-block_theme_outlined',
        );
        expect(screen.getByRole('button', {name: 'Send'})).not.toHaveClass(
            'pc-input-banner__button_brand-default',
        );
    });

    test('uses contrasting button themes for base and brand variants', () => {
        const {rerender} = renderBanner(baseProps);
        expect(screen.getByRole('button', {name: 'Send'})).toHaveClass(
            'pc-button-block_theme_contrast',
        );

        rerender(
            <ThemeProvider theme="light">
                <InputBanner {...baseProps} variant="brand" />
            </ThemeProvider>,
        );
        expect(screen.getByRole('button', {name: 'Send'})).toHaveClass(
            'pc-button-block_theme_normal-contrast',
        );
    });
});
