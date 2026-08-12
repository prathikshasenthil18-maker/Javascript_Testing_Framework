const API = "/api/v1";

async function getJson(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("http_" + res.status);
  return res.json();
}

async function postJson(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (!res.ok) throw new Error("http_" + res.status);
  return res.json();
}

export const TestClient = {
  health: () => getJson("/health"),
  version: () => getJson("/version"),
  tests: () => getJson("/tests"),
  suites: () => getJson("/suites"),
  status: () => getJson("/tests/status"),
  stats: () => getJson("/tests/stats"),
  latestReport: () => getJson("/reports/latest"),
  run: (body) => postJson("/tests/run", body),
};
