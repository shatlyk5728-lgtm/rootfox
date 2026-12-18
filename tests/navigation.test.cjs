const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveNavigation } = require("../dist/renderer/navigation.js");

test("accepts HTTPS URLs", () => assert.equal(resolveNavigation("https://example.com"), "https://example.com/"));
test("upgrades bare domains to HTTPS", () => assert.equal(resolveNavigation("example.com"), "https://example.com/"));
test("turns ordinary text into a Yandex search", () => assert.equal(resolveNavigation("hello world"), "https://yandex.com/search/?text=hello%20world"));
test("rejects script and local file schemes", () => {
  assert.equal(resolveNavigation("javascript:alert(1)"), null);
  assert.equal(resolveNavigation("file:///etc/passwd"), null);
  assert.equal(resolveNavigation("data:text/html,test"), null);
});
test("rejects empty input", () => assert.equal(resolveNavigation("  "), null));
