import {composeStories} from '@storybook/react';

import * as InfoLineBannerStories from '../__stories__/InfoLineBanner.stories';

export const {Default, WithLabel} = composeStories(InfoLineBannerStories);
