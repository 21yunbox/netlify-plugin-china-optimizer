# Developing

Internal notes for 21YunBox. Not shipped to npm (see `files` in `package.json`).

## Layout

| Path | What |
|---|---|
| `index.js` | The build plugin (`onSuccess` only) |
| `src/messages.js` | Every string the deploy summary shows. Source of truth: `copy-en.md` B1a, A6, B1b in 21cloudbox-astro `research/drafts/netlify-plugin-relaunch/`. Change the copy there first. |
| `src/summary.js` | Which item to show for which status. Shared with the extension's build event handler. |
| `src/lookup.js` | The status lookup (3-second timeout, never throws) |
| `extension/` | The Netlify extension (SDK v2). Its own `package.json`, deployed as its own Netlify project. See `extension/README.md`. |

## Branches

- `main` is **1.0.0** (tag `v1.0.0`): no lookup, links to /get-started. Publish this one now.
- `next` is **1.1.0** plus the extension. Both conditions for publishing 1.1.0 are met (December 8,
  2026): the extension is public (unlisted) at https://app.netlify.com/extensions/crggr55u-21yunbox-china-optimizer
  (already in `EXTENSION_URL`) and 21app's `/api/connect/v1/netlify/status` is live.

## Test

```bash
npm test
```

## See the deploy summary item locally

`@netlify/build` (the engine `netlify build` runs) prints each plugin's item under **Summary**.

```bash
mkdir /tmp/site && cd /tmp/site && mkdir public && echo hi > public/index.html
printf '[build]\npublish = "public"\ncommand = "echo built"\n\n[[plugins]]\npackage = "@21yunbox/netlify-plugin-china-optimizer"\n' > netlify.toml
npm init -y && npm i -D @netlify/build@37 /path/to/netlify-plugin-china-optimizer
SITE_ID=<a project id> URL=https://www.example.com npx netlify-build --offline --context production
```

`YB_CHINA_OPTIMIZER_API_URL` points the lookup at a local or staging 21app instead of
`https://app.21cloudbox.com/api/connect/v1/netlify/status`. It's for testing only and not in the README.

## Publish (account owner)

```bash
npm publish --otp=<code>
```

`publishConfig.access` is `public`, so the scoped package is published publicly.
