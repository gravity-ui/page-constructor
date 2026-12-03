import {Meta, StoryFn} from '@storybook/react';

import {PageConstructor} from '../../containers/PageConstructor';
import {CustomConfig, NavigationData} from '../../models';

import {CustomButton} from './CustomButton/CustomButton';
import {CustomComponent} from './CustomComponent/CustomComponent';

import data from './data.json';

export default {
    title: 'NAVIGATION/Navigation',
    component: PageConstructor,
} as Meta;

const DefaultTemplate: StoryFn<{
    navigation: NavigationData;
    custom?: CustomConfig;
}> = ({navigation, custom = {}}) => <PageConstructor navigation={navigation} custom={custom} />;
export const DefaultNavigation = DefaultTemplate.bind({});
export const NavigationWithBorder = DefaultTemplate.bind({});
export const NavigationWithCustomItems = DefaultTemplate.bind({});
export const NavigationWithCustomMobileHeaderItems = DefaultTemplate.bind({});
export const NavigationWithInfoLineBanner = DefaultTemplate.bind({});

DefaultNavigation.args = {
    navigation: data.navigation as NavigationData,
};

NavigationWithInfoLineBanner.args = {
    navigation: {
        ...data.navigation,
        infoLineBanner: {
            text: 'Открыта регистрация на конференцию Yandex AI Studio Series.',
            mobileText: 'Открыта регистрация на конференцию Yandex AI Studio Series.',
            url: 'https://example.com/conference',
        },
    } as NavigationData,
};

NavigationWithBorder.args = {
    navigation: {
        ...data.navigation,
        header: {
            ...data.navigation.header,
            withBorder: true,
            withBorderOnScroll: true,
        },
    } as NavigationData,
};

NavigationWithCustomItems.args = {
    custom: {
        navigation: {
            'custom-item': CustomComponent,
        },
    },
    navigation: {
        ...data.navigation,
        header: {
            ...data.navigation.header,
            rightItems: [
                ...data.navigation.header.rightItems,
                {
                    type: 'custom-item',
                },
            ],
        },
    } as NavigationData,
};

NavigationWithCustomMobileHeaderItems.args = {
    custom: {
        navigation: {
            'custom-item': CustomButton,
        },
    },
    navigation: {
        ...data.navigation,
        header: {
            ...data.navigation.header,
            customMobileHeaderItems: [{type: 'custom-item'}],
        },
    } as unknown as NavigationData,
};
