function createTestSuite(input) {
  const name = input?.name;
  if (!name) throw new Error("invalid_test_suite");
  return {
    name: String(name),
    tests: Array.isArray(input.tests) ? input.tests : [],
    before: typeof input.before === "function" ? input.before : null,
    after: typeof input.after === "function" ? input.after : null,
    beforeEach: typeof input.beforeEach === "function" ? input.beforeEach : null,
    afterEach: typeof input.afterEach === "function" ? input.afterEach : null,
  };
}
module.exports = { createTestSuite };
