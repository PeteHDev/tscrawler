import { ConcurrentCrawler } from "./crawl";
import { writeCSVReport } from "./report";

async function crawlSiteAsync(baseURL: string, maxConcurrency: number = 1, maxPages: number = 10) {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  const pages = await crawler.crawl();
  return crawler.getGatheredData();
}

async function main() {
  if (process.argv.length < 3) {
    console.log("no website provided");
    process.exit(1);
  }
  if (process.argv.length > 5) {
    console.log("too many arguments provided");
    process.exit(1);
  }
  let baseURL = process.argv[2];
  let maxConcurrency = 1;
  let maxPages = 10;

  if (process.argv.length >= 4) {
    maxConcurrency = Number(process.argv[3]);
    if (maxConcurrency <= 0 || Number.isNaN(maxConcurrency)) {
      console.log("invalid <max concurrency> value");
      process.exit(1);
    }
  }

  if (process.argv.length === 5) {
    maxPages = Number(process.argv[4]);
    if (maxPages <= 0 || Number.isNaN(maxPages)) {
      console.log("invalid <max pages> value");
      process.exit(1);
    }
  }

  console.log(`starting crawl of: ${baseURL}...`);

  const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);
  console.log(pages);
  writeCSVReport(pages);

  process.exit(0);
}

main();
