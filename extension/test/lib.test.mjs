// The extension's own logic: form checks (same as 21app), the copy helpers, and the 21app client.
// Node 24 runs the .ts files directly (type stripping). Run with: npm test
import test from "node:test";
import assert from "node:assert";
import http from "node:http";

import { normalizeOrigin, normalizeEmail, isFreeSubdomain, primaryDomain } from "../src/lib/validate.ts";
import { FORM, STATUS, GUIDE, badgeFor, shortDate, isStatus, currentGuideStep } from "../src/lib/copy.ts";
import { startRequest, lookupProjects, ConnectApiError } from "../src/lib/connect-api.ts";
import { projectScreenUrl } from "../src/lib/links.ts";

test("origin domain: the same normalization as 21app", () => {
  assert.strictEqual(normalizeOrigin("https://WWW.Example-Store.com:8443/shop?a=1"), "www.example-store.com");
  assert.strictEqual(normalizeOrigin("www.example.com"), "www.example.com");
  assert.strictEqual(normalizeOrigin("例子.中国"), "xn--fsqu00a.xn--fiqs8s");
  for (const bad of ["", "localhost", "example", "127.0.0.1", "exa mple.com", "-bad.com"]) {
    assert.strictEqual(normalizeOrigin(bad), null, bad);
  }
  assert.strictEqual(normalizeEmail(" You@Company.COM "), "you@company.com");
  assert.strictEqual(normalizeEmail("nope"), null);
});

test(".netlify.app gets the note, not an error", () => {
  assert.strictEqual(isFreeSubdomain("example-store.netlify.app"), true);
  assert.strictEqual(isFreeSubdomain("www.example-store.com"), false);
  assert.ok(normalizeOrigin("example-store.netlify.app"));
});

test("the form is prefilled with the project's primary domain", () => {
  assert.strictEqual(primaryDomain({ custom_domain: "www.example-store.com", ssl_url: "https://example-store.netlify.app" }), "www.example-store.com");
  assert.strictEqual(primaryDomain({ custom_domain: null, ssl_url: "https://example-store.netlify.app" }), "example-store.netlify.app");
  assert.strictEqual(primaryDomain({}), "");
});

test("copy-en.md A5: buttons, badge, steps, guide", () => {
  assert.strictEqual(FORM.button, "Get started");
  assert.strictEqual(FORM.goodToKnow.length, 4);
  assert.strictEqual(badgeFor("received", "2026-12-07"), "Request received · Dec 7, 2026");
  assert.strictEqual(badgeFor("in_review", "2026-12-08"), "In review · since Dec 8, 2026");
  assert.strictEqual(badgeFor("setup", "2026-12-08"), "ICP filing and setup in progress");
  assert.deepStrictEqual(STATUS.steps.map(([, label]) => label), [
    "Request received", "In review", "We've contacted you", "ICP filing and setup", "Live in mainland China",
  ]);
  assert.strictEqual(GUIDE.heading, "You're set up. Here's what happens next.");
  assert.strictEqual(GUIDE.open, "Open");
  assert.strictEqual(shortDate("2027-01-31"), "Jan 31, 2027");
  assert.strictEqual(isStatus("live"), true);
  assert.strictEqual(isStatus("activated"), false);
  assert.strictEqual(currentGuideStep(false), 0);
});

test("copy rules: no apply/activate as a call to action, no proxy, no prices", () => {
  const all = JSON.stringify({ FORM, STATUS, GUIDE }).toLowerCase();
  for (const banned of ["proxy", "activate", "apply", "hosting", " cdn", "$"]) assert.ok(!all.includes(banned), banned);
});

// ── the 21app client, against a stand-in for app.21cloudbox.com ───────────
const seen = [];
let reply = { code: 201, body: {} };
const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    seen.push({ path: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
    res.writeHead(reply.code, { "content-type": "application/json" });
    res.end(JSON.stringify(reply.body));
  });
});
test.before(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  process.env.CONNECT_API_BASE = `http://127.0.0.1:${server.address().port}`;
  process.env.CONNECT_EXTENSION_KEY = "test-key";
});
test.after(() => server.close());

test("Get started sends what details.md says: origin, email, project ID and name, team ID", async () => {
  reply = { code: 201, body: { ok: true, created: true, application: { public_id: "cno_X", status: "received" } } };
  const out = await startRequest({ originDomain: "www.example-store.com", email: "you@company.com", projectId: "p-1", projectName: "example-store", teamId: "t-1" });
  assert.strictEqual(out.created, true);
  const call = seen.at(-1);
  assert.strictEqual(call.path, "/api/connect/v1/applications");
  assert.strictEqual(call.auth, "Bearer test-key");
  assert.deepStrictEqual(call.body, {
    platform: "netlify", source: "netlify_extension", origin_domain: "www.example-store.com", email: "you@company.com",
    platform_project_id: "p-1", platform_project_name: "example-store", platform_team_id: "t-1",
  });
});

test("21app errors become the form's messages", async () => {
  reply = { code: 400, body: { ok: false, errors: { origin_domain: "Enter a domain like www.example.com." } } };
  await assert.rejects(startRequest({ originDomain: "x", email: "y", projectId: "p", projectName: "", teamId: "t" }),
    (e) => e instanceof ConnectApiError && e.kind === "invalid" && Boolean(e.fieldErrors.origin_domain));
  reply = { code: 429, body: { ok: false } };
  await assert.rejects(startRequest({ originDomain: "x", email: "y", projectId: "p", projectName: "", teamId: "t" }),
    (e) => e.kind === "too_many");
  reply = { code: 503, body: {} };
  await assert.rejects(startRequest({ originDomain: "x", email: "y", projectId: "p", projectName: "", teamId: "t" }),
    (e) => e.kind === "unreachable");
});

test("no key configured: nothing is sent", async () => {
  const saved = process.env.CONNECT_EXTENSION_KEY;
  delete process.env.CONNECT_EXTENSION_KEY;
  const before = seen.length;
  await assert.rejects(lookupProjects("t", ["p"]), (e) => e.kind === "unreachable");
  assert.strictEqual(seen.length, before);
  process.env.CONNECT_EXTENSION_KEY = saved;
});

test("the Configuration tab looks up the team's projects in one call", async () => {
  reply = { code: 200, body: { ok: true, projects: { "p-1": { status: "in_review" } } } };
  const projects = await lookupProjects("t-1", ["p-1", "p-2"]);
  assert.deepStrictEqual(projects, { "p-1": { status: "in_review" } });
  assert.deepStrictEqual(seen.at(-1).body, { team_id: "t-1", project_ids: ["p-1", "p-2"] });
  assert.deepStrictEqual(await lookupProjects("t-1", []), {});
});

test("Open goes to the project's China Optimizer screen in the Netlify app, as an absolute URL", () => {
  // A relative path resolved against the extension's own *.netlify.app origin: "Page not found"
  // (December 8, 2026 private install). The path itself was confirmed there.
  assert.strictEqual(
    projectScreenUrl("yb-china-optimizer-playtest", "crggr55u-21yunbox-china-optimizer"),
    "https://app.netlify.com/projects/yb-china-optimizer-playtest/extensions/crggr55u-21yunbox-china-optimizer",
  );
  assert.strictEqual(projectScreenUrl("a b", "x/y"), "https://app.netlify.com/projects/a%20b/extensions/x%2Fy");
});
