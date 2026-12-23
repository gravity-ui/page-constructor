import {useArgs} from '@storybook/preview-api';
import {Meta, StoryFn} from '@storybook/react';

import {blockTransform} from '../../../../../.storybook/utils';
import {getSaveHandler} from '../../../__stories__/getSaveHandler';
import {CatalogGrid} from '../../../components/CatalogGrid/CatalogGrid';
import type {CatalogCardProps} from '../../../models/catalog';
import {CatalogCard} from '../CatalogCard';

import {LogoPreviewCard} from './components/LogoPreviewCard';

import data from './data.json';

import '../../../__stories__/preview.scss';

type CardArgs = Omit<CatalogCardProps, 'onSaveChange'> & {
    type: string;
    showLogo: boolean;
    showTags: boolean;
    showSaved: boolean;
    showReadingTime: boolean;
};

export default {
    id: 'catalog-sub-blocks-catalogcard',
    title: 'Catalog Page/Sub-blocks/CatalogCard',
    component: CatalogCard,
    argTypes: {
        border: {control: 'radio', options: ['outline', 'shadow', 'none']},
        logoPosition: {control: 'radio', options: ['above', 'overlay']},
        inset: {control: 'boolean', if: {arg: 'logoPosition', eq: 'overlay'}},
        showLogo: {control: 'boolean'},
        showTags: {control: 'boolean'},
        showSaved: {control: 'boolean'},
        showReadingTime: {control: 'boolean'},
        saveCount: {control: {type: 'number', min: 0, step: 1}, if: {arg: 'showSaved'}},
        saved: {table: {disable: true}},
        tags: {control: 'object'},
        metadata: {control: 'object'},
    },
} as Meta<CardArgs>;

const defaultArgs: CardArgs = {
    ...data.default,
    logoPosition: 'above',
    inset: true,
    border: 'outline',
    showLogo: true,
    showTags: true,
    showSaved: true,
    showReadingTime: true,
};

function getCardProps(args: CardArgs): CatalogCardProps {
    const {showLogo, showTags, showSaved, showReadingTime, ...card} = args;
    const {logo, tags, saveCount, metadata, ...rest} = blockTransform(card) as CatalogCardProps;

    return {
        ...rest,
        logo: showLogo ? logo : undefined,
        tags: showTags ? tags : undefined,
        saveCount: showSaved ? saveCount : undefined,
        metadata:
            !showReadingTime && metadata && metadata.length > 1 ? metadata.slice(0, -1) : metadata,
    };
}

const Template: StoryFn<CardArgs> = (args) => {
    const [, updateArgs] = useArgs<CardArgs>();
    const props = getCardProps(args);

    return (
        <div className="pc-catalog-preview pc-catalog-preview_card">
            <CatalogCard {...props} onSaveChange={getSaveHandler(props.saveCount, updateArgs)} />
        </div>
    );
};

export const Default = Template.bind({});
Default.args = defaultArgs;

export const LongContent = Template.bind({});
LongContent.args = {
    ...defaultArgs,
    tags: ['Lorem ipsum dolor', 'Consectetur adipiscing elit sed do eiusmod tempor incididunt'],
    title: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua',
    metadata: ['October 12, 2026', 'Updated yesterday', '7 min read'],
};

const logos = [
    {name: 'Square', asset: 'icon_1'},
    {name: 'Landscape', asset: 'strip_parallelogram'},
    {name: 'Wide', asset: 'icon_1-with-text'},
];

export const LogoSizes: StoryFn<CardArgs> = (args) => {
    const props = getCardProps(args);

    return (
        <div className="pc-catalog-preview">
            <CatalogGrid>
                {logos.map(({asset, name}) => (
                    <LogoPreviewCard
                        key={asset}
                        {...props}
                        logo={
                            args.showLogo
                                ? {
                                      light: {src: `/story-assets/${asset}_light.svg`, alt: name},
                                      dark: {src: `/story-assets/${asset}_dark.svg`, alt: name},
                                  }
                                : undefined
                        }
                    />
                ))}
            </CatalogGrid>
        </div>
    );
};
LogoSizes.args = defaultArgs;
LogoSizes.argTypes = {logo: {table: {disable: true}}};
