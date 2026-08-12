        // backend MockManager — Node 24 / ES2024+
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


        class MockManager {
          constructor() {
            this.mocks = new Map();
            this.calls = new Map();
          }
          register(name, impl) {
            this.mocks.set(String(name), impl);
            this.calls.set(String(name), []);
          }
          resolve(name) {
            const key = String(name);
            if (!this.mocks.has(key)) throw new Error("mock_not_found: " + key);
            const impl = this.mocks.get(key);
            return (...args) => {
              const list = this.calls.get(key) || [];
              list.push(args);
              this.calls.set(key, list);
              return typeof impl === "function" ? impl(...args) : impl;
            };
          }
          reset(name) {
            if (name) {
              this.calls.set(String(name), []);
              return;
            }
            for (const key of this.calls.keys()) this.calls.set(key, []);
          }
          verify(name, expectedCalls) {
            const actual = (this.calls.get(String(name)) || []).length;
            if (actual !== Number(expectedCalls)) {
              throw new Error("mock_verify_failed: " + name + " expected=" + expectedCalls + " actual=" + actual);
            }
            return true;
          }
          usage(name) {
            return this.calls.get(String(name)) || [];
          }
        }

        module.exports = { MockManager, hasOwn, lastItem, sortDesc };
