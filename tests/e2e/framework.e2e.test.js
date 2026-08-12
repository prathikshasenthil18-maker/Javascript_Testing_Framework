module.exports = {
  suite: "FrameworkE2E",
  tests: [
    {
      id: "TC-030",
      name: "not equals check",
      tags: ["e2e"],
      fn: async ({ expect }) => {
        expect(1).toNotEqual(2);
      },
    },
  ],
};
