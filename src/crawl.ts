export function normalizeURL(url: string) {
    const objURL = new URL(url);
    return objURL.hostname + objURL.pathname.replace(/\/$/, "");;
}