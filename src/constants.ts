import {GridColumnSize} from './grid/types';

export const BREAKPOINTS = {
    xs: 0,
    sm: 577,
    md: 769,
    lg: 1081,
    xl: 1185,
    xxl: 1248,
};

export const GRID_COLUMN_SIZES = Object.values(GridColumnSize).filter(
    (size) => size !== GridColumnSize.All,
);
