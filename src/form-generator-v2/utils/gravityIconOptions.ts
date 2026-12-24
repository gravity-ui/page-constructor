import * as icons from '@gravity-ui/icons';

export const gravityIconOptions = Object.keys(icons)
    .sort()
    .map((value) => ({value, content: value}));

export const gravityIconColorOptions = [
    {value: 'brand', content: 'Brand color'},
    {value: 'text-color', content: 'Text color'},
];
