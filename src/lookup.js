// Status lookup: GET https://app.21cloudbox.com/api/connect/v1/netlify/status?project=<SITE_ID>&v=<version>
//
// Sends only the Netlify project ID and the package (or extension) version. The response carries
// status and dates only: { "status": "received", "since": "2026-12-07", "requested": "2026-12-07" }
// or { "status": "none" }. Times out after 3 seconds. Never throws: a failed lookup just shows
// "Couldn't check the status this time."
'use strict'

const http = require('node:http')
const https = require('node:https')

const STATUS_API = 'https://app.21cloudbox.com/api/connect/v1/netlify/status'
const TIMEOUT_MS = 3000

/**
 * @param {object} o
 * @param {string|null} o.siteId
 * @param {string} o.version
 * @param {string} [o.apiUrl]     only for testing against a local or staging 21app
 * @param {number} [o.timeoutMs]
 * @returns {Promise<{ok: true, data: object} | {ok: false, error: string}>}
 */
function lookupStatus({ siteId, version, apiUrl = STATUS_API, timeoutMs = TIMEOUT_MS }) {
  return new Promise((resolve) => {
    if (!siteId) {
      resolve({ ok: false, error: 'no SITE_ID' })
      return
    }
    let url
    try {
      url = new URL(apiUrl)
      url.searchParams.set('project', siteId)
      url.searchParams.set('v', version || '')
    } catch (error) {
      resolve({ ok: false, error: `bad API URL: ${error.message}` })
      return
    }
    const client = url.protocol === 'http:' ? http : https
    let settled = false
    const done = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }
    const req = client.get(url, { headers: { accept: 'application/json', 'user-agent': `21yunbox-china-optimizer/${version || '0'}` } }, (res) => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => {
        body += chunk
        if (body.length > 16384) req.destroy(new Error('response too large'))
      })
      res.on('end', () => {
        if (res.statusCode !== 200) {
          done({ ok: false, error: `HTTP ${res.statusCode}` })
          return
        }
        try {
          done({ ok: true, data: JSON.parse(body) })
        } catch {
          done({ ok: false, error: 'invalid JSON' })
        }
      })
    })
    const timer = setTimeout(() => {
      req.destroy(new Error('timeout'))
      done({ ok: false, error: 'timeout' })
    }, timeoutMs)
    req.on('error', (error) => done({ ok: false, error: error.message }))
  })
}

module.exports = { STATUS_API, TIMEOUT_MS, lookupStatus }
