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

## Publish

1. Bump `version` in `package.json` and push the commit to `next`. That push also rebuilds the Netlify
   extension, which goes live for everyone who installed it.
2. Get the owner's OK on what changed, then push the tag: `git tag v1.2.3 && git push origin v1.2.3`.

The tag runs `.github/workflows/publish.yml`: it checks that the tag matches `package.json` and that the
commit is on `main` or `next`, runs the tests, and publishes. npm trusts this repository and that file name
(npm trusted publishing, set up with `npm trust github`), so there's no npm token and no two-factor step.
Anyone who can push a tag here can publish, so keep write access tight.
