        const fs = require("fs");
        const path = require("path");
        // backend FixtureManager — Node 22 / ES2024+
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


        class FixtureManager {
          constructor(fixturesDir) {
            this.fixturesDir = fixturesDir;
          }
          resolve(rel) {
            const full = path.join(this.fixturesDir, rel);
            if (!fs.existsSync(full)) {
              const err = new Error("fixture_not_found: " + rel);
              err.code = "FIXTURE_MISSING";
              throw err;
            }
            return full;
          }
          loadJson(rel) {
            const full = this.resolve(rel);
            const raw = fs.readFileSync(full, "utf8");
            return JSON.parse(raw);
          }
        }

        module.exports = { FixtureManager, hasOwn, lastItem, sortDesc };
