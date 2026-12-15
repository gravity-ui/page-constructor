import {composeStories} from '@storybook/react';

import * as CardBannerStories from '../__stories__/CardBanner.stories';

const stories = composeStories(CardBannerStories);

export const Default = () => <stories.Default />;
export const Theme = () => <stories.Theme />;
export const Image = () => <stories.Image />;
export const Background = () => <stories.Background />;
export const ContentSize = () => <stories.ContentSize />;
