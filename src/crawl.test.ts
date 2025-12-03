import { expect, test } from 'vitest'
import { normalizeURL } from './crawl'

test("normalizeURL basic", () => {
    const normURLhttp = normalizeURL("http://blog.boot.dev/path/");
    const normURLhttps = normalizeURL("https://blog.boot.dev/path/");
    const normURLhttpNoTrail = normalizeURL("http://blog.boot.dev/path");
    const normURLhttpsNoTrail = normalizeURL("https://blog.boot.dev/path");
    expect(normURLhttp).toBe("blog.boot.dev/path");
    expect(normURLhttps).toBe("blog.boot.dev/path");
    expect(normURLhttpNoTrail).toBe("blog.boot.dev/path");
    expect(normURLhttpsNoTrail).toBe("blog.boot.dev/path");
});

test("normalizeURL query", () => {
    const normURL = normalizeURL("https://www.google.com/search?q=harley+quinn")
    expect(normURL).toBe("www.google.com/search")
});

test("normalizeURL fragment", () => {
    const normURL = normalizeURL("https://madeupwebsite.com/somepage#nanomachines_son")
    expect(normURL).toBe("madeupwebsite.com/somepage")
});

test("normalizeURL capitals", () => {
  const input = "https://BLOG.boot.dev/path";
  const actual = normalizeURL(input);
  const expected = "blog.boot.dev/path";
  expect(actual).toEqual(expected);
});