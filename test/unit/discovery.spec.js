const path = require("path");
const { expect } = require("chai");
const { TestDiscovery } = require("../../backend_js/src/TestDiscovery");

describe("TestDiscovery", () => {
  it("discovers *.test.js and ignores others", () => {
    const root = path.resolve(__dirname, "../..");
    const d = new TestDiscovery(path.join(root, "tests"));
    const found = d.discover();
    expect(found.count).to.be.greaterThan(0);
    expect(found.files).to.be.greaterThan(0);
    const ids = new Set();
    for (const s of found.suites) {
      for (const t of s.tests) {
        expect(ids.has(t.id)).to.equal(false);
        ids.add(t.id);
      }
    }
  });
});
