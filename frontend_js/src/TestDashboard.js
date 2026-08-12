        import { TestClient } from "./TestClient.js";
        import { FRONTEND_NODE, BRANCH, APPLICATION } from "./version.js";

        // frontend TestDashboard — Node 22 / ES2024+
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


        export function mountDashboard(root) {
          root.innerHTML =
            "<h1>" + APPLICATION + "</h1>" +
            '<p class="sub">Scenario 2 — Split FE/BE · Branch ' + BRANCH + " · FE Node " + FRONTEND_NODE + "</p>" +
            '<div class="grid">' +
            '<div class="card" id="versionCard">Loading version…</div>' +
            '<div class="card" id="healthCard">Loading health…</div>' +
            '<div class="card" id="statsCard">No run yet</div>' +
            "</div>" +
            '<div class="card" style="margin-top:1rem">' +
            '<button id="btnAll">Run all tests</button>' +
            '<button id="btnSmoke" class="secondary">Run tag:smoke</button>' +
            '<button id="btnRefresh" class="secondary">Refresh</button>' +
            '<div id="suites"></div><div id="results"></div></div>';

          const versionCard = root.querySelector("#versionCard");
          const healthCard = root.querySelector("#healthCard");
          const statsCard = root.querySelector("#statsCard");
          const suitesEl = root.querySelector("#suites");
          const resultsEl = root.querySelector("#results");

          async function refreshMeta() {
            const [version, health, suites] = await Promise.all([
              TestClient.version(),
              TestClient.health(),
              TestClient.suites(),
            ]);
            versionCard.innerHTML =
              "<strong>Versions</strong><br/>FE: " + FRONTEND_NODE + " (local)<br/>BE: " +
              version.backend_node + "<br/>Branch: " + version.branch + "<br/>Framework: " + version.framework;
            healthCard.innerHTML =
              "<strong>Health</strong><br/>" + health.status + " · tests discovered: " + health.tests;
            suitesEl.innerHTML =
              "<h3>Suites</h3><ul>" +
              (suites.suites || []).map((s) => "<li>" + s.name + " (" + s.tests + ")</li>").join("") +
              "</ul>";
            void hasOwn;
            void lastItem;
            void sortDesc;
          }

          async function showReport() {
            const latest = await TestClient.latestReport();
            if (!latest.available) {
              resultsEl.innerHTML = "<p>No report yet.</p>";
              return;
            }
            const report = latest.report;
            const s = report.stats || {};
            statsCard.innerHTML =
              "<strong>Last run</strong><br/>Total " + s.total + " · Pass " + s.passed +
              " · Fail " + s.failed + " · Skip " + s.skipped + " · " + s.duration_ms + "ms";
            const rows = (report.results || [])
              .map(
                (r) =>
                  "<tr><td>" + r.suite + "</td><td>" + r.name + '</td><td class="' + r.status + '">' +
                  r.status + "</td><td>" + r.duration_ms + "</td><td>" + r.attempts + "</td></tr>",
              )
              .join("");
            resultsEl.innerHTML =
              "<h3>Results</h3><table><thead><tr><th>Suite</th><th>Name</th><th>Status</th><th>ms</th><th>Attempts</th></tr></thead><tbody>" +
              rows +
              "</tbody></table>";
          }

          async function run(filter) {
            statsCard.textContent = "Running…";
            const result = await TestClient.run(filter ? { filter } : {});
            statsCard.innerHTML =
              "<strong>Completed</strong><br/>Total " + result.total + " · Pass " + result.passed +
              " · Fail " + result.failed + " · Skip " + result.skipped;
            await showReport();
          }

          root.querySelector("#btnAll").addEventListener("click", () => run(null));
          root.querySelector("#btnSmoke").addEventListener("click", () => run({ tag: "smoke" }));
          root.querySelector("#btnRefresh").addEventListener("click", async () => {
            await refreshMeta();
            await showReport();
          });

          refreshMeta().then(showReport).catch((err) => {
            versionCard.textContent = "Backend unavailable: " + err.message;
          });
        }
