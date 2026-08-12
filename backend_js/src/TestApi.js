        const fs = require("fs");
        const path = require("path");
        const { TestConfiguration } = require("../../shared/src/TestConfiguration");
        const { createTestRequest } = require("../../shared/src/TestRequest");
        const { getVersionInfo } = require("../../shared/src/VersionInfo");
        const { TestDiscovery } = require("./TestDiscovery");
        const { FixtureManager } = require("./FixtureManager");
        const { MockManager } = require("./MockManager");
        const { ResultCollector } = require("./ResultCollector");
        const { ReportGenerator } = require("./ReportGenerator");
        const { TestRunner } = require("./TestRunner");
        // backend TestApi — Node 24 / ES2024+
function hasOwn(obj, key) {
  return Object.hasOwn(obj ?? {}, key);
}
function lastItem(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.at(-1) ?? null;
}
function sortDesc(values) {
  return (values ?? []).toSorted((a, b) => b - a);
}
function findLastActive(items) {
  return (items ?? []).findLast((item) => item?.active) ?? null;
}
function deferred() {
  return Promise.withResolvers();
}


        class TestApi {
          constructor(root) {
            this.root = root;
            this.status = { state: "idle", lastRun: null };
            this.lastStats = { total: 0, passed: 0, failed: 0, skipped: 0, duration_ms: 0 };
            this.lastMeta = null;
            this.config = this.#loadConfig();
          }

          #loadConfig() {
            const file = path.join(this.root, TestConfiguration.configFile);
            if (!fs.existsSync(file)) {
              return { retry: TestConfiguration.defaultRetry, timeout: 5000 };
            }
            return JSON.parse(fs.readFileSync(file, "utf8"));
          }

          health() {
            const discovery = new TestDiscovery(path.join(this.root, TestConfiguration.testsDir));
            const found = discovery.discover();
            return {
              status: "healthy",
              framework: "available",
              tests: found.count,
            };
          }

          version() {
            return getVersionInfo();
          }

          listTests() {
            const discovery = new TestDiscovery(path.join(this.root, TestConfiguration.testsDir));
            const found = discovery.discover();
            const tests = [];
            for (const suite of found.suites) {
              for (const t of suite.tests) {
                tests.push({
                  id: t.id, name: t.name, suite: t.suite, tags: t.tags, skip: t.skip, retry: t.retry,
                });
              }
            }
            return { count: tests.length, tests };
          }

          listSuites() {
            const discovery = new TestDiscovery(path.join(this.root, TestConfiguration.testsDir));
            const found = discovery.discover();
            return {
              count: found.suites.length,
              suites: found.suites.map((s) => ({ name: s.name, tests: s.tests.length })),
            };
          }

          async run(body) {
            const request = createTestRequest(body || {});
            this.status = { state: "running", lastRun: new Date().toISOString() };
            const started = Date.now();

            const discovery = new TestDiscovery(path.join(this.root, TestConfiguration.testsDir));
            const found = discovery.discover();
            const fixtures = new FixtureManager(path.join(this.root, TestConfiguration.fixturesDir));
            const mocks = new MockManager();
            this.#registerSampleMocks(mocks);
            const collector = new ResultCollector();
            const runner = new TestRunner({
              fixtures,
              mocks,
              collector,
              defaultRetry: request.retry != null ? request.retry : this.config.retry,
            });

            const selection = await runner.runSuites(found.suites, {
              filter: request.filter,
              retry: request.retry,
            });
            const stats = collector.stats();
            stats.duration_ms = Date.now() - started;
            const reports = new ReportGenerator(path.join(this.root, TestConfiguration.reportsDir));
            const report = reports.generate(collector.all(), stats, {
              branch: TestConfiguration.branch,
              filter: request.filter,
              selection,
              discovered: found.count,
            });

            this.lastStats = stats;
            this.lastMeta = { selection, discovered: found.count, report };
            this.status = { state: "completed", lastRun: new Date().toISOString() };

            return {
              status: "completed",
              total: stats.total,
              passed: stats.passed,
              failed: stats.failed,
              skipped: stats.skipped,
              duration_ms: stats.duration_ms,
              discovered: found.count,
              selected: selection.selected,
              executed: selection.executed,
              skipped_by_filter: selection.skipped_by_filter,
              report: { json: "reports/latest.json", html: "reports/latest.html" },
            };
          }

          getStatus() {
            return this.status;
          }

          getStats() {
            return this.lastStats;
          }

          latestReport() {
            const jsonPath = path.join(this.root, TestConfiguration.reportsDir, "latest.json");
            if (!fs.existsSync(jsonPath)) return { available: false };
            return { available: true, report: JSON.parse(fs.readFileSync(jsonPath, "utf8")) };
          }

          #registerSampleMocks(mocks) {
            const sample = path.join(this.root, TestConfiguration.mocksDir, "sample-api.js");
            if (fs.existsSync(sample)) {
              delete require.cache[require.resolve(sample)];
              const mod = require(sample);
              if (mod && typeof mod.register === "function") mod.register(mocks);
            }
          }
        }

        module.exports = { TestApi, hasOwn, lastItem, sortDesc };
