function register(mocks) {
  mocks.register("sampleApi.getUser", (id) => ({ id, name: "Ada Lovelace", source: "mock" }));
  mocks.register("sampleApi.failOnce", (() => {
    let n = 0;
    return () => {
      n += 1;
      if (n < 2) throw new Error("transient");
      return { ok: true, attempts: n };
    };
  })());
}
module.exports = { register };
