// Which deploy summary item to show, for the npm package (1.1.0) and the extension's build event
// handler (copy-en.md A6). Pure: no network, no environment. lookup.js does the lookup.
//
// Never shows the contact email or any other personal detail: team members can see the deploy
// summary, so it carries status only.
'use strict'

const m = require('./messages')

const KNOWN_STATUSES = ['received', 'in_review', 'contacted', 'setup', 'live', 'closed']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** '2026-12-07' → 'Dec 7, 2026'. Anything else → null. */
function shortDate(ymd) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''))
  if (!match) return null
  const month = MONTHS[Number(match[2]) - 1]
  if (!month) return null
  return `${month} ${Number(match[3])}, ${match[1]}`
}

/** The project's primary domain from Netlify's URL variable, e.g. https://www.example.com → www.example.com */
function hostFromUrl(url) {
  try {
    return new URL(String(url)).hostname || null
  } catch {
    return null
  }
}

/** A6 summary line, by status. withDate: "Request received Dec 7, 2026. …" (the details line drops the date). */
function statusSummary(status, requested, { withDate = true } = {}) {
  if (status === 'received') {
    const date = withDate ? shortDate(requested) : null
    return date ? `Request received ${date}. ${m.SUMMARY.received}` : `Request received. ${m.SUMMARY.received}`
  }
  return m.SUMMARY[status] || m.SUMMARY.unknown
}

/** npm 1.1.0, not started: the extension first, the web form for teams that can't install extensions. */
function webFormUrl({ siteId, host }) {
  const params = new URLSearchParams()
  if (siteId) params.set('project', siteId)
  if (host) params.set('origin', host)
  const qs = params.toString()
  return qs ? `${m.WEB_FORM_URL}?${qs}` : m.WEB_FORM_URL
}

function notStartedText(surface, { siteId, host }) {
  const toGetStarted =
    surface === 'extension'
      ? m.TO_GET_STARTED_EXTENSION
      : `Get started from your Netlify dashboard with the 21YunBox China Optimizer extension: ${m.link(m.EXTENSION_URL)}${m.BR}` +
        `Can't install extensions on your team? Get started on the web:${m.BR}${m.link(webFormUrl({ siteId, host }))}`
  return [m.OVERLAY, toGetStarted, m.GOOD_TO_KNOW].join('\n\n')
}

function startedText({ status, requested, host }) {
  const date = shortDate(requested)
  const site = host || 'this site'
  const first = date ? `Request for ${site}, received ${date}.` : `Request for ${site}.`
  const lines = KNOWN_STATUSES.includes(status) ? `${first}${m.BR}Status: ${statusSummary(status, requested, { withDate: false })}` : first
  return [
    lines,
    `Updates go to the contact email on file. Follow progress:${m.BR}${m.link(m.FOLLOW_URL)} (sign in with that email)`,
    `Not you, or need to change something? ${m.link(m.CONTACT_URL)}`,
  ].join('\n\n')
}

/**
 * @param {object} o
 * @param {'npm'|'extension'} o.surface
 * @param {boolean} [o.offline]       YB_CHINA_OPTIMIZER_OFFLINE
 * @param {{ok: boolean, data?: any, error?: string}|null} [o.lookup]  lookup.js result
 * @param {string|null} [o.siteId]
 * @param {string|null} [o.host]      primary domain (from URL)
 * @returns {{title: string, summary: string, text?: string}}
 */
function itemFor({ surface, offline = false, lookup = null, siteId = null, host = null }) {
  const title = m.TITLE
  if (offline) {
    return { title, summary: m.SUMMARY.offline, text: notStartedText(surface, { siteId, host }) }
  }
  if (!lookup || !lookup.ok || !lookup.data || typeof lookup.data.status !== 'string') {
    return { title, summary: m.SUMMARY.lookupFailed }
  }
  const { status, requested } = lookup.data
  if (status === 'none') {
    return {
      title,
      summary: surface === 'extension' ? m.SUMMARY.notStartedExtension : m.SUMMARY.notStartedNpm,
      text: notStartedText(surface, { siteId, host }),
    }
  }
  return {
    title,
    summary: KNOWN_STATUSES.includes(status) ? statusSummary(status, requested) : m.SUMMARY.unknown,
    text: startedText({ status, requested, host }),
  }
}

/** YB_CHINA_OPTIMIZER_OFFLINE=true skips the lookup. */
function isOffline(env = process.env) {
  return /^(1|true|yes)$/i.test(String(env.YB_CHINA_OPTIMIZER_OFFLINE || '').trim())
}

module.exports = { KNOWN_STATUSES, shortDate, hostFromUrl, statusSummary, webFormUrl, itemFor, isOffline }
