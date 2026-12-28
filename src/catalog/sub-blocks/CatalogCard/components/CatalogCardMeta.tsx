import {Bookmark, BookmarkFill} from '@gravity-ui/icons';
import {Icon} from '@gravity-ui/uikit';

import {block} from '../../../../utils/cn';
import {i18n} from '../../../i18n';
import type {CatalogCardProps} from '../../../models/catalog';

const b = block('catalog-card');

type MetaProps = Pick<
    CatalogCardProps,
    'title' | 'metadata' | 'saved' | 'saveCount' | 'onSaveChange'
>;

export function CatalogCardMeta({title, metadata, saved, saveCount, onSaveChange}: MetaProps) {
    if (!metadata?.length && !onSaveChange && saveCount === undefined) {
        return null;
    }

    const bookmark = <Icon data={saved ? BookmarkFill : Bookmark} size={16} />;

    return (
        <footer className={b('footer')}>
            {Boolean(metadata?.length) && (
                <div className={b('metadata')}>
                    {metadata?.map((item) => <span key={item}>{item}</span>)}
                </div>
            )}
            {onSaveChange ? (
                <button
                    className={b('save')}
                    type="button"
                    aria-pressed={Boolean(saved)}
                    aria-label={`${i18n('save')} ${title}`}
                    onClick={() => onSaveChange(!saved)}
                >
                    {bookmark}
                    {saveCount}
                </button>
            ) : (
                saveCount !== undefined && (
                    <span className={b('count')}>
                        {bookmark}
                        {saveCount}
                    </span>
                )
            )}
        </footer>
    );
}
