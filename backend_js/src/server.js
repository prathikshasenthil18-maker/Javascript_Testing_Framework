const http = require("http");
const path = require("path");
const { TestApi } = require("./TestApi");
const { BACKEND_NODE, BRANCH } = require("./version");

function send(res, status, body) {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(raw);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch (err) { reject(err); }
    });
    req.on("error", reject);
  });
}

function createApp(root) {
  const api = new TestApi(root);
  async function handler(req, res) {
    if (req.method === "OPTIONS") return send(res, 204, {});
    const url = new URL(req.url, "http://127.0.0.1");
    const p = url.pathname;
    try {
      if (req.method === "GET" && p === "/api/v1/health") return send(res, 200, api.health());
      if (req.method === "GET" && p === "/api/v1/version") return send(res, 200, api.version());
      if (req.method === "GET" && p === "/api/v1/tests") return send(res, 200, api.listTests());
      if (req.method === "GET" && p === "/api/v1/suites") return send(res, 200, api.listSuites());
      if (req.method === "GET" && p === "/api/v1/tests/status") return send(res, 200, api.getStatus());
      if (req.method === "GET" && p === "/api/v1/tests/stats") return send(res, 200, api.getStats());
      if (req.method === "GET" && p === "/api/v1/reports/latest") return send(res, 200, api.latestReport());
      if (req.method === "POST" && p === "/api/v1/tests/run") {
        const body = await readBody(req);
        const result = await api.run(body);
        return send(res, 200, result);
      }
      return send(res, 404, { error: "not_found", path: p });
    } catch (err) {
      return send(res, 500, { error: "server_error", message: err.message || String(err) });
    }
  }
  return { handler, api };
}

function start(port) {
  const root = path.resolve(__dirname, "../..");
  const app = createApp(root);
  const server = http.createServer(app.handler);
  const listenPort = Number(port || process.env.PORT || 3000);
  server.listen(listenPort, "127.0.0.1", () => {
    console.log("[tf-backend] listening", listenPort, "BE Node", BACKEND_NODE, BRANCH);
  });
  return server;
}

if (require.main === module) start();
module.exports = { createApp, start };
