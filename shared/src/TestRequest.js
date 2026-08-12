function createTestRequest(payload) {
  const p = payload || {};
  return {
    filter: p.filter || {},
    retry: p.retry == null ? null : Number(p.retry),
    at: new Date().toISOString(),
  };
}
module.exports = { createTestRequest };
