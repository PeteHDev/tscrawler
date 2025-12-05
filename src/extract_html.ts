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
    const urls: string[] = [];
    const dom = new JSDOM(html);
    const links = dom.window.document.querySelectorAll("a");
    links.forEach(link => {
        const href = link.getAttribute("href");
        if (href) {
            let newURL = href;
            try {
                const urlObj = new URL(href);
            } catch {
                newURL = baseURL + href;
            }
            urls.push(newURL);
        }
    });
    return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    const images: string[] = [];
    const dom = new JSDOM(html);
    const links = dom.window.document.querySelectorAll("img");
    links.forEach(link => {
        const src = link.getAttribute("src");
        if (src) {
            let newURL = src;
            try {
                const urlObj = new URL(src);
            } catch {
                newURL = baseURL + src;
            }
            images.push(newURL);
        }
    });
    return images;
}