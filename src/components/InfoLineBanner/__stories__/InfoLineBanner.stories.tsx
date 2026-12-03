import * as React from 'react';

import {Meta, StoryFn} from '@storybook/react';

import {InfoLineBannerProps} from '../../../models';
import InfoLineBanner from '../InfoLineBanner';

import data from './data.json';

export default {
    title: 'Components/Banners/InfoLineBanner',
    component: InfoLineBanner,
} as Meta;

const BackgroundsTemplate: StoryFn<InfoLineBannerProps> = (args) => (
    <div style={{display: 'grid', gap: 16}}>
        <InfoLineBanner {...args} colour="contrast" backgroundColor={undefined} />
        <div style={{'--g-color-base-brand': '#2a9fff'} as React.CSSProperties}>
            <InfoLineBanner {...args} colour="brand" backgroundColor={undefined} />
        </div>
        <InfoLineBanner {...args} colour="custom" backgroundColor="#a171f2" />
    </div>
);
const Template: StoryFn<InfoLineBannerProps> = (args) => <InfoLineBanner {...args} />;

export const Default = Template.bind({});
export const Backgrounds = BackgroundsTemplate.bind({});
export const WithIcon = Template.bind({});
export const WithLabel = Template.bind({});

Default.args = data.default as InfoLineBannerProps;
Backgrounds.args = data.default as InfoLineBannerProps;
WithIcon.args = {...data.default, prefix: {type: 'icon'}} as InfoLineBannerProps;
WithLabel.args = data.withLabel as InfoLineBannerProps;
