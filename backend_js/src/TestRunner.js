        const { AssertionError } = require("./AssertionEngine");
        const { createTestResult } = require("../../shared/src/TestResult");
        // backend TestRunner — Node 24 / ES2024+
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


        class TestRunner {
          constructor({ fixtures, mocks, collector, defaultRetry }) {
            this.fixtures = fixtures;
            this.mocks = mocks;
            this.collector = collector;
            this.defaultRetry = Number(defaultRetry || 0);
          }

          matchesFilter(test, filter) {
            const f = filter || {};
            if (f.name && !String(test.name).includes(String(f.name))) return false;
            if (f.suite && String(test.suite) !== String(f.suite)) return false;
            if (f.tag) {
              const tag = String(f.tag);
              if (!(test.tags || []).map(String).includes(tag)) return false;
            }
            return true;
          }

          async runSuites(suites, options) {
            const filter = options?.filter || {};
            const retryOverride = options?.retry;
            let discovered = 0;
            let selected = 0;
            let executed = 0;
            let skippedFilter = 0;

            for (const suite of suites || []) {
              discovered += suite.tests.length;
              const selectedTests = suite.tests.filter((t) => this.matchesFilter(t, filter));
              skippedFilter += suite.tests.length - selectedTests.length;
              selected += selectedTests.length;
              if (!selectedTests.length) continue;

              if (suite.before) {
                try { await suite.before({ fixtures: this.fixtures, mocks: this.mocks }); }
                catch (err) {
                  for (const t of selectedTests) {
                    this.collector.add(createTestResult({
                      id: t.id, name: t.name, suite: suite.name, status: "FAIL",
                      duration_ms: 0, attempts: 1,
                      error: { message: "before_hook_failed: " + (err.message || String(err)) },
                      tags: t.tags,
                    }));
                  }
                  continue;
                }
              }

              for (const test of selectedTests) {
                if (suite.beforeEach) {
                  try { await suite.beforeEach({ test, fixtures: this.fixtures, mocks: this.mocks }); }
                  catch (err) {
                    this.collector.add(createTestResult({
                      id: test.id, name: test.name, suite: suite.name, status: "FAIL",
                      duration_ms: 0, attempts: 1,
                      error: { message: "beforeEach_failed: " + (err.message || String(err)) },
                      tags: test.tags,
                    }));
                    continue;
                  }
                }

                if (test.skip) {
                  this.collector.add(createTestResult({
                    id: test.id, name: test.name, suite: suite.name, status: "SKIP",
                    duration_ms: 0, attempts: 0, tags: test.tags,
                  }));
                } else {
                  const maxRetry = retryOverride != null ? Number(retryOverride) : Number(test.retry || this.defaultRetry || 0);
                  const result = await this.#runOne(test, suite.name, maxRetry);
                  this.collector.add(result);
                  executed += 1;
                }

                if (suite.afterEach) {
                  try { await suite.afterEach({ test, fixtures: this.fixtures, mocks: this.mocks }); }
                  catch (err) {
                    // record afterEach failure without corrupting prior result
                    this.collector.add(createTestResult({
                      id: test.id + "-afterEach", name: test.name + " (afterEach)", suite: suite.name,
                      status: "FAIL", duration_ms: 0, attempts: 1,
                      error: { message: "afterEach_failed: " + (err.message || String(err)) },
                      tags: test.tags,
                    }));
                  }
                }
              }

              if (suite.after) {
                try { await suite.after({ fixtures: this.fixtures, mocks: this.mocks }); }
                catch (err) {
                  this.collector.add(createTestResult({
                    id: suite.name + "-after", name: suite.name + " (after)", suite: suite.name,
                    status: "FAIL", duration_ms: 0, attempts: 1,
                    error: { message: "after_hook_failed: " + (err.message || String(err)) },
                  }));
                }
              }
            }

            return { discovered, selected, executed, skipped_by_filter: skippedFilter };
          }

          async #runOne(test, suiteName, maxRetry) {
            let attempts = 0;
            let lastError = null;
            let lastAssertion = null;
            const started = Date.now();
            const limit = Math.max(0, Number(maxRetry || 0));
            while (attempts <= limit) {
              attempts += 1;
              try {
                if (typeof test.fn !== "function") throw new Error("missing_test_fn");
                await test.fn({
                  fixtures: this.fixtures,
                  mocks: this.mocks,
                  expect: require("./AssertionEngine").expect,
                });
                return createTestResult({
                  id: test.id, name: test.name, suite: suiteName, status: "PASS",
                  duration_ms: Date.now() - started, attempts, tags: test.tags,
                });
              } catch (err) {
                lastError = { message: err.message || String(err) };
                if (err instanceof AssertionError || err?.name === "AssertionError") {
                  lastAssertion = {
                    type: err.assertionType,
                    expected: err.expected,
                    actual: err.actual,
                    message: err.message,
                  };
                  lastError.assertion = lastAssertion;
                }
                if (attempts > limit) break;
              }
            }
            return createTestResult({
              id: test.id, name: test.name, suite: suiteName, status: "FAIL",
              duration_ms: Date.now() - started, attempts,
              error: lastError, assertion: lastAssertion, tags: test.tags,
            });
          }
        }

        module.exports = { TestRunner, hasOwn, lastItem, sortDesc };
