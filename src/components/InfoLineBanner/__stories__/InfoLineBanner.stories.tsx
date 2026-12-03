import {Meta, StoryFn} from '@storybook/react';

import {InfoLineBannerProps} from '../../../models';
import InfoLineBanner from '../InfoLineBanner';

import data from './data.json';

export default {
    title: 'Components/Banners/InfoLineBanner',
    component: InfoLineBanner,
} as Meta;

const Template: StoryFn<InfoLineBannerProps> = (args) => <InfoLineBanner {...args} />;

export const Default = Template.bind({});
export const WithLabel = Template.bind({});

Default.args = data.default as InfoLineBannerProps;
WithLabel.args = data.withLabel as InfoLineBannerProps;
