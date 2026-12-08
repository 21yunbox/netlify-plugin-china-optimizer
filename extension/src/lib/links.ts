// Links from the extension's screens into the Netlify app.

/** The Netlify app, where the project screens live. */
export const NETLIFY_APP_ORIGIN = "https://app.netlify.com";

/**
 * A project's China Optimizer screen in the Netlify app (Extensions → 21YunBox China Optimizer in
 * the project's sidebar). Netlify doesn't document the path; the December 8, 2026 private install
 * confirmed `/projects/<name>/extensions/<slug>`, with the slug's random prefix (sdk.extension.slug).
 *
 * It has to be absolute: this screen runs in a sandboxed iframe on the extension's own
 * *.netlify.app origin, so a relative path opened "Page not found" there. The SDK's Link treats an
 * app.netlify.com URL as internal and opens it in a new window (the iframe can't navigate the app).
 */
export function projectScreenUrl(projectName: string, extensionSlug: string): string {
  return `${NETLIFY_APP_ORIGIN}/projects/${encodeURIComponent(projectName)}/extensions/${encodeURIComponent(extensionSlug)}`;
}
