function createTestResult(input) {
  return {
    id: String(input?.id || ""),
    name: String(input?.name || ""),
    suite: String(input?.suite || ""),
    status: String(input?.status || "FAIL"),
    duration_ms: Number(input?.duration_ms || 0),
    attempts: Number(input?.attempts || 1),
    error: input?.error || null,
    assertion: input?.assertion || null,
    tags: Array.isArray(input?.tags) ? input.tags : [],
  };
}
module.exports = { createTestResult };
