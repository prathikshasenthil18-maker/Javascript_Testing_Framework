module.exports = {
  suite: "Math",
  tests: [
    {
      id: "TC-001",
      name: "should add two numbers",
      tags: ["unit", "smoke"],
      fn: async ({ expect }) => {
        expect(2 + 3).toEqual(5);
      },
    },
    {
      id: "TC-002",
      name: "should fail intentional assertion",
      tags: ["unit", "fail"],
      fn: async ({ expect }) => {
        expect(2 + 2).toEqual(5);
      },
    },
    {
      id: "TC-003",
      name: "should be skipped",
      tags: ["unit", "skip"],
      skip: true,
      fn: async ({ expect }) => {
        expect(true).toBeTruthy();
      },
    },
  ],
};
