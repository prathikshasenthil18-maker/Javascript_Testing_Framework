const { expect: chaiExpect } = require("chai");
const { expect, AssertionError } = require("../../backend_js/src/AssertionEngine");

describe("AssertionEngine", () => {
  it("equals / notEquals / truthy / falsy / contains / throws", () => {
    expect(1).toEqual(1);
    expect(1).toNotEqual(2);
    expect("x").toBeTruthy();
    expect(0).toBeFalsy();
    expect("abc").toContain("b");
    expect(() => { throw new Error("boom"); }).toThrow();
  });
  it("reports failure details", () => {
    try {
      expect(1).toEqual(2);
      throw new Error("should have failed");
    } catch (err) {
      chaiExpect(err).to.be.instanceOf(AssertionError);
      chaiExpect(err.expected).to.equal(2);
      chaiExpect(err.actual).to.equal(1);
      chaiExpect(err.assertionType).to.equal("equals");
    }
  });
});
