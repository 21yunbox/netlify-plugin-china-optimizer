# 21YunBox China Optimizer for Netlify

Run your existing Netlify site in mainland China, and see where things stand in every deploy summary. Your site stays on Netlify.

**Easiest: start inside Netlify.** Install the [21YunBox China Optimizer extension](https://www.netlify.com/integrations/21yunbox/china-optimizer/), open your project, select **China Optimizer**, then **Get started**. Use this package if you manage Netlify in `netlify.toml`.

![How the 21YunBox Optimizer routes each resource for visitors in mainland China](https://www.21cloudbox.com/assets/website-performance-optimizer-flow.svg)

## What China asks for, and what we do

Mainland China asks two things of a website: permission to operate there, which is an ICP filing, and delivery from inside the country, so it loads reliably. In-country delivery is the step the filing covers, so we handle both.

- **ICP filing:** our compliance team handles it with you.
- **21YunBox Optimizer:** a fully managed service that delivers your Netlify site from inside China. Resources that already load well there stay on their direct path. Only slow, unstable or blocked ones go over our compliant network.

## Get started

Get started in Netlify with the extension, or on the web if you can't install extensions: [https://app.21cloudbox.com/connect/netlify/](https://app.21cloudbox.com/connect/netlify/?utm_source=netlify&utm_medium=partner&utm_campaign=npm-readme)

What to expect: someone from our team gets back to you within 24–48 hours. The ICP filing needs a company in mainland China, either yours or a Chinese distributor or partner you work with, and we run it with that company; budget a few weeks, since the regulator alone can take up to 20 working days once the paperwork is complete. If your site qualifies, you'll see a plan and a quote before any work starts. When the filing and the Optimizer setup are both done, your site works normally in mainland China.

## What this package does

Once you've started, each production deploy summary shows where things stand: Request received, In review, We've contacted you, ICP filing and setup, or Live in mainland China. To look it up, it sends only your Netlify project ID and the package version. It never fails a deploy.

```toml
[[plugins]]
package = "@21yunbox/netlify-plugin-china-optimizer"
```

```bash
npm install -D @21yunbox/netlify-plugin-china-optimizer
```

To show it on other deploy contexts too, set `YB_CHINA_OPTIMIZER_CONTEXTS`, for example `production,deploy-preview`.

PIPL, MLPS and data-export obligations stay with your organization as the site operator. Please confirm them with your legal team.

Using `@21yunbox/netlify-plugin-21yunbox-deploy-to-china-cdn`? This package replaces it. Please remove the old one.

## Reference

| Variable | Default | What it does |
|---|---|---|
| `YB_CHINA_OPTIMIZER_CONTEXTS` | `production` | Deploy contexts that show the status, comma-separated, for example `production,deploy-preview`. |
| `YB_CHINA_OPTIMIZER_OFFLINE` | `false` | Set to `true` to skip the status lookup. The item then only shows the Get started link. |

| Status | What it means |
|---|---|
| Not started | Nothing started for this project yet. Open the item for the Get started link. |
| Request received | We have your request. A person from our team will review it and reply within 24–48 hours. |
| In review | Our compliance team is reviewing your site. |
| We've contacted you | Check your inbox for our email about the ICP filing and the Optimizer setup. |
| ICP filing and setup in progress | We're working through both with your team. |
| Live in mainland China | The Optimizer delivers your site to visitors in mainland China. |
| Closed | This request is closed. Contact us to start again. |

[Contact us](https://www.21cloudbox.com/contact.html) · [Issues](https://github.com/21yunbox/netlify-plugin-china-optimizer/issues) · MIT
