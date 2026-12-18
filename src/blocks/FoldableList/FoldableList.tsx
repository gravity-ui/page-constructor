import * as React from 'react';

import {LocationContext} from '../../context/locationContext';
import {Col, Row} from '../../grid';
import {FoldableListProps} from '../../models';
import {Content} from '../../sub-blocks';
import {block} from '../../utils';

import {FoldableListBlockItem} from './FoldableListBlockItem/FoldableListBlockItem';

import './FoldableList.scss';

const b = block('FoldableList');

const FoldableListBlock = (props: FoldableListProps) => {
    const {title, text, additionalInfo, links, buttons, items, list} = props;
    const [opened, setOpened] = React.useState<number[]>([0]);
    const [anchorTarget, setAnchorTarget] = React.useState<HTMLElement | null>(null);
    const listRef = React.useRef<HTMLDivElement>(null);
    const {hash} = React.useContext(LocationContext);

    React.useEffect(() => {
        const revealAnchor = (locationHash: string) => {
            let id: string;

            try {
                id = decodeURIComponent(locationHash.slice(1));
            } catch {
                setAnchorTarget(null);
                return;
            }

            const target = document.getElementById(id);
            const index = target
                ? Array.from(listRef.current?.children || []).findIndex((item) =>
                      item.contains(target),
                  )
                : -1;

            if (index === -1) {
                setAnchorTarget(null);
                return;
            }

            setOpened((previous) => (previous.includes(index) ? previous : [...previous, index]));
            setAnchorTarget(target);
        };

        const handleHashChange = () => revealAnchor(window.location.hash);

        revealAnchor(hash || window.location.hash);
        window.addEventListener('hashchange', handleHashChange);

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, [hash, items]);

    React.useEffect(() => {
        if (!anchorTarget) {
            return undefined;
        }

        let frame: number;
        let previousHeight = -1;
        let previousOffset = -1;
        let stableFrames = 0;

        const scrollWhenReady = () => {
            const listElement = listRef.current;

            if (!listElement || !listElement.contains(anchorTarget)) {
                return;
            }

            const listRect = listElement.getBoundingClientRect();
            const offset = anchorTarget.getBoundingClientRect().top - listRect.top;
            const isAnimating = (listElement.getAnimations?.({subtree: true}) || []).some(
                (animation) =>
                    'transitionProperty' in animation && animation.transitionProperty === 'height',
            );

            // Initial measurements and fonts can start another height transition after mount.
            if (
                !isAnimating &&
                document.readyState === 'complete' &&
                document.fonts?.status !== 'loading' &&
                listRect.height === previousHeight &&
                offset === previousOffset
            ) {
                stableFrames += 1;
            } else {
                stableFrames = 0;
            }

            if (stableFrames >= 2) {
                anchorTarget.scrollIntoView({block: 'start'});
                setAnchorTarget(null);
                return;
            }

            previousHeight = listRect.height;
            previousOffset = offset;
            frame = window.requestAnimationFrame(scrollWhenReady);
        };

        frame = window.requestAnimationFrame(scrollWhenReady);

        return () => {
            window.cancelAnimationFrame(frame);
        };
    }, [anchorTarget, opened]);

    const toggleItem = (index: number) => {
        let newState;

        if (opened.includes(index)) {
            newState = opened.filter((itemIndex: number) => itemIndex !== index);
        } else {
            newState = [...opened, index];
        }

        setOpened(newState);
    };

    return (
        <div className={b()} itemScope>
            <Row>
                <Col sizes={{all: 12, md: 4}}>
                    <div className={b('title')}>
                        <Content
                            title={title}
                            text={text}
                            additionalInfo={additionalInfo}
                            links={links}
                            list={list}
                            buttons={buttons}
                            colSizes={{all: 12, md: 12}}
                        />
                    </div>
                </Col>
                <Col ref={listRef} sizes={{all: 12, md: 8}} role={'list'}>
                    {items.map(
                        ({title: itemTitle, text: itemText, link, listStyle = 'dash'}, index) => {
                            const isOpened = opened.includes(index);
                            const onClick = () => toggleItem(index);

                            return (
                                <FoldableListBlockItem
                                    key={itemTitle}
                                    title={itemTitle}
                                    text={itemText}
                                    link={link}
                                    listStyle={listStyle}
                                    isOpened={isOpened}
                                    onClick={onClick}
                                />
                            );
                        },
                    )}
                </Col>
            </Row>
        </div>
    );
};

export default FoldableListBlock;
