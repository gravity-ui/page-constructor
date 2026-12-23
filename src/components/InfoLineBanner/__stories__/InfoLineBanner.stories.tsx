import {Meta, StoryFn} from '@storybook/react';

import {InfoLineBannerProps} from '../../../models';
import InfoLineBanner from '../InfoLineBanner';

import data from './data.json';

export default {
    id: 'components-banners-infolinebanner',
    title: 'Main Components/Banners/InfoLineBanner',
    component: InfoLineBanner,
} as Meta;

interface BackgroundsArgs {
    banners: InfoLineBannerProps[];
}

const BackgroundsTemplate: StoryFn<BackgroundsArgs> = ({banners}) => (
    <div style={{display: 'grid', gap: 16}}>
        {banners.map((banner, index) => (
            <InfoLineBanner key={index} {...banner} />
        ))}
    </div>
);
const Template: StoryFn<InfoLineBannerProps> = (args) => <InfoLineBanner {...args} />;

export const Default = Template.bind({});
export const Backgrounds = BackgroundsTemplate.bind({});
export const WithIcon = Template.bind({});
export const WithLabel = Template.bind({});

Default.args = data.default as InfoLineBannerProps;
Backgrounds.args = {
    banners: [
        {...data.default, background: 'contrast'},
        {...data.default, background: 'brand'},
        {...data.default, background: '#a171f2'},
    ],
};
Backgrounds.argTypes = {banners: {control: 'object'}};
Backgrounds.parameters = {controls: {include: ['banners']}};
WithIcon.args = {...data.default, prefix: {type: 'icon'}} as InfoLineBannerProps;
WithLabel.args = data.withLabel as InfoLineBannerProps;
