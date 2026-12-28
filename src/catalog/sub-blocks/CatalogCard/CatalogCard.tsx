import * as React from 'react';

import Typograf from 'typograf';

import {LocaleContext} from '../../../context/localeContext';
import {block} from '../../../utils/cn';
import type {CatalogCardProps} from '../../models/catalog';

import {CatalogCardMedia} from './components/CatalogCardMedia';
import {CatalogCardMeta} from './components/CatalogCardMeta';

import './CatalogCard.scss';

const b = block('catalog-card');

const shortWordRule = 'common/nbsp/afterShortWord';
const typography = new Typograf({locale: 'ru', ruleFilter: ({name}) => name === shortWordRule});
typography.setSetting(shortWordRule, 'useShortWordList', true);

export const CatalogCard = ({
    title,
    url,
    image,
    logo,
    logoPosition,
    inset,
    border = 'outline',
    tags,
    metadata,
    saved,
    saveCount,
    onSaveChange,
    className,
}: CatalogCardProps) => {
    const {lang} = React.useContext(LocaleContext);

    const heading = React.useMemo(
        () => typography.execute(title, {locale: lang === 'en' ? 'en-US' : 'ru'}),
        [title, lang],
    );

    return (
        <article className={b({border, clickable: Boolean(url)}, className)}>
            <div className={b('top')}>
                <CatalogCardMedia
                    image={image}
                    logo={logo}
                    logoPosition={logoPosition}
                    inset={inset}
                />
                <div className={b('body')}>
                    {Boolean(tags?.length) && (
                        <div className={b('tags')}>
                            {tags?.map((tag) => <span key={tag}>{tag}</span>)}
                        </div>
                    )}
                    <h3 className={b('title')}>
                        {url ? (
                            <a className={b('link')} href={url}>
                                <span className={b('heading')}>{heading}</span>
                            </a>
                        ) : (
                            <span className={b('heading')}>{heading}</span>
                        )}
                    </h3>
                </div>
            </div>
            <CatalogCardMeta
                title={title}
                metadata={metadata}
                saved={saved}
                saveCount={saveCount}
                onSaveChange={onSaveChange}
            />
        </article>
    );
};

export default CatalogCard;
