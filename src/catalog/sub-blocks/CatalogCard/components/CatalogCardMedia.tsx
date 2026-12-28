import * as React from 'react';

import Image from '../../../../components/Image/Image';
import {getMediaImage} from '../../../../components/Media/Image/utils';
import {useTheme} from '../../../../context/theme';
import {block} from '../../../../utils/cn';
import {getThemedValue} from '../../../../utils/theme';
import type {CatalogCardProps} from '../../../models/catalog';

import {CatalogCardLogo} from './CatalogCardLogo';

const b = block('catalog-card');

type MediaProps = Pick<CatalogCardProps, 'image' | 'logo' | 'logoPosition' | 'inset'>;

export function CatalogCardMedia({image, logo, logoPosition, inset = true}: MediaProps) {
    const theme = useTheme();
    const overlay = logoPosition === 'overlay' && Boolean(image);
    const cardLogo = logo && (
        <CatalogCardLogo logo={getThemedValue(logo, theme)} overlay={overlay} />
    );

    return (
        <React.Fragment>
            {!overlay && cardLogo}
            {image && (
                <div className={b('media', {overlay, flush: overlay && !inset})}>
                    <Image
                        alt=""
                        {...getMediaImage(getThemedValue(image, theme))}
                        className={b('image')}
                    />
                    {overlay && cardLogo}
                </div>
            )}
        </React.Fragment>
    );
}
