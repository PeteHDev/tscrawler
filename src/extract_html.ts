import { JSDOM } from "jsdom"

export function getH1FromHTML(html: string) {
    const dom = new JSDOM(html);
    const main = dom.window.document.querySelector("main")?.querySelector("h1")?.textContent;
    const nonMainH1 = dom.window.document.querySelector("h1")?.textContent;
    return main ?? (nonMainH1 ?? "");
}

export function getFirstParagraphFromHTML(html: string) {
    const dom = new JSDOM(html);
    const main = dom.window.document.querySelector("main")?.querySelector("p")?.textContent;
    const nonMainP = dom.window.document.querySelector("p")?.textContent;
    return main ?? (nonMainP ?? "");
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    return [];
}