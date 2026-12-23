import * as React from 'react';

import type {CatalogCardProps} from '../../../../models/catalog';
import {CatalogCard} from '../../CatalogCard';

export function LogoPreviewCard({saveCount, ...props}: CatalogCardProps) {
    const [saved, setSaved] = React.useState(false);

    return (
        <CatalogCard
            {...props}
            saved={saved}
            saveCount={saveCount === undefined ? undefined : saveCount + Number(saved)}
            onSaveChange={saveCount === undefined ? undefined : setSaved}
        />
    );
}
