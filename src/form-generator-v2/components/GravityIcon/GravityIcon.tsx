import * as React from 'react';

import {Magnifier} from '@gravity-ui/icons';
import {Icon, SegmentedRadioGroup, Select, type SelectProps, TextInput} from '@gravity-ui/uikit';

import type {GravityIconProps} from '../../../models';
import {Theme, themeNames} from '../../../models/common';
import {getGravityIcon} from '../../../utils/icons';
import {type ThemeSupporting, getThemedValue, isThemedValue} from '../../../utils/theme';
import type {CommonProps, GravityIconField} from '../../types';
import {formGeneratorCn} from '../../utils/cn';
import {getValueByPath} from '../../utils/fields';
import {gravityIconColorOptions, gravityIconOptions} from '../../utils/gravityIconOptions';
import Base from '../Base/Base';
import BaseInput from '../BaseInput/BaseInput';
import Text from '../Text/Text';

import './GravityIcon.scss';

const b = formGeneratorCn('gravity-icon');

const typeOptions = [
    {value: 'url', content: 'URL'},
    {value: 'gravity', content: 'Gravity'},
];

const gravityIconSelectProps = {
    'aria-label': 'Icon name',
    options: gravityIconOptions,
    width: 'max',
    popupWidth: 'fit',
    filterable: true,
    filterPlaceholder: 'Search icon',
    filterOption: ({value: iconName}, filter) =>
        iconName.toLowerCase().includes(filter.toLowerCase()),
    virtualizationThreshold: Infinity,
    getOptionHeight: () => 30,
    renderOption: ({value: iconName}) => {
        const icon = getGravityIcon(iconName);
        return (
            <span className={b('icon')} role="img" aria-label={iconName} title={iconName}>
                {icon ? <Icon data={icon} size={16} /> : iconName}
            </span>
        );
    },
    renderSelectedOption: ({value: selected}) => {
        const icon = getGravityIcon(selected);
        return (
            <span className={b('selected')}>
                {icon && <Icon data={icon} size={16} />}
                {selected}
            </span>
        );
    },
    renderFilter: ({
        ref,
        inputProps: {value: filter, onChange, onKeyDown, placeholder, ...controlProps},
    }) => (
        <TextInput
            controlRef={ref}
            controlProps={{...controlProps, 'aria-label': 'Search icon'}}
            value={filter}
            placeholder={placeholder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            startContent={<Icon className={b('search-icon')} data={Magnifier} size={16} />}
        />
    ),
    renderPopup: ({renderFilter, renderList}) => (
        <div className={b('popup')}>
            {renderFilter()}
            {renderList()}
        </div>
    ),
    renderEmptyOptions: () => <span role="status">Nothing found</span>,
} satisfies SelectProps;

const GravityIcon = ({name, content, onUpdate, when}: CommonProps & GravityIconField) => {
    const stored: ThemeSupporting<GravityIconProps> | undefined = getValueByPath(content, name);

    const changeType = (type: string) => {
        if (type === 'url') {
            onUpdate(name, undefined, {unset: true});
        } else if (!stored) {
            onUpdate(name, {name: 'ChartColumn', color: 'brand'});
        }
    };

    const renderControls = (path: string, icon: GravityIconProps) => {
        const props = typeof icon === 'string' ? {name: icon, color: 'brand'} : icon;
        const changeName = ([value]: string[]) => {
            if (value) {
                onUpdate(path, typeof icon === 'string' ? value : {...icon, name: value});
            }
        };

        return (
            <React.Fragment>
                <BaseInput title="Name">
                    <Select
                        {...gravityIconSelectProps}
                        name={`${path}.name`}
                        placeholder="Select icon"
                        value={props.name ? [props.name] : []}
                        onUpdate={changeName}
                    />
                </BaseInput>
                <BaseInput title="Color">
                    <SegmentedRadioGroup
                        name={`${path}.color`}
                        options={gravityIconColorOptions}
                        value={props.color ?? 'brand'}
                        onUpdate={(color) => onUpdate(path, {...props, color})}
                    />
                </BaseInput>
            </React.Fragment>
        );
    };

    const renderIcon = () => {
        if (!stored) {
            return null;
        }
        if (!isThemedValue(stored)) {
            return renderControls(name, stored);
        }
        return [Theme.Light, Theme.Dark].map((theme) => (
            <React.Fragment key={theme}>
                <Text text={`${themeNames[theme]} theme`} content={content} />
                {renderControls(`${name}.${theme}`, getThemedValue(stored, theme))}
            </React.Fragment>
        ));
    };

    return (
        <Base when={when} content={content} name={name} onUpdate={onUpdate}>
            <BaseInput title="Type">
                <SegmentedRadioGroup
                    name={name}
                    options={typeOptions}
                    value={stored ? 'gravity' : 'url'}
                    onUpdate={changeType}
                />
            </BaseInput>
            {renderIcon()}
        </Base>
    );
};

export default GravityIcon;
