import {
    BannerExample,
    contentSizes,
    contrastButton,
    darkBackgroundColor,
    defaultProps,
} from '../__stories__/examples';

export const Default = () => <BannerExample {...defaultProps} />;
export const LongButton = () => (
    <BannerExample {...defaultProps} button={{text: 'Отправить повторно'}} />
);
export const Success = () => <BannerExample {...defaultProps} state="success" />;

export const DarkTheme = () => (
    <BannerExample
        {...defaultProps}
        theme="dark"
        background={darkBackgroundColor}
        button={contrastButton}
    />
);
export const DarkSuccess = () => (
    <BannerExample
        {...defaultProps}
        state="success"
        theme="dark"
        background={darkBackgroundColor}
        successContent={{
            ...defaultProps.successContent,
            button: {...defaultProps.successContent.button, theme: 'normal-contrast'},
        }}
    />
);

export const Contrast = () => (
    <BannerExample {...defaultProps} background="contrast" theme="dark" button={contrastButton} />
);
export const Brand = () => (
    <BannerExample {...defaultProps} background="brand" theme="dark" button={contrastButton} />
);
export const Outline = () => <BannerExample {...defaultProps} background="outline" />;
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
