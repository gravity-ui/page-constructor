import type * as React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';

import {useTheme} from '../../../context/theme';
import {Theme as PageTheme} from '../../../models';
import {getThemedValue} from '../../../utils';
import PromoBannerL from '../PromoBannerL';
import PromoBannerM from '../PromoBannerM';
import type {PromoBannerMProps} from '../types';

import type {ComparisonArgs} from './exampleData';

export interface ComparisonProps<Props> extends ComparisonArgs<Props> {
    showSpacing?: boolean;
}

function createPromoBannerExamples<Props extends PromoBannerMProps & React.Attributes>(
    Component: React.ComponentType<Props>,
) {
    const BannerExample = (args: Props) => {
        const pageTheme = useTheme();
        const {theme = 'default', background = 'base'} = args;
        const isDark = (theme === 'default' ? pageTheme : theme) === PageTheme.Dark;
        const previewTheme = isDark ? PageTheme.Dark : PageTheme.Light;
        const resolvedBackground = getThemedValue(background, previewTheme);
        const hasDarkOutline = isDark && resolvedBackground === 'outline';

        const example = (
            <div
                style={
                    {
                        maxWidth: 1328,
                        margin: '0 auto',
                        backgroundColor: hasDarkOutline
                            ? 'var(--g-color-base-background)'
                            : undefined,
                        '--pc-promo-banner-base-color':
                            theme === 'default' && isDark && resolvedBackground === 'base'
                                ? '#262626'
                                : undefined,
                        '--g-color-line-generic':
                            pageTheme === PageTheme.Light && !hasDarkOutline
                                ? '#12398d1a'
                                : undefined,
                    } as React.CSSProperties
                }
            >
                <Component {...args} />
            </div>
        );

        return hasDarkOutline ? (
            <ThemeProvider theme={previewTheme} scoped>
                {example}
            </ThemeProvider>
        ) : (
            example
        );
    };

    const Comparison = ({variants, showSpacing = false}: ComparisonProps<Props>) => {
        const pageTheme = useTheme();
        return (
            <div
                style={{
                    maxWidth: 1328,
                    margin: '0 auto',
                    ...(showSpacing && {display: 'grid', gap: 32}),
                }}
            >
                {variants.map(({label, props, buttonsOnDarkPage}) => {
                    const example = (
                        <BannerExample
                            {...props}
                            buttons={
                                pageTheme === PageTheme.Dark
                                    ? (buttonsOnDarkPage ?? props.buttons)
                                    : props.buttons
                            }
                        />
                    );
                    return (
                        <section key={label}>
                            <h3 style={{margin: showSpacing ? '0 24px 16px' : '0 48px'}}>
                                {label}
                            </h3>
                            {showSpacing ? (
                                <div style={{backgroundColor: 'var(--g-color-base-generic)'}}>
                                    {example}
                                </div>
                            ) : (
                                example
                            )}
                        </section>
                    );
                })}
            </div>
        );
    };

    return {BannerExample, Comparison};
}

export const {BannerExample: LargeExample, Comparison: LargeComparison} =
    createPromoBannerExamples(PromoBannerL);
export const {BannerExample: MediumExample, Comparison: MediumComparison} =
    createPromoBannerExamples(PromoBannerM);
