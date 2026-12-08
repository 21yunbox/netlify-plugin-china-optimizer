// 21YunBox China Optimizer — Netlify extension (SDK v2)
// Documentation: https://developers.netlify.com/sdk/
//
// Build event handler (copy-en.md A6): after each production deploy, one item in the deploy
// summary with this project's status. It runs on every project in the team that installed the
// extension (Netlify's rule for extensions), so a project that hasn't started sees how to start
// from its own China Optimizer screen.
//
// It looks the status up with only the project ID and the extension version, shows status only
// (never the contact email: team members can see the deploy summary), never changes files and
// never fails a deploy. The strings and the logic are shared with the npm package (../../src).
import { NetlifyExtension } from "@netlify/sdk";
import contexts from "../../src/contexts.js";
import lookup from "../../src/lookup.js";
import messages from "../../src/messages.js";
import summary from "../../src/summary.js";
import type { SiteConfig } from "./schema/site-config.js";
import type { TeamConfig } from "./schema/team-config.js";

// Sent as `v` with the status lookup. Keep in step with package.json.
export const EXTENSION_VERSION = "1.0.0";

const extension = new NetlifyExtension<SiteConfig, TeamConfig>();

extension.addBuildEventHandler("onSuccess", async ({ utils }) => {
  try {
    const env = process.env;
    if (!contexts.shouldShow(env)) return;
    const offline = summary.isOffline(env);
    const siteId = env["SITE_ID"] || null;
    const result = offline
      ? null
      : await lookup.lookupStatus({
          siteId,
          version: EXTENSION_VERSION,
          apiUrl: env["YB_CHINA_OPTIMIZER_API_URL"] || undefined,
        });
    utils.status.show(
      summary.itemFor({ surface: "extension", offline, lookup: result, siteId, host: summary.hostFromUrl(env["URL"]) }),
    );
  } catch (error) {
    utils.build.failPlugin(messages.PLUGIN_ERROR, { error: error instanceof Error ? error : new Error(String(error)) });
  }
});

export { extension };
