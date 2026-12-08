// 1.0.0: one item on production deploys, the copy from copy-en.md B1a, no network, never fails a deploy.
'use strict'

const test = require('node:test')
const assert = require('node:assert')
const http = require('node:http')
const https = require('node:https')

const plugin = require('..')
const pkg = require('../package.json')

function fakeUtils() {
  const shown = []
  const failed = []
  return {
    shown,
    failed,
    utils: {
      status: { show: (item) => shown.push(item) },
      build: {
        failPlugin: (message, opts) => failed.push({ message, opts }),
        failBuild: () => {
          throw new Error('must never fail the build')
        },
      },
    },
  }
}

function withEnv(env, fn) {
  const saved = {}
  for (const k of Object.keys(env)) {
    saved[k] = process.env[k]
    if (env[k] === undefined) delete process.env[k]
    else process.env[k] = env[k]
  }
  try {
    return fn()
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k]
      else process.env[k] = saved[k]
    }
  }
}

// copy-en.md B1a word for word. Netlify renders it as Markdown: the link sits in <…> so it's
// clickable, and "Get started:" ends in a hard break (two spaces) so the link keeps its own line.
const EXPECTED_TEXT = [
  '21YunBox China Optimizer helps you run this site in mainland China without leaving Netlify. Whatever makes a site fast in mainland China happens inside the country, and serving from inside the country is what needs the ICP filing. We handle the filing, and the 21YunBox Optimizer, an overlay on your existing site, keeps what already loads well on its direct path and delivers only the slow, unstable or blocked resources over our compliant network.',
  'Get started:  \n<https://www.21cloudbox.com/get-started?utm_source=netlify&utm_medium=partner&utm_campaign=deploy-summary>',
  "Good to know: a person from our team replies within 24 hours. The ICP filing needs a legal entity in mainland China and takes weeks, not days. If this site qualifies, you'll get a plan and a quote before anything starts.",
].join('\n\n')

test('production deploy: one item, copy-en.md B1a word for word', () => {
  const f = fakeUtils()
  withEnv({ CONTEXT: 'production', YB_CHINA_OPTIMIZER_CONTEXTS: undefined }, () => plugin.onSuccess({ utils: f.utils }))
  assert.strictEqual(f.shown.length, 1)
  assert.deepStrictEqual(f.shown[0], {
    title: '21YunBox China Optimizer',
    summary: 'Run this site in mainland China with 21YunBox China Optimizer.',
    text: EXPECTED_TEXT,
  })
  assert.strictEqual(f.failed.length, 0)
})

test('deploy previews and branch deploys show nothing by default', () => {
  for (const context of ['deploy-preview', 'branch-deploy', 'dev']) {
    const f = fakeUtils()
    withEnv({ CONTEXT: context, YB_CHINA_OPTIMIZER_CONTEXTS: undefined }, () => plugin.onSuccess({ utils: f.utils }))
    assert.strictEqual(f.shown.length, 0, context)
  }
})

test('Markdown shape: every URL is a <…> link, every line break inside a paragraph is a hard break', () => {
  const { text } = require('../src/messages').getStartedItem()
  assert.doesNotMatch(text.replace(/<https:\/\/[^>\s]+>/g, ''), /https?:\/\//, 'a bare URL renders as plain text')
  for (const para of text.split('\n\n')) {
    for (const line of para.split('\n').slice(0, -1)) assert.ok(line.endsWith('  '), `soft break: ${line}`)
  }
})

test('YB_CHINA_OPTIMIZER_CONTEXTS adds contexts', () => {
  const f = fakeUtils()
  withEnv({ CONTEXT: 'deploy-preview', YB_CHINA_OPTIMIZER_CONTEXTS: 'production, deploy-preview' }, () =>
    plugin.onSuccess({ utils: f.utils }),
  )
  assert.strictEqual(f.shown.length, 1)
  const g = fakeUtils()
  withEnv({ CONTEXT: 'production', YB_CHINA_OPTIMIZER_CONTEXTS: 'deploy-preview' }, () =>
    plugin.onSuccess({ utils: g.utils }),
  )
  assert.strictEqual(g.shown.length, 0, 'the list replaces the default')
})

test('sends nothing: no HTTP request of any kind', () => {
  const calls = []
  const saved = { hr: http.request, hg: http.get, sr: https.request, sg: https.get, fetch: global.fetch }
  http.request = http.get = https.request = https.get = (...a) => calls.push(a)
  global.fetch = (...a) => calls.push(a)
  try {
    const f = fakeUtils()
    withEnv({ CONTEXT: 'production' }, () => plugin.onSuccess({ utils: f.utils }))
    assert.strictEqual(f.shown.length, 1)
  } finally {
    http.request = saved.hr
    http.get = saved.hg
    https.request = saved.sr
    https.get = saved.sg
    global.fetch = saved.fetch
  }
  assert.strictEqual(calls.length, 0)
})

test('our own error marks the plugin as failed, never the build', () => {
  const f = fakeUtils()
  f.utils.status.show = () => {
    throw new Error('boom')
  }
  withEnv({ CONTEXT: 'production' }, () => plugin.onSuccess({ utils: f.utils }))
  assert.strictEqual(f.failed.length, 1)
  assert.match(f.failed[0].message, /Your deploy isn't affected\.$/)
})

test('only onSuccess is implemented (no build-time work in 1.0.0)', () => {
  assert.deepStrictEqual(Object.keys(plugin), ['onSuccess'])
})

test('package.json matches copy-en.md B1 / plugin-pages-copy.md 1A', () => {
  assert.strictEqual(pkg.name, '@21yunbox/netlify-plugin-china-optimizer')
  assert.strictEqual(pkg.version, '1.0.0')
  assert.strictEqual(
    pkg.description,
    'Run your Netlify site in mainland China: we handle the ICP filing, and the 21YunBox Optimizer delivers it. Adds a Get started link to deploy summaries.',
  )
  assert.deepStrictEqual(pkg.keywords, [
    'netlify', 'netlify-plugin', 'china', 'mainland-china', 'china-optimizer',
    '21yunbox', '21yunbox-optimizer', 'icp', 'icp-filing', 'compliance',
  ])
  for (const banned of ['cdn', 'deploy', 'hosting', 'build', 'ci']) assert.ok(!pkg.keywords.includes(banned), banned)
  assert.strictEqual(pkg.license, 'MIT')
  assert.strictEqual(pkg.publishConfig.access, 'public')
})
