// Deploy summary copy for 21YunBox China Optimizer.
//
// Source of truth: 21cloudbox-astro research/drafts/netlify-plugin-relaunch/copy-en.md
// (B1a for 1.0.0). Change the copy there first, then here.
//
// Netlify renders the details as Markdown (checked in the December 8, 2026 playtest): a bare URL
// stays plain text, and a single line break joins the two lines. So the words are the copy's and
// only the formatting is Markdown: a link goes in <…> (it reads the same, and it's clickable), a
// line break inside a paragraph is a hard break (two spaces before the newline, invisible in the
// plain-text output of a local `netlify build`), and a blank line separates paragraphs.
'use strict'

const TITLE = '21YunBox China Optimizer'

const GET_STARTED_URL =
  'https://www.21cloudbox.com/get-started?utm_source=netlify&utm_medium=partner&utm_campaign=deploy-summary'

/** A clickable link in Netlify's deploy summary that reads as the bare URL. */
const link = (url) => `<${url}>`
/** A line break inside a paragraph (Markdown hard break). */
const BR = '  \n'

const OVERLAY =
  '21YunBox China Optimizer helps you run this site in mainland China without leaving Netlify. ' +
  'Whatever makes a site fast in mainland China happens inside the country, and serving from inside ' +
  'the country is what needs the ICP filing. We handle the filing, and the 21YunBox Optimizer, an ' +
  'overlay on your existing site, keeps what already loads well on its direct path and delivers only ' +
  'the slow, unstable or blocked resources over our compliant network.'

const GOOD_TO_KNOW =
  'Good to know: a person from our team replies within 24 hours. The ICP filing needs a legal entity ' +
  "in mainland China and takes weeks, not days. If this site qualifies, you'll get a plan and a quote " +
  'before anything starts.'

// Shown when our own code fails. The deploy itself already succeeded (onSuccess).
const PLUGIN_ERROR = "21YunBox China Optimizer couldn't add its item to this deploy summary. Your deploy isn't affected."

/** The one item 1.0.0 shows on every deploy in an allowed context (copy-en.md B1a). */
function getStartedItem() {
  return {
    title: TITLE,
    summary: 'Run this site in mainland China with 21YunBox China Optimizer.',
    text: [OVERLAY, `Get started:${BR}${link(GET_STARTED_URL)}`, GOOD_TO_KNOW].join('\n\n'),
  }
}

module.exports = { TITLE, GET_STARTED_URL, OVERLAY, GOOD_TO_KNOW, PLUGIN_ERROR, link, BR, getStartedItem }
