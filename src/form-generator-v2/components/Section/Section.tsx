import * as React from 'react';

import {EllipsisVertical, Plus, TrashBin} from '@gravity-ui/icons';
import {ArrowToggle, Button, Card, Dialog, DropdownMenu, Icon, Text} from '@gravity-ui/uikit';

import {ClassNameProps} from '../../../models/common';
import {CommonProps, SectionField} from '../../types';
import {formGeneratorCn} from '../../utils/cn';
import {
    clearSectionFormContent,
    findAllNames,
    findNameWithIndexName,
    getArrayPathForNameWithIndexName,
    getSpliceTarget,
    getValueByPath,
    sectionHasContentData,
} from '../../utils/fields';
import Base from '../Base/Base';
import Fields, {FieldsContent} from '../Fields/Fields';

import {SectionOpenContext} from './SectionOpenContext';

import './Section.scss';

const b = formGeneratorCn('section');

const makeRowKey = (): string =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `row-${Math.random().toString(36).slice(2, 11)}`;

type SectionProp = ClassNameProps & CommonProps & SectionField;

const Section = ({
    title,
    opened,
    fields,
    when,
    content,
    onUpdate,
    className,
    index,
    withAddButton,
    itemTitle,
    itemView,
}: SectionProp) => {
    const isGroupMode = index !== undefined;

    const {nestingLevel} = React.useContext(SectionOpenContext);

    // --- Static section state ---
    const [isOpened, setOpened] = React.useState(opened ?? isGroupMode);
    const [confirmDialogOpen, setConfirmDialogOpen] = React.useState(false);
    const hasData = sectionHasContentData(fields, content);
    const showArrowTogler = hasData || isOpened;

    // --- Group mode state ---
    const [rowKeys, setRowKeys] = React.useState<string[]>([]);

    const nameWithIndexName = React.useMemo(
        () => (isGroupMode && index ? findNameWithIndexName(fields, index) : undefined),
        [fields, index, isGroupMode],
    );

    const arrayPath = React.useMemo(
        () =>
            nameWithIndexName && index
                ? getArrayPathForNameWithIndexName(nameWithIndexName, index)
                : undefined,
        [nameWithIndexName, index],
    );

    const valuesInside = React.useMemo(
        () => (arrayPath ? getValueByPath(content, arrayPath) : undefined),
        [arrayPath, content],
    );
    const valuesInsideLength = Array.isArray(valuesInside) ? valuesInside.length : 0;

    React.useEffect(() => {
        if (!isGroupMode) return;
        if (!nameWithIndexName || !arrayPath) {
            setRowKeys((prev) => (prev.length === 0 ? [makeRowKey()] : prev));
            return;
        }
        if (!content) {
            return;
        }

        setRowKeys((prev) => {
            if (prev.length === valuesInsideLength) {
                return prev;
            }
            if (valuesInsideLength > prev.length) {
                return [
                    ...prev,
                    ...Array.from({length: valuesInsideLength - prev.length}, makeRowKey),
                ];
            }
            return prev.slice(0, valuesInsideLength);
        });
    }, [content, arrayPath, nameWithIndexName, valuesInside, valuesInsideLength, isGroupMode]);

    const replaceIndex = (i: number) =>
        fields ? JSON.parse(JSON.stringify(fields).replaceAll(`{{${index}}}`, String(i))) : fields;

    const handleAdd = () => {
        if (rowKeys.length === 0) {
            setOpened(true);
        }
        if (arrayPath && onUpdate) {
            const itemPath = `${arrayPath}[{{${index}}}]`;
            const isTextItem = fields.some(
                (field) => field.type === 'textInput' && field.name === itemPath,
            );
            const newItem = isTextItem ? '' : {};
            const next = Array.isArray(valuesInside) ? [...valuesInside, newItem] : [newItem];
            onUpdate(arrayPath, next);
            return;
        }
        setRowKeys((prev) => [...prev, makeRowKey()]);
    };

    const handleConfirmClear = () => {
        if (isGroupMode) {
            if (arrayPath && onUpdate) {
                onUpdate(arrayPath, undefined, {unset: true});
            }
            setRowKeys([]);
        } else if (onUpdate) {
            clearSectionFormContent(fields, content, onUpdate);
        }
        setConfirmDialogOpen(false);
        setOpened(false);
    };

    const deleteItem = (itemIndex: number) => () => {
        if (!nameWithIndexName || !onUpdate || !index) {
            return;
        }

        const names = findAllNames(replaceIndex(itemIndex));
        const resolvedName = names.find((name) => {
            const splice = getSpliceTarget(nameWithIndexName, name, index);
            return splice !== undefined && splice.itemIndex === itemIndex;
        });

        if (!resolvedName) {
            return;
        }

        const spliceTarget = getSpliceTarget(nameWithIndexName, resolvedName, index);
        if (!spliceTarget) {
            return;
        }

        onUpdate(spliceTarget.arrayPath, undefined, {removeArrayItemAt: spliceTarget.itemIndex});
        setRowKeys((prev) => prev.filter((_key, keyIndex) => keyIndex !== itemIndex));
    };

    const clearControl = (
        <React.Fragment>
            <div className={b('dropdown', {opened: isOpened})}>
                <DropdownMenu
                    icon={<Icon data={EllipsisVertical} width={16} height={16} />}
                    items={[
                        {
                            text: 'Clear all fields',
                            action: () => setConfirmDialogOpen(true),
                        },
                    ]}
                />
            </div>
            <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)} size="s">
                <Dialog.Header caption="Clear all fields in this block?" />
                <Dialog.Body>
                    <Text variant="body-1">
                        All field values will be deleted, and the block settings will be reset to
                        their default state.
                    </Text>
                </Dialog.Body>
                <Dialog.Footer
                    textButtonApply="Approve"
                    textButtonCancel="Cancel"
                    onClickButtonApply={handleConfirmClear}
                    onClickButtonCancel={() => setConfirmDialogOpen(false)}
                />
            </Dialog>
        </React.Fragment>
    );

    // --- Group mode render ---
    if (isGroupMode) {
        const hasGroupLabel = Boolean(title);
        const isEmpty = rowKeys.length === 0;
        const resolvedItemTitle = (i: number) => {
            const src = itemTitle || title;
            return src ? src.replaceAll(`{{${index}}}`, String(i)) : undefined;
        };
        const addButtonLabel = resolvedItemTitle(rowKeys.length) ?? 'Add';

        const renderItem = (rowKey: string, rowIndex: number) => {
            const cardTitle = resolvedItemTitle(rowIndex);
            const header = (
                <div className={b('card-header')}>
                    {cardTitle && (
                        <Text variant="subheader-2" className={b('card-title')}>
                            {cardTitle}
                        </Text>
                    )}
                    <Button
                        view="flat"
                        aria-label={cardTitle ? `Remove ${cardTitle}` : 'Remove item'}
                        onClick={deleteItem(rowIndex)}
                    >
                        <Icon width={16} height={16} data={TrashBin} />
                    </Button>
                </div>
            );
            const inner = (
                <SectionOpenContext.Provider value={{isOpen: true, nestingLevel: nestingLevel + 1}}>
                    <Fields fields={replaceIndex(rowIndex)} content={content} onUpdate={onUpdate} />
                </SectionOpenContext.Provider>
            );

            if (itemView === 'clear') {
                return (
                    <div key={rowKey} className={b('item-clear')}>
                        {header}
                        {inner}
                    </div>
                );
            }
            return (
                <Card key={rowKey} className={b('card')}>
                    {header}
                    {inner}
                </Card>
            );
        };

        return (
            <Base when={when} content={content}>
                <div className={b({nested: nestingLevel > 0}, className)}>
                    {hasGroupLabel && (
                        <div className={b('header')}>
                            <button
                                type="button"
                                className={b('header-button', {'with-hover': isEmpty})}
                                onClick={isEmpty ? handleAdd : () => setOpened((prev) => !prev)}
                            >
                                {!isEmpty && (
                                    <ArrowToggle
                                        direction={isOpened ? 'top' : 'bottom'}
                                        className={b('arrow')}
                                    />
                                )}
                                <Text variant="subheader-1" color="hint" className={b('title')}>
                                    {title}
                                </Text>
                                {isEmpty && <Plus width={16} height={16} className={b('plus')} />}
                            </button>
                            {!isEmpty && clearControl}
                        </div>
                    )}
                    <div
                        className={b('children', {
                            opened: !isEmpty && (!hasGroupLabel || isOpened),
                        })}
                    >
                        <div className={b('children-inner')}>
                            {rowKeys.map((rowKey, rowIndex) => renderItem(rowKey, rowIndex))}
                            {withAddButton && !isEmpty && (
                                <Button onClick={handleAdd}>
                                    <Icon data={Plus} width={16} height={16} />
                                    {addButtonLabel}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </Base>
        );
    }

    if (!title) {
        return (
            <Base when={when} content={content}>
                <FieldsContent fields={fields} content={content} onUpdate={onUpdate} />
            </Base>
        );
    }

    // --- Static section render ---
    return (
        <Base when={when} content={content}>
            <React.Fragment>
                <div className={b({opened: isOpened, nested: nestingLevel > 0}, className)}>
                    <div className={b('header')}>
                        <button
                            type="button"
                            className={b('header-button', {
                                'with-hover': !showArrowTogler,
                            })}
                            onClick={() => setOpened((prev) => !prev)}
                        >
                            {showArrowTogler && (
                                <ArrowToggle
                                    direction={isOpened ? 'top' : 'bottom'}
                                    className={b('arrow')}
                                />
                            )}
                            <Text variant="subheader-1" color="hint" className={b('title')}>
                                {title}
                            </Text>
                        </button>
                        {clearControl}
                    </div>
                    <div className={b('children', {opened: isOpened})}>
                        <div className={b('children-inner')}>
                            <SectionOpenContext.Provider
                                value={{isOpen: isOpened, nestingLevel: nestingLevel + 1}}
                            >
                                <Fields
                                    className={b('fields')}
                                    fields={fields}
                                    content={content}
                                    onUpdate={onUpdate}
                                />
                            </SectionOpenContext.Provider>
                        </div>
                    </div>
                </div>
            </React.Fragment>
        </Base>
    );
};

export default Section;
