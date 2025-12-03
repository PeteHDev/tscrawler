import { expect, test } from 'vitest'
import { getH1FromHTML } from './extract_html'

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