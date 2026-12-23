import * as React from 'react';

import {Col} from '../../../grid/Col/Col';
import {Row} from '../../../grid/Row/Row';
import {block} from '../../../utils/cn';
import type {CatalogGridProps} from '../../models/catalog';

import './CatalogGrid.scss';
import '../../../grid/styles/bootstrap.scss';

const b = block('catalog-grid');

export const CatalogGrid = ({children, columns = 3, className}: CatalogGridProps) => (
    <Row className={b(null, className)} role="list">
        {React.Children.map(
            children,
            (card) =>
                card && (
                    <Col
                        sizes={{all: 12, sm: 6, lg: 12 / columns}}
                        className={b('item')}
                        role="listitem"
                    >
                        {card}
                    </Col>
                ),
        )}
    </Row>
);

export default CatalogGrid;
