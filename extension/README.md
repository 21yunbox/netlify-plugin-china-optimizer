# 21YunBox China Optimizer: Netlify extension

Netlify SDK v2 extension. Spec: 21cloudbox-astro `research/drafts/netlify-plugin-relaunch/spec-zh.md` §2;
copy: `copy-en.md` A1 (listing), A4 (`details.md`), A5 (screens), A6 (deploy summary).

| Where in Netlify | Surface | Code |
|---|---|---|
| Extension details page, before installing | `details.md` | A4 |
| Configuration tab, right after installing: Get started guide and the team's projects | `extension-team-configuration` | `src/ui/surfaces/GetStartedGuide.tsx` (A5.0, A5.3) |
| Each project's top-level **China Optimizer** item: the form, then the status | `extension-top-level-site-configuration` | `src/ui/surfaces/ProjectScreen.tsx` (A5.1, A5.2) |
| Deploy summary after each production deploy | build event handler `onSuccess` | `src/index.ts`, shared with the npm package (`../src`) |

The screens call this extension's own backend (`src/server/router.ts`, Netlify Functions), which
calls 21app with the extension key:

- `POST https://app.21cloudbox.com/api/connect/v1/applications`: Get started
- `POST https://app.21cloudbox.com/api/connect/v1/netlify/projects`: statuses for the screens

The build event handler only calls the public status lookup (project ID and extension version).

## Environment variables (on the extension's own Netlify project, never on a customer's site)

| Variable | Value |
|---|---|
| `CONNECT_EXTENSION_KEY` | One of 21app's `CONNECT_EXTENSION_KEYS` (`openssl rand -hex 32`, same value in both places) |
| `CONNECT_API_BASE` | Optional. Defaults to `https://app.21cloudbox.com` |

Customers' builds may set `YB_CHINA_OPTIMIZER_CONTEXTS` and `YB_CHINA_OPTIMIZER_OFFLINE` (read only).
A project that doesn't want the deploy summary item can set `YB_CHINA_OPTIMIZER_CONTEXTS` to a
context it never uses (for example `none`).

## Develop

```bash
npm install
npm test          # lib tests (Node 24 runs the .ts files directly)
npm run typecheck
npm run build     # netlify-extension build → .ntli/
node preview/server.mjs   # every screen with sample data at http://localhost:8890/ (not Netlify)
```

`npm run dev` / `dev:open` run the extension inside the Netlify app (needs a Netlify login).

## Publish (Team Owner of 21YunBox's Netlify team)

Order from spec §11, steps 10–12:

1. Create a Netlify project from this repo with **base directory `extension`** (branch `next`
   until it's merged). Project protection must stay off (Netlify's rule for extension projects).
2. Set `CONNECT_EXTENSION_KEY` (and the same key in 21app's `CONNECT_EXTENSION_KEYS`).
3. Publish as **private**, install it on a test team, and check:
   - permission scopes: **Projects (read) only**, no environment variables, no users (A1)
   - the Configuration tab opens on the Get started guide right after installing
   - **Open** in the project list goes to that project's China Optimizer screen
     (`projectScreenUrl` in `src/lib/links.ts`: `https://app.netlify.com/projects/<name>/extensions/<slug>`,
     confirmed on the December 8, 2026 private install; it must stay absolute, see the comment there)
   - the form, the confirmation email, the status after a 21app admin change, and the deploy summary
   - the two screenshots `details.md` uses live in `assets/` (Netlify's documented place; the SDK
     build copies it to `ui/assets/`): real Netlify screens from the December 8, 2026 private install,
     with no contact email in them. Retake them if the screens change.
4. Switch to **public unlisted** (done December 8, 2026; the Team Owner accepted Netlify's Developer Agreement).
   From then on anyone with the link can install it, without Netlify's review.
   Public can't go back to private, and can't be deleted.
5. Put the address Netlify gives into 21app's `CONNECT_NETLIFY_EXTENSION_URL` and into
   `../src/messages.js` (`EXTENSION_URL`) before npm 1.1.0: https://app.netlify.com/extensions/crggr55u-21yunbox-china-optimizer
6. Directory listing: Netlify's docs ask partner extensions to contact the technology partner program
   (https://www.netlify.com/partners/technology/) instead of using **Submit for listing** in the UI.
   They set the logo (self-published extensions have no logo field) and can give a clean slug.
   The logo files are in `../brand/` (non-transparent PNG, 640 and 1280 px). Listed can't go back to unlisted.

The repository moved to `21yunbox/netlify-plugin-china-optimizer` on December 8, 2026. The Netlify
GitHub App is installed on the 21yunbox account for this repository only, and the Netlify project
picked up the move on the next push (no relinking needed: Netlify's "Link to a different repository"
can't list another personal account's repositories for a collaborator anyway).
