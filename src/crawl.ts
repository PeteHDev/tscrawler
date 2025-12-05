export function normalizeURL(url: string) {
    const objURL = new URL(url);
    return objURL.host + objURL.pathname.replace(/\/$/, "");;
}