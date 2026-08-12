const path = require("path");
const { expect } = require("chai");
const { FixtureManager } = require("../../backend_js/src/FixtureManager");
const { MockManager } = require("../../backend_js/src/MockManager");

describe("FixtureManager + MockManager", () => {
  const root = path.resolve(__dirname, "../..");
  it("loads fixtures and fails cleanly when missing", () => {
    const fm = new FixtureManager(path.join(root, "fixtures"));
    const user = fm.loadJson("sample/user.json");
    expect(user.name).to.equal("Ada Lovelace");
    expect(() => fm.loadJson("missing.json")).to.throw(/fixture_not_found/);
  });
  it("registers resolves resets verifies mocks", () => {
    const mm = new MockManager();
    mm.register("add", (a, b) => a + b);
    const add = mm.resolve("add");
    expect(add(2, 3)).to.equal(5);
    mm.verify("add", 1);
    mm.reset("add");
    expect(mm.usage("add")).to.deep.equal([]);
  });
});
