import { expect, test } from 'vitest';
import { 
    normalizeURL, 
    getH1FromHTML, 
    getFirstParagraphFromHTML, 
    getURLsFromHTML, 
    getImagesFromHTML,
    extractPageData
} from './crawl';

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

test("getH1FromHTML basic", () => {
  const inputBody = `<html><body><h1>Test Title</h1></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "Test Title";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML multiple h1 headers", () => {
  const inputBody = `<html><body><h1>Test Title 1</h1><h1>Test Title 2</h1></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "Test Title 1";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML h1 header missing", () => {
  const inputBody = `<html><body><p>NO HEADERS HERE</p></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});

test("getH1FromHTML main priority", () => {
  const inputBody = `<html><body><h1>Unimportant Title</h1><main><h1>IMPORTANT Title</h1></main></body></html>`;
  const actual = getH1FromHTML(inputBody);
  const expected = "IMPORTANT Title";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML basic", () => {
  const inputBody = `
  <html>
    <body>
      <p>Outside paragraph.</p>
    </body>
  </html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Outside paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML multiple paragraphs", () => {
  const inputBody = `
  <html>
    <body>
      <p>Paragraph 1.</p>
      <p>Paragraph 2.</p>
      <p>Paragraph 3.</p>
      <p>Paragraph 4.</p>
      <p>Paragraph 5.</p>
    </body>
  </html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Paragraph 1.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML no paragraphs", () => {
  const inputBody = `
  <html>
    <body>
      <h1>Some Title</h1>
    </body>
  </html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML main priority", () => {
  const inputBody = `
    <html><body>
      <p>Outside paragraph 1.</p>
      <p>Outside paragraph 2.</p>
      <p>Outside paragraph 3.</p>
      <main>
        <p>Main paragraph 1.</p>
        <p>Main paragraph 2.</p>
        <p>Main paragraph 3.</p>
      </main>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Main paragraph 1.";
  expect(actual).toEqual(expected);
});

test("getURLsFromHTML absolute", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <a href="https://blog.boot.dev"><span>Boot.dev</span></a>
    </body>
  </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/"];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML relative", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <a href="/about_page"><span>About Us</span></a>
    </body>
  </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/about_page"];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML mixed", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <a href="/about_page"><span>About Us</span></a>
      <a href="https://blog.boot.dev"><span>Boot.dev</span></a>
      <main>
        <a href="https://google.com"><span>Google</span></a>
      </main>
    </body>
  </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = [
    "https://blog.boot.dev/about_page",
    "https://blog.boot.dev/",
    "https://google.com/",
  ];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML none", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <p>No links here!</p>
    </body>
  </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected: string[] = [];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML absoulte", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <img src="https://blog.boot.dev/logo.png" alt="Logo">
    </body>
  </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/logo.png"];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML relative", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <img src="/logo.png" alt="Logo">
    </body>
  </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://blog.boot.dev/logo.png"];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML mixed", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <img src="/logo1.png" alt="Logo">
      <img src="https://blog.boot.dev/logo2.png" alt="Logo">
    </body>
    <main>
      <img src="https://someimageboard.net/fakeimageurl.jpeg" alt="Logo">
    </main>
  </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = [
    "https://blog.boot.dev/logo1.png",
    "https://blog.boot.dev/logo2.png",
    "https://someimageboard.net/fakeimageurl.jpeg",
  ];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML none", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
  <html>
    <body>
      <p>No images here!</p>
    </body>
  </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected: string[] = [];

  expect(actual).toEqual(expected);
});

test("extractPageData basic", () => {
    const inputURL = "https://blog.boot.dev";
    const inputBody = `
    <html>
      <body>
        <h1>Test Title</h1>
        <p>This is the first paragraph.</p>
        <a href="/link1">Link 1</a>
        <img src="/image1.jpg" alt="Image 1">
      </body>
    </html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://blog.boot.dev",
      h1: "Test Title",
      first_paragraph: "This is the first paragraph.",
      outgoing_links: ["https://blog.boot.dev/link1"],
      image_urls: ["https://blog.boot.dev/image1.jpg"],
    };

    expect(actual).toEqual(expected);
});

test("extractPageData missing fields", () => {
    const inputURL = "https://blog.boot.dev";
    const inputBody = `
    <html>
      <body>
        <span>The page is empty...</span>
      </body>
    </html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://blog.boot.dev",
      h1: "",
      first_paragraph: "",
      outgoing_links: [],
      image_urls: [],
    };

    expect(actual).toEqual(expected);
});

test("extractPageData complicated", () => {
    const inputURL = "https://blog.boot.dev";
    const inputBody = `
    <html>
      <body>
        <h1>Test Title</h1>
        <p>This is the first paragraph.</p>
        <a href="/link1">Link 1</a>
        <img src="/image1.jpg" alt="Image 1">
        <main>
          <h1>Priority Title</h1>
          <p>This is the second paragraph.</p>
          <a href="https://blog.boot.dev/link2">Link 2</a>
          <a href="https://google.com/search">Google search</a>
          <img src="https://blog.boot.dev/image2.png" alt="Image 2">
          <img src="https://madeupwebsite.com/image2.jpeg" alt="Image 3">
      </body>
    </html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://blog.boot.dev",
      h1: "Priority Title",
      first_paragraph: "This is the second paragraph.",
      outgoing_links: [
        "https://blog.boot.dev/link1",
        "https://blog.boot.dev/link2",
        "https://google.com/search",
      ],
      image_urls: [
        "https://blog.boot.dev/image1.jpg",
        "https://blog.boot.dev/image2.png",
        "https://madeupwebsite.com/image2.jpeg",
      ],
    };

    expect(actual).toEqual(expected);
});
