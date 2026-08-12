module.exports = {
  suite: "Assertions",
  tests: [
    {
      id: "TC-010",
      name: "truthy falsy contains",
      tags: ["unit", "smoke"],
      fn: async ({ expect }) => {
        expect("hello").toBeTruthy();
        expect("").toBeFalsy();
        expect(["a", "b"]).toContain("a");
        expect(() => { throw new Error("x"); }).toThrow();
      },
    },
  ],
};
