import {BannerExample, contentSizes, defaultProps, monochromeButton} from '../__stories__/examples';
import type {InputBannerProps} from '../types';

export const Default = () => <BannerExample {...defaultProps} />;
export const LongButton = () => (
    <BannerExample {...defaultProps} button={{text: 'Submit the form again'}} />
);
export const LongContent = () => (
    <BannerExample
        {...defaultProps}
        content={{
            title: `${defaultProps.content.title} `.repeat(8),
            description: `${defaultProps.content.description} `.repeat(8),
        }}
    />
);
export const Success = () => <BannerExample {...defaultProps} state="success" />;

export const DarkTheme = () => (
    <BannerExample {...defaultProps} theme="dark" button={monochromeButton} />
);
export const DarkSuccess = () => (
    <BannerExample
        {...defaultProps}
        state="success"
        theme="dark"
        background="base"
        successContent={{
            ...defaultProps.successContent,
            button: {...defaultProps.successContent.button, theme: monochromeButton.theme},
        }}
    />
);

export const Contrast = () => (
    <BannerExample
        {...defaultProps}
        background="contrast"
        theme="dark"
        button={monochromeButton}
        qa="contrast"
    />
);
export const Brand = ({theme = 'dark'}: Pick<InputBannerProps, 'theme'>) => (
    <BannerExample {...defaultProps} background="brand" theme={theme} button={monochromeButton} />
);
export const Outline = ({theme = 'default'}: Pick<InputBannerProps, 'theme'>) => (
    <BannerExample {...defaultProps} background="outline" theme={theme} />
);
export const Custom = () => (
    <BannerExample {...defaultProps} background="#e9b8ff" theme="light" qa="custom" />
);

export const ContentSizes = () => (
    <div>
        {contentSizes.map((contentSize) => (
            <section key={contentSize}>
                <h3>{contentSize.toUpperCase()}</h3>
                <BannerExample {...defaultProps} contentSize={contentSize} />
            </section>
        ))}
    </div>
);
