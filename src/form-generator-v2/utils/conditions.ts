import type {Content, When} from '../types';

import {getValueByPath} from './fields';

export const matchesConditions = (content: Content, when: When): boolean => {
    let result: boolean | null = null;
    let combinator: string | null = null;

    for (const condition of when) {
        if (condition.operator && !condition.field) {
            combinator = condition.operator;
            continue;
        }

        let current = false;
        if (condition.field) {
            const value = getValueByPath(content, condition.field);

            switch (condition.operator) {
                case '===':
                    current = value === condition.value;
                    break;
                case '!==':
                    current = value !== condition.value;
                    break;
            }
        }

        if (result === null) {
            result = current;
        } else if (combinator === '&&') {
            result = result && current;
        } else if (combinator === '||') {
            result = result || current;
        }
        combinator = null;
    }

    return Boolean(result);
};
