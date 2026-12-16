// copy-en.md A6: the deploy summary item for every status, from the npm package and the extension.
'use strict'

const test = require('node:test')
const assert = require('node:assert')
const s = require('../src/summary')
const m = require('../src/messages')

const SITE = '9a1b2c3d-5e6f-4a7b-8c9d-0e1f2a3b4c5d'
const HOST = 'www.example-store.com'
const ok = (data) => ({ ok: true, data })

test('dates read like the copy: Dec 7, 2026', () => {
  assert.strictEqual(s.shortDate('2026-12-07'), 'Dec 7, 2026')
  assert.strictEqual(s.shortDate('2027-01-31'), 'Jan 31, 2027')
  assert.strictEqual(s.shortDate('nope'), null)
  assert.strictEqual(s.shortDate('2026-13-01'), null)
})

test('host comes from Netlify URL', () => {
  assert.strictEqual(s.hostFromUrl('https://www.example-store.com'), HOST)
  assert.strictEqual(s.hostFromUrl(undefined), null)
})

test('A6 summary lines, word for word', () => {
  const summaryOf = (status) => s.itemFor({ surface: 'npm', lookup: ok({ status, since: '2026-12-08', requested: '2026-12-07' }), siteId: SITE, host: HOST }).summary
  assert.strictEqual(summaryOf('received'), 'Request received Dec 7, 2026. Our compliance team will review this site and contact you.')
  assert.strictEqual(summaryOf('in_review'), 'Our compliance team is reviewing this site.')
  assert.strictEqual(summaryOf('contacted'), "We've contacted you about the ICP filing and the Optimizer setup. Check your inbox.")
  assert.strictEqual(summaryOf('setup'), 'ICP filing and Optimizer setup in progress with your team.')
  assert.strictEqual(summaryOf('live'), 'The 21YunBox Optimizer delivers this site in mainland China.')
  assert.strictEqual(summaryOf('closed'), 'Closed. To start again, contact us.')
})

test('not started, extension installed (A6)', () => {
  const item = s.itemFor({ surface: 'extension', lookup: ok({ status: 'none' }), siteId: SITE, host: HOST })
  assert.strictEqual(item.title, '21YunBox China Optimizer')
  assert.strictEqual(item.summary, 'Run this site in mainland China: open China Optimizer in this project and select Get started.')
  assert.strictEqual(item.text, [
    m.OVERLAY,
    'To get started (origin domain and email, about a minute): open this project in Netlify, select China Optimizer, then Get started.',
    "Good to know: a person from our team replies within 24–48 hours. The ICP filing needs a company in mainland China (yours, or a Chinese distributor or partner you work with) and takes weeks, not days. If this site qualifies, you'll get a plan and a quote before anything starts.",
  ].join('\n\n'))
  assert.doesNotMatch(item.text, /https?:\/\//, 'the extension gives no external link for this')
})

test('not started, npm 1.1.0: the extension first, the web form as the fallback (A6)', () => {
  const item = s.itemFor({ surface: 'npm', lookup: ok({ status: 'none' }), siteId: SITE, host: HOST })
  assert.strictEqual(item.summary, 'Run this site in mainland China: install 21YunBox China Optimizer in your Netlify dashboard and select Get started.')
  assert.ok(item.text.includes(
    'Get started from your Netlify dashboard with the 21YunBox China Optimizer extension: <https://app.netlify.com/extensions/crggr55u-21yunbox-china-optimizer>  \n' +
    "Can't install extensions on your team? Get started on the web:  \n" +
    `<https://app.21cloudbox.com/connect/netlify/?project=${SITE}&origin=www.example-store.com>`,
  ))
  assert.ok(item.text.startsWith(m.OVERLAY))
  assert.ok(item.text.endsWith(m.GOOD_TO_KNOW))
})

test('after getting started: status only, never the email (A6 details)', () => {
  const item = s.itemFor({ surface: 'npm', lookup: ok({ status: 'received', since: '2026-12-07', requested: '2026-12-07' }), siteId: SITE, host: HOST })
  assert.strictEqual(item.text, [
    'Request for www.example-store.com, received Dec 7, 2026.  \nStatus: Request received. Our compliance team will review this site and contact you.',
    'Updates go to the contact email on file. Follow progress:  \n<https://app.21cloudbox.com/connect/> (sign in with that email)',
    'Not you, or need to change something? <https://www.21cloudbox.com/contact.html>',
  ].join('\n\n'))
  assert.doesNotMatch(item.text + item.summary, /@/)

  const later = s.itemFor({ surface: 'extension', lookup: ok({ status: 'contacted', since: '2026-12-09', requested: '2026-12-07' }), siteId: SITE, host: HOST })
  assert.ok(later.text.startsWith('Request for www.example-store.com, received Dec 7, 2026.  \nStatus: We\'ve contacted you about the ICP filing'))
})

test('lookup failed or timed out (A6)', () => {
  for (const lookup of [{ ok: false, error: 'timeout' }, null, ok({}), ok({ status: 42 })]) {
    const item = s.itemFor({ surface: 'npm', lookup, siteId: SITE, host: HOST })
    assert.deepStrictEqual(item, { title: '21YunBox China Optimizer', summary: "Couldn't check the status this time. Your deploy isn't affected." })
  }
})

test('YB_CHINA_OPTIMIZER_OFFLINE: no lookup, only the Get started links (A6, B1b)', () => {
  const item = s.itemFor({ surface: 'npm', offline: true, siteId: SITE, host: HOST })
  assert.strictEqual(item.summary, 'Status check turned off (YB_CHINA_OPTIMIZER_OFFLINE).')
  assert.ok(item.text.includes('https://app.21cloudbox.com/connect/netlify/?project='))
  assert.strictEqual(s.isOffline({ YB_CHINA_OPTIMIZER_OFFLINE: 'true' }), true)
  assert.strictEqual(s.isOffline({ YB_CHINA_OPTIMIZER_OFFLINE: 'TRUE' }), true)
  assert.strictEqual(s.isOffline({ YB_CHINA_OPTIMIZER_OFFLINE: 'false' }), false)
  assert.strictEqual(s.isOffline({}), false)
})

test('a status this version does not know yet: a generic line, no upgrade needed', () => {
  const item = s.itemFor({ surface: 'npm', lookup: ok({ status: 'paused', since: '2027-03-01', requested: '2026-12-07' }), siteId: SITE, host: HOST })
  assert.strictEqual(item.summary, 'Updates go to the contact email on file.')
  assert.ok(item.text.startsWith('Request for www.example-store.com, received Dec 7, 2026.\n\nUpdates go to'))
})

test('no URL variable: "this site"; no SITE_ID: the web form link without a project', () => {
  const item = s.itemFor({ surface: 'npm', lookup: ok({ status: 'in_review', requested: '2026-12-07' }) })
  assert.ok(item.text.startsWith('Request for this site, received Dec 7, 2026.'))
  assert.strictEqual(s.webFormUrl({}), 'https://app.21cloudbox.com/connect/netlify/')
})

test('copy rules: no proxy or overlay, no "legal entity", no apply/activate, no prices in anything we show', () => {
  const all = [
    s.itemFor({ surface: 'npm', lookup: ok({ status: 'none' }), siteId: SITE, host: HOST }),
    s.itemFor({ surface: 'extension', lookup: ok({ status: 'none' }), siteId: SITE, host: HOST }),
    ...s.KNOWN_STATUSES.map((status) => s.itemFor({ surface: 'npm', lookup: ok({ status, requested: '2026-12-07' }), siteId: SITE, host: HOST })),
    m.getStartedItem(),
  ].map((i) => `${i.summary}\n${i.text || ''}`).join('\n').toLowerCase()
  for (const banned of ['proxy', 'overlay', 'in front of', 'legal entity', 'activate', 'apply', 'hosting', ' cdn', '$']) assert.ok(!all.includes(banned), banned)
})

test('Markdown shape (Netlify renders the details as Markdown): URLs are <…> links, in-paragraph breaks are hard breaks', () => {
  const lookups = [
    ok({ status: 'none' }),
    ...['received', 'in_review', 'contacted', 'setup', 'live', 'closed', 'brand_new_status'].map((status) =>
      ok({ status, since: '2026-12-08', requested: '2026-12-07' })),
    { ok: false, error: 'timeout' },
  ]
  const items = []
  for (const surface of ['npm', 'extension']) {
    for (const lookup of lookups) items.push(s.itemFor({ surface, lookup, siteId: SITE, host: HOST }))
    items.push(s.itemFor({ surface, offline: true, siteId: SITE, host: HOST }))
  }
  for (const { text = '' } of items) { // lookup failed has a summary line only
    assert.doesNotMatch(text.replace(/<https:\/\/[^>\s]+>/g, ''), /https?:\/\//, `bare URL in: ${text}`)
    for (const para of text.split('\n\n')) {
      for (const line of para.split('\n').slice(0, -1)) assert.ok(line.endsWith('  '), `soft break: ${line}`)
    }
  }
})
