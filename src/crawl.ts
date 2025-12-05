import { JSDOM } from "jsdom"
import { Experimental } from "vitest";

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
    try {
        const dom = new JSDOM(html);
        const doc = dom.window.document;
        const anchors = doc.querySelectorAll("a");

        anchors.forEach((anchor) => {
        const href = anchor.getAttribute("href");
        if (!href) return;

        try {
            const absoluteURL = new URL(href, baseURL).toString();
            urls.push(absoluteURL);
        } catch (err) {
            console.error(`invalid href '${href}':`, err);
        }
        });
    } catch (err) {
        console.error("failed to parse HTML:", err);
    }
    return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    const imageURLs: string[] = [];
    try {
        const dom = new JSDOM(html);
        const doc = dom.window.document;
        const images = doc.querySelectorAll("img");

        images.forEach((img) => {
        const src = img.getAttribute("src");
        if (!src) return;

        try {
            const absoluteURL = new URL(src, baseURL).toString();
            imageURLs.push(absoluteURL);
        } catch (err) {
            console.error(`invalid src '${src}':`, err);
        }
        });
    } catch (err) {
        console.error("failed to parse HTML:", err);
    }
    return imageURLs;
}

export function normalizeURL(url: string) {
    const objURL = new URL(url);
    return objURL.host + objURL.pathname.replace(/\/$/, "");;
}

export type PageData = {
    url: string;
    h1: string;
    first_paragraph: string;
    outgoing_links: string[];
    image_urls: string[];
}

export function extractPageData(html: string, pageURL: string): PageData {
    return {
        url: pageURL,
        h1: getH1FromHTML(html),
        first_paragraph: getFirstParagraphFromHTML(html),
        outgoing_links: getURLsFromHTML(html, pageURL),
        image_urls: getImagesFromHTML(html, pageURL),
    };
}

export async function getHTML(url: string) {
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "User-Agent": "BootCrawler/1.0",
            }
        });

        if (!response.ok) {
            console.error(`Response status: ${response.status} <--- <${url}>`);
            return;
        }

        const contentType = response.headers.get("Content-Type");
        if (!contentType || !contentType.includes("text/html")) {
            console.error(`Non-HTML response: ${contentType} <--- <${url}>`);
            return;
        }

        return response.text();
    } catch (error) {
        console.error(`unexpected error: ${error as Error} <--- <${url}>`);
        return;
    }
}

export async function crawlPage(baseURL: string, currentURL: string = baseURL, pages: Record<string, number> = {}) {
    const baseURLObj = new URL(baseURL);
    const currentURLObj = new URL(currentURL);
    if (baseURLObj.hostname !== currentURLObj.hostname) {
        return pages;
    }

    const normCurrentURL = normalizeURL(currentURL);
    if (!firstVisit(normCurrentURL, pages)) {
        return pages;
    }

    console.log(`crawling ${currentURL}`);
    let html: string | undefined;
    try {
        html = await getHTML(currentURL);
    } catch (err) {
        console.log(`${(err as Error).message}`);
        return pages;
    }

    if (!html) {
        return pages;
    }

    const nextURLs = getURLsFromHTML(html, baseURL);
    for (const nextURL of nextURLs) {
        pages = await crawlPage(baseURL, nextURL, pages);
    }

    return pages;
}

function firstVisit(normalizedURL: string, pages: Record<string, number>) {
    if (normalizedURL in pages) {
        pages[normalizedURL] += 1;
        return false;
    }

    pages[normalizedURL] = 1;
    return true;
}
