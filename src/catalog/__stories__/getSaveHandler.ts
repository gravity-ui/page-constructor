export function getSaveHandler(
    saveCount: number | undefined,
    update: (changes: {saved: boolean; saveCount: number}) => void,
) {
    if (saveCount === undefined) {
        return undefined;
    }

    return (saved: boolean) => update({saved, saveCount: saveCount + (saved ? 1 : -1)});
}
