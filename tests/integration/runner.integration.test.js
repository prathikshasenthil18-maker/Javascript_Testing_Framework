module.exports = {
  suite: "Integration",
  before: async ({ fixtures }) => {
    fixtures.loadJson("sample/user.json");
  },
  tests: [
    {
      id: "TC-020",
      name: "loads user fixture",
      tags: ["integration", "fixture", "smoke"],
      fn: async ({ fixtures, expect }) => {
        const user = fixtures.loadJson("sample/user.json");
        const expected = fixtures.loadJson("sample/expected-result.json");
        expect(user.name).toEqual("Ada Lovelace");
        expect(expected.sum).toEqual(5);
      },
    },
    {
      id: "TC-021",
      name: "uses sample api mock",
      tags: ["integration", "mock"],
      fn: async ({ mocks, expect }) => {
        const getUser = mocks.resolve("sampleApi.getUser");
        const user = getUser("u-1");
        expect(user.name).toEqual("Ada Lovelace");
        mocks.verify("sampleApi.getUser", 1);
      },
    },
    {
      id: "TC-022",
      name: "retries transient mock failure",
      tags: ["integration", "retry"],
      retry: 2,
      fn: async ({ mocks, expect }) => {
        const failOnce = mocks.resolve("sampleApi.failOnce");
        const result = failOnce();
        expect(result.ok).toEqual(true);
      },
    },
  ],
};
