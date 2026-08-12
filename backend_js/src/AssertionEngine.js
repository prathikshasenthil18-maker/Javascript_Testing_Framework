        // backend AssertionEngine — Node 24 / ES2024+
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


        class AssertionError extends Error {
          constructor(type, expected, actual, message) {
            super(message || ("assertion failed: " + type));
            this.name = "AssertionError";
            this.assertionType = type;
            this.expected = expected;
            this.actual = actual;
          }
        }

        function expect(actual) {
          return {
            toEqual(expected) {
              if (actual !== expected && JSON.stringify(actual) !== JSON.stringify(expected)) {
                throw new AssertionError("equals", expected, actual, "expected equals");
              }
            },
            toNotEqual(expected) {
              if (actual === expected || JSON.stringify(actual) === JSON.stringify(expected)) {
                throw new AssertionError("notEquals", expected, actual, "expected not equals");
              }
            },
            toBeTruthy() {
              if (!actual) throw new AssertionError("truthy", true, actual, "expected truthy");
            },
            toBeFalsy() {
              if (actual) throw new AssertionError("falsy", false, actual, "expected falsy");
            },
            toContain(item) {
              const ok =
                (typeof actual === "string" && actual.includes(String(item))) ||
                (Array.isArray(actual) && actual.includes(item));
              if (!ok) throw new AssertionError("contains", item, actual, "expected contains");
            },
            toThrow() {
              if (typeof actual !== "function") {
                throw new AssertionError("throws", "function", typeof actual, "expected function");
              }
              let threw = false;
              try { actual(); } catch { threw = true; }
              if (!threw) throw new AssertionError("throws", "throw", "no-throw", "expected throw");
            },
          };
        }

        module.exports = { expect, AssertionError, hasOwn, lastItem, sortDesc };
