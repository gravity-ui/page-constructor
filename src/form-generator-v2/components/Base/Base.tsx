import * as React from 'react';

import {Content, OnUpdate, When} from '../../types';
import {matchesConditions} from '../../utils/conditions';
import {getValueByPath} from '../../utils/fields';

import './Base.scss';

type BaseProps = {
    when?: When;
    content: Content;
    name?: string;
    onUpdate?: OnUpdate;
    defaultValue?: unknown;
    children: React.ReactNode;
};

const Base = ({when, content, children, name, onUpdate, defaultValue}: BaseProps) => {
    const verifiedConditions = React.useMemo(
        () => (when ? matchesConditions(content, when) : true),
        [content, when],
    );

    const isShow = React.useMemo(
        () => Boolean(!when || !content || verifiedConditions),
        [content, verifiedConditions, when],
    );

    const wasVisibleRef = React.useRef(false);

    React.useEffect(() => {
        const wasVisible = wasVisibleRef.current;
        wasVisibleRef.current = isShow;

        if (
            wasVisible &&
            !isShow &&
            onUpdate &&
            name &&
            getValueByPath(content, name) !== undefined
        ) {
            onUpdate(name, undefined, {unset: true});
        } else if (
            !wasVisible &&
            isShow &&
            onUpdate &&
            name &&
            defaultValue !== undefined &&
            getValueByPath(content, name) === undefined
        ) {
            onUpdate(name, defaultValue);
        }
    }, [content, isShow, name, onUpdate, defaultValue]);

    return isShow ? children : null;
};

export default Base;
