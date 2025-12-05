import { extractPageData } from "./crawl";

function main() {
  if (process.argv.length < 3) {
    console.log("No website provided");
    process.exit(1);
  } else if (process.argv.length > 3) {
    console.log("Too many arguments");
    process.exit(1);
  }

  console.log(`URL Provied: <${process.argv[2]}>`);
  process.exit(0);
}

main();