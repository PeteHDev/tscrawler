import { expect, test } from 'vitest'
import { getH1FromHTML, getFirstParagraphFromHTML } from './extract_html'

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
    <html><body>
      <p>Outside paragraph.</p>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Outside paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML multiple paragraphs", () => {
  const inputBody = `
    <html><body>
      <p>Paragraph 1.</p>
      <p>Paragraph 2.</p>
      <p>Paragraph 3.</p>
      <p>Paragraph 4.</p>
      <p>Paragraph 5.</p>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Paragraph 1.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML no paragraphs", () => {
  const inputBody = `
    <html><body>
      <h1>Some Title</h1>
    </body></html>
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