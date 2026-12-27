import type {Locator} from '@playwright/test';

export function getTokenColor(locator: Locator, token: string) {
    return locator.evaluate((element, name) => {
        // Custom properties preserve the original syntax, while toHaveCSS compares computed colors.
        const probe = document.createElement('span');
        probe.hidden = true;
        probe.style.color = getComputedStyle(element).getPropertyValue(name);
        if (!probe.style.color) {
            throw new Error(`Missing or invalid color token: ${name}`);
        }

        element.appendChild(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, token);
}
