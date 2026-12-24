export function parseAspectRatio(text: string) {
    const match = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/.exec(text.trim());
    if (!match) {
        return undefined;
    }

    const ratio = Number(match[2]) / Number(match[1]);
    return Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
}

export function formatAspectRatio(ratio: number) {
    for (let width = 1; width <= 100; width++) {
        const height = Math.round(ratio * width);
        if (height / width === ratio) {
            return `${width}:${height}`;
        }
    }
    return `1:${ratio}`;
}
