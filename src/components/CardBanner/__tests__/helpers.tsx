import {composeStories} from '@storybook/react';

import * as CardBannerStories from '../__stories__/CardBanner.stories';

const stories = composeStories(CardBannerStories);

export const Default = () => <stories.Default />;
export const Dark = () => <stories.Dark />;
export const Images = () => <stories.Images />;
export const Backgrounds = () => <stories.Backgrounds />;
export const Sizes = () => <stories.Sizes />;
