        const fs = require("fs");
        const path = require("path");
        const { createTestCase } = require("../../shared/src/TestCase");
        const { createTestSuite } = require("../../shared/src/TestSuite");
        // backend TestDiscovery — Node 22 / ES2024+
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


        class TestDiscovery {
          constructor(testsDir) {
            this.testsDir = testsDir;
            this.seen = new Set();
          }
          discover() {
            this.seen = new Set();
            const files = this.#walk(this.testsDir).filter((f) => f.endsWith(".test.js"));
            const suites = [];
            for (const file of files) {
              delete require.cache[require.resolve(file)];
              const mod = require(file);
              const def = typeof mod === "function" ? mod() : mod;
              if (!def || !def.suite) continue;
              const tests = [];
              for (const t of def.tests || []) {
                const key = String(t.id || t.name);
                if (this.seen.has(key)) continue;
                this.seen.add(key);
                tests.push(
                  createTestCase({
                    id: t.id,
                    name: t.name,
                    suite: def.suite,
                    description: t.description,
                    timeout: t.timeout,
                    retry: t.retry,
                    tags: t.tags,
                    fn: t.fn,
                    expected: t.expected,
                    skip: t.skip,
                  }),
                );
              }
              suites.push(
                createTestSuite({
                  name: def.suite,
                  tests,
                  before: def.before,
                  after: def.after,
                  beforeEach: def.beforeEach,
                  afterEach: def.afterEach,
                }),
              );
            }
            return {
              files: files.length,
              suites,
              count: suites.reduce((n, s) => n + s.tests.length, 0),
            };
          }
          #walk(dir) {
            if (!fs.existsSync(dir)) return [];
            const out = [];
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) out.push(...this.#walk(full));
              else out.push(full);
            }
            return out;
          }
        }

        module.exports = { TestDiscovery, hasOwn, lastItem, sortDesc };
