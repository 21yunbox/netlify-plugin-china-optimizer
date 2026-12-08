# 21YunBox China Optimizer for Netlify

Run your existing Netlify site in mainland China. Your site stays on Netlify.

![How the 21YunBox Optimizer routes each resource for visitors in mainland China](https://www.21cloudbox.com/assets/website-performance-optimizer-flow.svg)

## What China asks for, and what we do

Mainland China asks two things of a website: permission to operate there, which is an ICP filing, and delivery from inside the country, so it loads reliably. In-country delivery is the step the filing covers, so we handle both.

- **ICP filing:** our compliance team handles it with you.
- **21YunBox Optimizer:** an overlay on your Netlify site. Resources that already load well in China stay on their direct path. Only slow, unstable or blocked ones go over our compliant network.

## Get started

https://www.21cloudbox.com/get-started?utm_source=netlify&utm_medium=partner&utm_campaign=npm-readme

What to expect: someone from our team gets back to you within 24 hours. The ICP filing needs a legal entity in mainland China, and we handle it with you; budget a few weeks, since the regulator alone can take up to 20 working days once the paperwork is complete. If your site qualifies, you'll see a plan and a quote before any work starts. When the filing and the Optimizer setup are both done, your site works normally in mainland China.

## What this package does

It adds one item to each production deploy summary, with the same Get started link. It sends nothing to 21YunBox and never fails a deploy.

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

[Contact us](https://www.21cloudbox.com/contact.html) · [Issues](https://github.com/21yunbox/netlify-plugin-china-optimizer/issues) · MIT
