        const { createTestResult } = require("../../shared/src/TestResult");
        // backend ResultCollector — Node 24 / ES2024+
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


        class ResultCollector {
          constructor() {
            this.results = [];
          }
          add(result) {
            this.results.push(createTestResult(result));
          }
          all() {
            return this.results.slice();
          }
          stats() {
            const total = this.results.length;
            let passed = 0;
            let failed = 0;
            let skipped = 0;
            let duration = 0;
            for (const r of this.results) {
              duration += Number(r.duration_ms || 0);
              if (r.status === "PASS") passed += 1;
              else if (r.status === "SKIP") skipped += 1;
              else failed += 1;
            }
            return {
              total,
              passed,
              failed,
              skipped,
              duration_ms: duration,
            };
          }
          clear() {
            this.results = [];
          }
        }

        module.exports = { ResultCollector, hasOwn, lastItem, sortDesc };
