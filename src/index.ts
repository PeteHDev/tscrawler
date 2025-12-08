import { ConcurrentCrawler } from "./crawl";

async function crawlSiteAsync(baseURL: string, maxConcurrency: number) {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency);
  const pages = await crawler.crawl();
  return pages;
}

async function main() {
  if (process.argv.length < 3) {
    console.log("no website provided");
    process.exit(1);
  }
  if (process.argv.length > 4) {
    console.log("too many arguments provided");
    process.exit(1);
  }
  let baseURL = process.argv[2];
  let maxConcurrency = 1;

  if (process.argv.length === 4) {
    maxConcurrency = Number(process.argv[3]);
    if (maxConcurrency <= 0 || Number.isNaN(maxConcurrency)) {
      console.log("invalid <max concurrency> value");
      process.exit(1);
    }
  }

  console.log(`starting crawl of: ${baseURL}...`);

  const pages = await crawlSiteAsync(baseURL, maxConcurrency);
  console.log(pages);

  process.exit(0);
}

main();
