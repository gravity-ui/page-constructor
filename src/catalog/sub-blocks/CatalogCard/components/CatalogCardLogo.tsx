import * as React from 'react';

import Image from '../../../../components/Image/Image';
import {getMediaImage} from '../../../../components/Media/Image/utils';
import type {ImageProps} from '../../../../models';
import {block} from '../../../../utils/cn';

const b = block('catalog-card');

type LogoProps = {
    logo: ImageProps;
    overlay: boolean;
};

const targetArea = 3840;
const maxWidth = 160;
const minHeight = 24;
const maxHeight = 40;

type LogoSize = {width: number; height: number};

function getLogoWidth(size?: LogoSize) {
    if (!size || size.width <= 0 || size.height <= 0) {
        return undefined;
    }

    const aspectRatio = size.width / size.height;
    const targetHeight = Math.sqrt(targetArea / aspectRatio);
    const height = Math.min(maxHeight, Math.max(minHeight, targetHeight));

    return Math.min(maxWidth, height * aspectRatio);
}

export function CatalogCardLogo({logo, overlay}: LogoProps) {
    const [intrinsicSize, setIntrinsicSize] = React.useState<LogoSize>();

    return (
        <div className={b('logo', {overlay})}>
            <Image
                alt=""
                {...getMediaImage(logo)}
                className={b('brand')}
                style={{width: getLogoWidth(intrinsicSize)}}
                onIntrinsicSizeChange={setIntrinsicSize}
            />
        </div>
    );
}
