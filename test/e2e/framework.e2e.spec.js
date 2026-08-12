const http = require("http");
const fs = require("fs");
const path = require("path");
const { expect } = require("chai");
const { createApp } = require("../../backend_js/src/server");
const { request } = require("../helpers/http");

describe("Framework E2E validation", () => {
  let server;
  const root = path.resolve(__dirname, "../..");
  before((done) => {
    const app = createApp(root);
    server = http.createServer(app.handler).listen(0, "127.0.0.1", done);
  });
  after((done) => server.close(done));

  it("definition -> discovery -> selection -> run -> assert -> collect -> report", async () => {
    const discovered = await request(server, "GET", "/api/v1/tests");
    expect(discovered.body.count).to.be.greaterThan(3);

    const run = await request(server, "POST", "/api/v1/tests/run", {});
    expect(run.body.status).to.equal("completed");
    expect(run.body.passed).to.be.greaterThan(0);
    expect(run.body.failed).to.be.greaterThan(0);
    expect(run.body.skipped).to.be.greaterThan(0);

    const report = await request(server, "GET", "/api/v1/reports/latest");
    const results = report.body.report.results;
    const byId = Object.fromEntries(results.map((r) => [r.id, r]));
    expect(byId["TC-001"].status).to.equal("PASS");
    expect(byId["TC-002"].status).to.equal("FAIL");
    expect(byId["TC-002"].assertion || byId["TC-002"].error).to.exist;
    expect(byId["TC-003"].status).to.equal("SKIP");
    expect(byId["TC-020"].status).to.equal("PASS");
    expect(byId["TC-021"].status).to.equal("PASS");
    expect(byId["TC-022"].status).to.equal("PASS");
    expect(byId["TC-022"].attempts).to.be.greaterThan(1);

    const jsonPath = path.join(root, "reports", "latest.json");
    const htmlPath = path.join(root, "reports", "latest.html");
    expect(fs.existsSync(jsonPath)).to.equal(true);
    expect(fs.existsSync(htmlPath)).to.equal(true);
    const html = fs.readFileSync(htmlPath, "utf8");
    expect(html).to.include("PASS");
    expect(html).to.include("FAIL");
    expect(html).to.include("SKIP");

    const version = await request(server, "GET", "/api/v1/version");
    expect(version.body.branch).to.match(/^JS_FE\d+_BE\d+$/);
  });
});
