import {block} from '../../../utils/cn';
import type {CatalogEmptyStateProps} from '../../models/catalog';

import './CatalogEmptyState.scss';

const b = block('catalog-empty-state');

export const CatalogEmptyState = ({title, description, className}: CatalogEmptyStateProps) => (
    <div className={b(null, className)} role="status">
        <h2 className={b('title')}>{title}</h2>
        {description && <p className={b('description')}>{description}</p>}
    </div>
);

export default CatalogEmptyState;
