const http = require("http");
const path = require("path");
const { expect } = require("chai");
const { createApp } = require("../../backend_js/src/server");
const { request } = require("../helpers/http");

describe("Test API integration", () => {
  let server;
  const root = path.resolve(__dirname, "../..");
  before((done) => {
    const app = createApp(root);
    server = http.createServer(app.handler).listen(0, "127.0.0.1", done);
  });
  after((done) => server.close(done));

  it("health + version", async () => {
    const health = await request(server, "GET", "/api/v1/health");
    expect(health.statusCode).to.equal(200);
    expect(health.body.status).to.equal("healthy");
    expect(health.body.tests).to.be.greaterThan(0);
    const version = await request(server, "GET", "/api/v1/version");
    expect(version.body.application).to.equal("JavaScript Testing Framework");
    expect(version.body.framework).to.equal("ready");
    expect(String(version.body.frontend_node)).to.match(/^\d+$/);
    expect(String(version.body.backend_node)).to.match(/^\d+$/);
    expect(version.body.frontend_node).to.not.equal(version.body.backend_node);
  });

  it("lists tests/suites and runs with filter + reports", async () => {
    const tests = await request(server, "GET", "/api/v1/tests");
    expect(tests.body.count).to.be.greaterThan(0);
    const suites = await request(server, "GET", "/api/v1/suites");
    expect(suites.body.count).to.be.greaterThan(0);
    const smoke = await request(server, "POST", "/api/v1/tests/run", { filter: { tag: "smoke" } });
    expect(smoke.body.status).to.equal("completed");
    expect(smoke.body.selected).to.be.greaterThan(0);
    expect(smoke.body.selected).to.be.at.most(smoke.body.discovered);
    const stats = await request(server, "GET", "/api/v1/tests/stats");
    expect(stats.body.total).to.equal(smoke.body.total);
    const report = await request(server, "GET", "/api/v1/reports/latest");
    expect(report.body.available).to.equal(true);
    expect(report.body.report.stats.total).to.equal(smoke.body.total);
  });
});
