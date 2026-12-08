// Preview the extension's screens without Netlify: node preview/server.mjs, then open
// http://localhost:8890/ (after npm run build).
//
// It serves the real built UI (.ntli/site/static/ui), plays the Netlify host (the
// NF::EUI_HOST::INITIALIZE handshake, same origin, which the SDK accepts), and answers the
// extension's tRPC calls with sample data, one scenario per link. Nothing here ships: the
// extension build only bundles src/. Real screenshots for details.md still come from a private
// install in Netlify.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const uiDir = path.resolve(here, "../.ntli/site/static/ui");
const PORT = Number(process.env.PORT || 8890);

const received = {
  public_id: "cno_7K2QX9MBV4TQ3H8D", status: "received", status_label: "Request received",
  since: "2026-12-07", requested: "2026-12-07", origin_domain: "www.example-store.com", contact_email: "you@company.com",
};
const site = { id: "site-1", name: "example-store", domain: "www.example-store.com" };
const projects = [
  { id: "site-1", name: "example-store", domain: "www.example-store.com", request: null },
  { id: "site-2", name: "example-blog", domain: "blog.example-store.com", request: null },
];

// scenario → [surface, responses by procedure]
const SCENARIOS = {
  "project-form": ["site", { "project.get": { site, request: null }, "project.submit": { created: true, request: received } }],
  "project-netlify-app": ["site", { "project.get": { site: { ...site, domain: "example-store.netlify.app" }, request: null } }],
  "project-submit-fails": ["site", { "project.get": { site, request: null }, "project.submit": { error: "We couldn't send your request. Please try again in a minute. Nothing was submitted." } }],
  "project-received": ["site", { "project.get": { site, request: received } }],
  "project-in-review": ["site", { "project.get": { site, request: { ...received, status: "in_review", status_label: "In review", since: "2026-12-08" } } }],
  "project-other-team": ["site", { "project.get": { site, request: { ...received, status: "contacted", status_label: "We've contacted you", since: "2026-12-09", contact_email: undefined } } }],
  "project-closed": ["site", { "project.get": { site, request: { ...received, status: "closed", status_label: "Closed", since: "2026-12-10" } } }],
  "guide-new": ["team", { "team.projects": { projects, statusesAvailable: true } }],
  "guide-started": ["team", { "team.projects": { projects: [{ ...projects[0], request: received }, projects[1]], statusesAvailable: true } }],
  "guide-empty": ["team", { "team.projects": { projects: [], statusesAvailable: true } }],
};

let current = "project-form";

const SURFACE = { site: "extension-top-level-site-configuration", team: "extension-team-configuration" };

function hostPage(name) {
  const [surface] = SCENARIOS[name];
  const init = {
    type: "NF::EUI_HOST::INITIALIZE",
    data: {
      context: {
        auth: { netlifyToken: null, providerToken: null, providerTokens: [] },
        user: { id: "user-1" },
        visualEditor: { webhookBaseURL: null, projectId: null, notifyVisualEditor: null },
        configurationId: null, dataLayerId: null, projectId: null,
        siteId: surface === "site" ? "site-1" : null, teamId: "team-1", accountId: "team-1",
        theme: "light", deployId: null,
      },
      extension: { id: "ext-1", name: "21YunBox China Optimizer", slug: "21yunbox-china-optimizer" },
      surface: { name: SURFACE[surface] },
    },
  };
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Preview · ${name}</title>
<style>body{margin:0;background:#f6f7f8;font:14px system-ui}header{padding:8px 12px;background:#fff8db;border-bottom:1px solid #e6cf7a}
iframe{display:block;width:100%;max-width:900px;margin:16px auto;border:0;background:transparent;min-height:900px}</style>
<header>Local preview, not Netlify · scenario <b>${name}</b> · <a href="/">all scenarios</a></header>
<iframe id="ui" src="/ui/index.html"></iframe>
<script>
const frame = document.getElementById("ui");
window.addEventListener("message", (e) => {
  if (e.source !== frame.contentWindow) return;
  if (e.data && e.data.type === "NF::EUI_SURFACE::INITIALIZE") frame.contentWindow.postMessage(${JSON.stringify(init)}, location.origin);
  if (e.data && e.data.type === "NF::EUI_SURFACE::REQUEST_DIMENSIONS" && e.data.data) frame.style.height = (e.data.data.height + 40) + "px";
});
</script>`;
}

function index() {
  const links = Object.keys(SCENARIOS).map((n) => `<li><a href="/preview/${n}">${n}</a></li>`).join("");
  return `<!doctype html><meta charset="utf-8"><title>Extension preview</title><body style="font:15px system-ui;margin:24px">
<h1>21YunBox China Optimizer: extension screens (local preview)</h1><ul>${links}</ul>`;
}

function trpc(req, res, url) {
  const [, responses] = SCENARIOS[current];
  const names = url.pathname.replace(/^\/api\/trpc\//, "").split(",");
  const out = names.map((n) => {
    const r = responses[n];
    if (r && r.error) return { error: { message: r.error, code: -32603, data: { code: "INTERNAL_SERVER_ERROR", httpStatus: 500, path: n } } };
    return { result: { data: r ?? null } };
  });
  const status = out.some((o) => o.error) ? 500 : 200;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(out));
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === "/") return res.end(index());
    const m = /^\/preview\/([\w-]+)$/.exec(url.pathname);
    if (m && SCENARIOS[m[1]]) {
      current = m[1];
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(hostPage(m[1]));
    }
    if (url.pathname.startsWith("/api/trpc/")) {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => trpc(req, res, url));
      return;
    }
    if (url.pathname.startsWith("/ui/")) {
      const file = path.join(uiDir, path.normalize(url.pathname.slice(4)).replace(/^(\.\.[/\\])+/, ""));
      if (file.startsWith(uiDir) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
        return fs.createReadStream(file).pipe(res);
      }
    }
    res.writeHead(404);
    res.end("not found");
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Extension preview: http://localhost:${PORT}/`));
