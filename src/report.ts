import * as fs from "node:fs";
import * as path from "node:path";
import { PageData } from "./crawl";

export function writeCSVReport(
    pageData: Record<string, PageData>,
    filename: string = "report.csv"
): void {
    const file = path.resolve(process.cwd(), filename);
    const headers = ["page_url", "h1", "first_paragraph", "outgoing_links_urls", "image_urls"];
    const rows: string[] = [headers.join(",")];

    for (const page of Object.values(pageData)) {
        const url = csvEscape(page.url);
        const h1 = csvEscape(page.h1);
        const first_paragraph = csvEscape(page.first_paragraph);
        const outgoing_links = page.outgoing_links.map((link: string) => csvEscape(link)).join(";");
        const image_urls = page.image_urls.map((image: string) => csvEscape(image)).join(";");
        rows.push([url, h1, first_paragraph, outgoing_links, image_urls].join(","));
    }

    const csvContent = rows.join("\n");
    try {
        fs.writeFileSync(file, csvContent, 'utf8');
        console.log('CSV file saved successfully!');
    } catch (err) {
        console.error('Error writing CSV file:', err);
    }
}

function csvEscape(field: string) {
    const str = field ?? "";
    const needsQuoting = /[",\n]/.test(str);
    const escaped = str.replace(/"/g, '""');
    return needsQuoting ? `"${escaped}"` : escaped;
}