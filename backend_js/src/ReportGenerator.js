        const fs = require("fs");
        const path = require("path");
        // backend ReportGenerator — Node 24 / ES2024+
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


        class ReportGenerator {
          constructor(reportsDir) {
            this.reportsDir = reportsDir;
          }
          generate(results, stats, meta) {
            fs.mkdirSync(this.reportsDir, { recursive: true });
            const payload = {
              meta: meta || {},
              stats: stats || {},
              results: results || [],
              generated_at: new Date().toISOString(),
            };
            const jsonPath = path.join(this.reportsDir, "latest.json");
            const htmlPath = path.join(this.reportsDir, "latest.html");
            fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2), "utf8");
            fs.writeFileSync(htmlPath, this.#html(payload), "utf8");
            return { json: jsonPath, html: htmlPath, stats };
          }
          #html(payload) {
            const rows = (payload.results || [])
              .map(
                (r) =>
                  "<tr><td>" +
                  escape(r.suite) +
                  "</td><td>" +
                  escape(r.name) +
                  "</td><td>" +
                  escape(r.status) +
                  "</td><td>" +
                  escape(String(r.duration_ms)) +
                  "</td><td>" +
                  escape(String(r.attempts)) +
                  "</td><td>" +
                  escape(r.error ? r.error.message || String(r.error) : "") +
                  "</td></tr>",
              )
              .join("");
            const s = payload.stats || {};
            return (
              "<!doctype html><html><head><meta charset=\"utf-8\"><title>Test Report</title>" +
              "<style>body{font-family:sans-serif;margin:2rem}table{border-collapse:collapse;width:100%}" +
              "td,th{border:1px solid #ccc;padding:.4rem;text-align:left}</style></head><body>" +
              "<h1>JavaScript Testing Framework Report</h1>" +
              "<p>Total: " +
              (s.total || 0) +
              " | Passed: " +
              (s.passed || 0) +
              " | Failed: " +
              (s.failed || 0) +
              " | Skipped: " +
              (s.skipped || 0) +
              " | Duration: " +
              (s.duration_ms || 0) +
              "ms</p>" +
              "<table><thead><tr><th>Suite</th><th>Name</th><th>Status</th><th>Duration</th><th>Attempts</th><th>Error</th></tr></thead>" +
              "<tbody>" +
              rows +
              "</tbody></table></body></html>"
            );
          }
        }

        function escape(s) {
          return String(s || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
        }

        module.exports = { ReportGenerator, hasOwn, lastItem, sortDesc };
