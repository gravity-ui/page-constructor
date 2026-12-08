import * as React from 'react';

import {AnimateContext, AnimateContextProps} from '../../context/animateContext/AnimateContext';
import {QAProps} from '../../models';
import {block} from '../../utils';

const b = block('AnimateBlock');

export interface AnimateBlockProps extends AnimateContextProps, QAProps {
    animate?: boolean;
    offset?: number;
    className?: string;
    style?: React.CSSProperties;
    onScroll?: () => void;
}

// Waypoint chose the nearest vertically scrolling ancestor, even inside a preview panel.
function findScrollRoot(marker: HTMLElement | null): HTMLElement | null {
    for (
        let parent = marker?.parentElement;
        parent && parent !== document.body;
        parent = parent.parentElement
    ) {
        if (['auto', 'scroll', 'overlay'].includes(getComputedStyle(parent).overflowY)) {
            return parent;
        }
    }
    return null;
}

const AnimateBlock = (props: React.PropsWithChildren<AnimateBlockProps>) => {
    const {animated} = React.useContext(AnimateContext);
    const {children, className, offset = 100, onScroll, style, animate = animated, qa} = props;
    const [playAnimation, setPlayAnimation] = React.useState<boolean>(false);

    const marker = React.useRef<HTMLSpanElement>(null);
    const callback = React.useRef(onScroll);
    React.useEffect(() => {
        callback.current = onScroll;
    }, [onScroll]);

    React.useEffect(() => {
        const node = marker.current;
        if (!node) {
            return undefined;
        }

        const enter = () => {
            setPlayAnimation(true);
            callback.current?.();
        };
        if (typeof IntersectionObserver === 'undefined') {
            enter();
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    enter();
                }
            },
            {
                root: findScrollRoot(node),
                // A block above the viewport must already be visible when opening a deep link.
                rootMargin: `100000% 0px ${-offset}px 0px`,
            },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [offset]);

    const divClassName = animate
        ? b(null, `${playAnimation && 'animate'} ${className}`)
        : className;
    return (
        <div className={divClassName} style={style} data-qa={qa}>
            <span ref={marker} style={{fontSize: 0}} />
            {children}
        </div>
    );
};

export default AnimateBlock;
