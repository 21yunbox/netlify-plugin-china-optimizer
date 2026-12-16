// Deploy summary copy for 21YunBox China Optimizer.
//
// Source of truth: 21cloudbox-astro research/drafts/netlify-plugin-relaunch/copy-en.md
// (B1a for 1.0.0, A6 and B1b for 1.1.0 and the extension). Change the copy there first, then here.
//
// Netlify renders the details as Markdown (checked in the December 8, 2026 playtest): a bare URL
// stays plain text, and a single line break joins the two lines. So the words are the copy's and
// only the formatting is Markdown: a link goes in <…> (it reads the same, and it's clickable), a
// line break inside a paragraph is a hard break (two spaces before the newline, invisible in the
// plain-text output of a local `netlify build`), and a blank line separates paragraphs.
//
// The extension's build event handler uses the same strings (extension/src/index.ts imports
// src/summary.js), so the deploy summary reads the same from the npm package and the extension.
'use strict'

const TITLE = '21YunBox China Optimizer'

const GET_STARTED_URL =
  'https://www.21cloudbox.com/get-started?utm_source=netlify&utm_medium=partner&utm_campaign=deploy-summary'

/** A clickable link in Netlify's deploy summary that reads as the bare URL. */
const link = (url) => `<${url}>`
/** A line break inside a paragraph (Markdown hard break). */
const BR = '  \n'

// The extension in the Netlify dashboard: public (unlisted) since December 8, 2026. The crggr55u-
// prefix is the slug Netlify gave the self-published extension and can't change; a partner listing
// with a clean slug would mean updating this.
const EXTENSION_URL = 'https://app.netlify.com/extensions/crggr55u-21yunbox-china-optimizer'

const WEB_FORM_URL = 'https://app.21cloudbox.com/connect/netlify/'
const FOLLOW_URL = 'https://app.21cloudbox.com/connect/'
const CONTACT_URL = 'https://www.21cloudbox.com/contact.html'

const OVERLAY =
  '21YunBox China Optimizer is a fully managed service that gets this site working in mainland China ' +
  'while it stays on Netlify. Whatever makes a site fast in mainland China happens inside the country, ' +
  'and serving from inside the country is what needs the ICP filing. We run the filing with your ' +
  'company or partner there, and the Optimizer keeps what already loads well on its direct path and ' +
  'delivers only the slow, unstable or blocked resources over our compliant network.'

const GOOD_TO_KNOW =
  'Good to know: a person from our team replies within 24–48 hours. The ICP filing needs a company in ' +
  'mainland China (yours, or a Chinese distributor or partner you work with) and takes weeks, not days. ' +
  "If this site qualifies, you'll get a plan and a quote before anything starts."

// Shown when our own code fails. The deploy itself already succeeded (onSuccess).
const PLUGIN_ERROR = "21YunBox China Optimizer couldn't add its item to this deploy summary. Your deploy isn't affected."

// A6: summary line by status. received carries the date: "Request received Dec 7, 2026. …"
const SUMMARY = {
  notStartedExtension: 'Run this site in mainland China: open China Optimizer in this project and select Get started.',
  notStartedNpm:
    'Run this site in mainland China: install 21YunBox China Optimizer in your Netlify dashboard and select Get started.',
  received: 'Our compliance team will review this site and contact you.',
  in_review: 'Our compliance team is reviewing this site.',
  contacted: "We've contacted you about the ICP filing and the Optimizer setup. Check your inbox.",
  setup: 'ICP filing and Optimizer setup in progress with your team.',
  live: 'The 21YunBox Optimizer delivers this site in mainland China.',
  closed: 'Closed. To start again, contact us.',
  lookupFailed: "Couldn't check the status this time. Your deploy isn't affected.",
  offline: 'Status check turned off (YB_CHINA_OPTIMIZER_OFFLINE).',
  // Not in copy-en.md: a status this version doesn't know yet (statuses can be added without
  // making people upgrade). Reuses the approved line from the A6 details.
  unknown: 'Updates go to the contact email on file.',
}

// A6: what the extension says when this project hasn't started (the extension is installed)
const TO_GET_STARTED_EXTENSION =
  'To get started (origin domain and email, about a minute): open this project in Netlify, select ' +
  'China Optimizer, then Get started.'

/** The one item 1.0.0 shows on every deploy in an allowed context (copy-en.md B1a). */
function getStartedItem() {
  return {
    title: TITLE,
    summary: 'Run this site in mainland China with 21YunBox China Optimizer.',
    text: [OVERLAY, `Get started:${BR}${link(GET_STARTED_URL)}`, GOOD_TO_KNOW].join('\n\n'),
  }
}

module.exports = {
  TITLE,
  GET_STARTED_URL,
  EXTENSION_URL,
  WEB_FORM_URL,
  FOLLOW_URL,
  CONTACT_URL,
  OVERLAY,
  GOOD_TO_KNOW,
  PLUGIN_ERROR,
  SUMMARY,
  TO_GET_STARTED_EXTENSION,
  link,
  BR,
  getStartedItem,
}
