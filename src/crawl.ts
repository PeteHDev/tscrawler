import { JSDOM } from "jsdom";
import pLimit, { LimitFunction }  from "p-limit";
import { transferableAbortController } from "node:util";


export class ConcurrentCrawler {
    private baseURL: string;
    private pages: Record<string, number>;
    private data: Record<string, PageData>;
    private limit: LimitFunction;
    private maxPages: number;
    private shouldStop: boolean = false;
    private allTasks: Set<Promise<void>>;
    private abortController: AbortController = transferableAbortController();

    constructor(baseURL: string, maxConcurrency: number, maxPages: number) {
        this.baseURL = baseURL;
        this.pages = {};
        this.data = {};
        this.limit = pLimit(maxConcurrency);
        this.maxPages = maxPages;
        this.allTasks = new Set<Promise<void>>();
    }

    private addPageVisit(normalizedURL: string) {
        if (this.shouldStop) {
            return false;
        }

        if (normalizedURL in this.pages) {
            this.pages[normalizedURL] += 1;
            return false;
        }

        if (Object.keys(this.pages).length >= this.maxPages) {
            this.shouldStop = true;
            console.log("Reached maximum number of pages to crawl.");
            this.abortController.abort();
            return false;
        }

        this.pages[normalizedURL] = 1;
        return true;
    }

    private async getHTML(currentURL: string) {
        return await this.limit(async () => {
            try {
                const response = await fetch(currentURL, {
                    method: "GET",
                    headers: {
                        "User-Agent": "BootCrawler/1.0",
                    },
                    signal: this.abortController.signal,
                });

                if (!response.ok) {
                    console.error(`Response status: ${response.status} <--- <${currentURL}>`);
                    return;
                }

                const contentType = response.headers.get("Content-Type");
                if (!contentType || !contentType.includes("text/html")) {
                    console.error(`Non-HTML response: ${contentType} <--- <${currentURL}>`);
                    return;
                }

                return response.text();
            } catch (error) {
                console.error(`Unexpected error: ${error as Error} <--- <${currentURL}>`);
                return;
            }
        });
    }

    private async crawlPage(currentURL: string = this.baseURL) {
        if (this.shouldStop) {
            return;
        }

        const baseURLObj = new URL(this.baseURL);
        const currentURLObj = new URL(currentURL);
        if (baseURLObj.hostname !== currentURLObj.hostname) {
            return;
        }

        const normCurrentURL = normalizeURL(currentURL);
        if (!this.addPageVisit(normCurrentURL)) {
            return;
        }

        console.log(`crawling ${currentURL}`);
        let html: string | undefined;
        try {
            html = await this.getHTML(currentURL);
        } catch (err) {
            console.log(`${(err as Error).message}`);
            return;
        }

        if (!html) {
            return;
        }

        if (this.shouldStop) return;

        this.data[normCurrentURL] = extractPageData(html, currentURL);
        const nextURLs = this.data[normCurrentURL].outgoing_links;

        const crawlPromises: Promise<void>[] = [];
        for (const nextURL of nextURLs) {
            if (this.shouldStop) break;

            const task = this.crawlPage(nextURL);
            this.allTasks.add(task);
            task.finally(() => this.allTasks.delete(task));
            crawlPromises.push(task);
        }

        await Promise.all(crawlPromises);
    }

    async crawl() {
        await this.crawlPage(this.baseURL);
        await Promise.allSettled(this.allTasks);
        return this.pages;
    }

    getGatheredData() {
        return this.data;
    }
}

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
