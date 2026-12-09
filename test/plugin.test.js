// 1.1.0 end to end: onSuccess → status lookup (a local stand-in for 21app) → one deploy summary item.
'use strict'

const test = require('node:test')
const assert = require('node:assert')
const http = require('node:http')

const plugin = require('..')
const pkg = require('../package.json')
const { lookupStatus } = require('../src/lookup')

const SITE = '9a1b2c3d-5e6f-4a7b-8c9d-0e1f2a3b4c5d'

// A stand-in for app.21cloudbox.com's status API. Records what it was asked.
const seen = []
let reply = { code: 200, body: { status: 'none' } }
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  seen.push({ path: url.pathname, project: url.searchParams.get('project'), v: url.searchParams.get('v'), headers: req.headers })
  if (reply.hang) return
  res.writeHead(reply.code, { 'content-type': 'application/json' })
  res.end(typeof reply.body === 'string' ? reply.body : JSON.stringify(reply.body))
})
let api
test.before(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  api = `http://127.0.0.1:${server.address().port}/api/connect/v1/netlify/status`
})
test.after(() => server.close())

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

async function run(env) {
  const keys = ['CONTEXT', 'SITE_ID', 'URL', 'YB_CHINA_OPTIMIZER_API_URL', 'YB_CHINA_OPTIMIZER_OFFLINE', 'YB_CHINA_OPTIMIZER_CONTEXTS']
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]))
  for (const k of keys) delete process.env[k]
  Object.assign(process.env, { CONTEXT: 'production', SITE_ID: SITE, URL: 'https://www.example-store.com', YB_CHINA_OPTIMIZER_API_URL: api, ...env })
  try {
    const f = fakeUtils()
    await plugin.onSuccess({ utils: f.utils })
    return f
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k]
      else process.env[k] = saved[k]
    }
  }
}

test('sends only the project ID and the package version', async () => {
  seen.length = 0
  reply = { code: 200, body: { status: 'none' } }
  await run({})
  assert.strictEqual(seen.length, 1)
  assert.strictEqual(seen[0].path, '/api/connect/v1/netlify/status')
  assert.strictEqual(seen[0].project, SITE)
  assert.strictEqual(seen[0].v, pkg.version)
})

test('not started → install the extension, or the web form', async () => {
  reply = { code: 200, body: { status: 'none' } }
  const f = await run({})
  assert.strictEqual(f.shown.length, 1)
  assert.match(f.shown[0].summary, /install 21YunBox China Optimizer in your Netlify dashboard/)
  assert.match(f.shown[0].text, /connect\/netlify\/\?project=9a1b2c3d-5e6f-4a7b-8c9d-0e1f2a3b4c5d&origin=www\.example-store\.com/)
})

test('in review → status line, no email', async () => {
  reply = { code: 200, body: { status: 'in_review', since: '2026-12-08', requested: '2026-12-07' } }
  const f = await run({})
  assert.strictEqual(f.shown[0].summary, 'Our compliance team is reviewing this site.')
  assert.match(f.shown[0].text, /^Request for www\.example-store\.com, received Dec 7, 2026\./)
})

test('21app down, rate limited or slow → "Couldn\'t check", never a failed deploy', async () => {
  for (const r of [{ code: 500, body: 'oops' }, { code: 429, body: { status: 'unknown' } }, { code: 200, body: 'not json' }]) {
    reply = r
    const f = await run({})
    assert.strictEqual(f.shown[0].summary, "Couldn't check the status this time. Your deploy isn't affected.")
    assert.strictEqual(f.failed.length, 0)
  }
})

test('times out after 3 seconds at most', async () => {
  reply = { hang: true }
  const started = Date.now()
  const result = await lookupStatus({ siteId: SITE, version: '1.1.0', apiUrl: api, timeoutMs: 300 })
  assert.deepStrictEqual(result, { ok: false, error: 'timeout' })
  assert.ok(Date.now() - started < 1500)
  reply = { code: 200, body: { status: 'none' } }
})

test('YB_CHINA_OPTIMIZER_OFFLINE=true → no request at all', async () => {
  seen.length = 0
  const f = await run({ YB_CHINA_OPTIMIZER_OFFLINE: 'true' })
  assert.strictEqual(seen.length, 0)
  assert.strictEqual(f.shown[0].summary, 'Status check turned off (YB_CHINA_OPTIMIZER_OFFLINE).')
})

test('deploy previews: nothing, unless YB_CHINA_OPTIMIZER_CONTEXTS says so', async () => {
  seen.length = 0
  const f = await run({ CONTEXT: 'deploy-preview' })
  assert.strictEqual(f.shown.length, 0)
  assert.strictEqual(seen.length, 0, 'no lookup either')
  const g = await run({ CONTEXT: 'deploy-preview', YB_CHINA_OPTIMIZER_CONTEXTS: 'production,deploy-preview' })
  assert.strictEqual(g.shown.length, 1)
})

test('no SITE_ID (a local build without a linked project) → "Couldn\'t check", no request', async () => {
  seen.length = 0
  const f = await run({ SITE_ID: '' })
  assert.strictEqual(seen.length, 0)
  assert.match(f.shown[0].summary, /^Couldn't check/)
})

test('our own error marks the plugin as failed, never the build', async () => {
  reply = { code: 200, body: { status: 'none' } }
  const keys = { CONTEXT: 'production', SITE_ID: SITE, YB_CHINA_OPTIMIZER_API_URL: api }
  const saved = Object.fromEntries(Object.keys(keys).map((k) => [k, process.env[k]]))
  Object.assign(process.env, keys)
  const f = fakeUtils()
  f.utils.status.show = () => {
    throw new Error('boom')
  }
  try {
    await plugin.onSuccess({ utils: f.utils })
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k]
      else process.env[k] = saved[k]
    }
  }
  assert.strictEqual(f.failed.length, 1)
})

test('package.json matches copy-en.md B1b', () => {
  // B1b is the 1.1 copy; patch releases (1.1.1: README link text only) keep it.
  assert.match(pkg.version, /^1\.1\.\d+$/)
  assert.strictEqual(
    pkg.description,
    'Shows your 21YunBox China Optimizer status in each Netlify deploy summary. We handle the ICP filing, and the 21YunBox Optimizer delivers your site.',
  )
  assert.strictEqual(pkg.description.length, 147)
  assert.deepStrictEqual(pkg.files, ['index.js', 'src/', 'manifest.yml', 'README.md', 'LICENSE'])
})
