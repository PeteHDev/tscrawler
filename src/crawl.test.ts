import { expect, test } from 'vitest'
import { normalizeURL } from './crawl'

test("normalize basic url", () => {
    const normURLhttp = normalizeURL("http://blog.boot.dev/path/");
    const normURLhttps = normalizeURL("https://blog.boot.dev/path/");
    const normURLhttpNoTrail = normalizeURL("http://blog.boot.dev/path");
    const normURLhttpsNoTrail = normalizeURL("https://blog.boot.dev/path");
    expect(normURLhttp).toBe("blog.boot.dev/path");
    expect(normURLhttps).toBe("blog.boot.dev/path");
    expect(normURLhttpNoTrail).toBe("blog.boot.dev/path");
    expect(normURLhttpsNoTrail).toBe("blog.boot.dev/path");
})

test("normalize url that has query", () => {
    const normURL = normalizeURL("https://www.google.com/search?q=harley+quinn")
    expect(normURL).toBe("www.google.com/search")
})

test("normalize url that has fragment", () => {
    const normURL = normalizeURL("https://madeupwebsite.com/somepage#nanomachines_son")
    expect(normURL).toBe("madeupwebsite.com/somepage")
})