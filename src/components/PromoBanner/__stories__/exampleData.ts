import {yfmTransform, yfmTransformInline} from '../../../../.storybook/utils';
import type {ContentTheme} from '../../../models';
import type {PromoBannerBackground, PromoBannerLProps, PromoBannerMProps} from '../types';

import data from './data.json';

type StoryButtons = NonNullable<PromoBannerMProps['buttons']>;

export interface ComparisonArgs<Props> {
    variants: {
        label: string;
        props: Props;
        buttonsOnDarkPage?: StoryButtons;
    }[];
}

export const defaultStoryButtons: StoryButtons = [{...data.buttons[0], theme: 'action'}];
export const contrastButtons: StoryButtons = [{...data.buttons[0], theme: 'normal-contrast'}];

export const largeStoryData: PromoBannerLProps = {...data.large, buttons: defaultStoryButtons};
export const mediumStoryData: PromoBannerMProps = {...data.medium, buttons: defaultStoryButtons};

export const largeDefaultArgs: PromoBannerLProps = {
    ...largeStoryData,
    background: 'base',
    theme: 'default',
    contentSize: 'l',
    position: 'default',
    image: {...largeStoryData.image, hasPadding: true, hasRadius: true},
};
export const mediumDefaultArgs: PromoBannerMProps = {...mediumStoryData, background: 'base'};

const backgrounds: {
    label: string;
    background: PromoBannerBackground;
    theme?: ContentTheme;
    buttons?: StoryButtons;
}[] = [
    {label: 'base', background: 'base'},
    {label: 'contrast', background: 'contrast', theme: 'dark', buttons: contrastButtons},
    {label: 'brand', background: 'brand', theme: 'dark', buttons: contrastButtons},
    {label: 'outline', background: 'outline'},
    {label: 'Custom color', background: '#e9b8ff', theme: 'light'},
];

export function getBackgroundVariants<Props extends PromoBannerMProps>(storyData: Props) {
    return backgrounds.map(({label, background, theme, buttons}) => ({
        label,
        props: {
            ...storyData,
            background,
            theme: theme ?? storyData.theme,
            buttons: buttons ?? storyData.buttons,
        },
    }));
}

export function prepareExample<Props extends PromoBannerMProps>(props: Props): Props {
    return {
        ...props,
        title: yfmTransformInline(props.title),
        description: props.description ? yfmTransform(props.description) : undefined,
    };
}

export function prepareVariants<Props extends PromoBannerMProps>(
    variants: ComparisonArgs<Props>['variants'],
): ComparisonArgs<Props>['variants'] {
    return variants.map((variant) => ({...variant, props: prepareExample(variant.props)}));
}
