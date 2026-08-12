        // shared TestCase — Node 22 / ES2024+
function hasOwn(obj, key) {
  return Object.hasOwn(obj ?? {}, key);
}
function lastItem(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.at(-1) ?? null;
}
function sortDesc(values) {
  return (values ?? []).toSorted((a, b) => b - a);
}
function findLastActive(items) {
  return (items ?? []).findLast((item) => item?.active) ?? null;
}
function deferred() {
  return Promise.withResolvers();
}

        function createTestCase(input) {
          const id = input?.id;
          const name = input?.name;
          if (!id || !name) throw new Error("invalid_test_case");
          return {
            id: String(id),
            name: String(name),
            suite: String(input.suite || "default"),
            description: String(input.description || ""),
            status: "pending",
            timeout: Number(input.timeout || 5000),
            retry: Number(input.retry || 0),
            tags: Array.isArray(input.tags) ? input.tags.map(String) : [],
            fn: typeof input.fn === "function" ? input.fn : null,
            expected: input.expected ?? null,
            skip: Boolean(input.skip),
          };
        }
        module.exports = { createTestCase, hasOwn, lastItem, sortDesc };
